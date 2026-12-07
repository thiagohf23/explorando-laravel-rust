//! Action de domínio responsável por fechar o pedido com atomicidade no MySQL 8.4.
//!
//! No Laravel PHP seria equivalente a `DB::transaction(fn () => ...)` combinada com `lockForUpdate()`.
//! Pontos importantes de Rust aqui:
//! - `Decimal` garante cálculos exatos de moeda (`5%` Pix, cupom e frete) sem erros de `float`.
//! - `async move |_| { ... }` transfere posse (`move`) das variáveis locais para dentro da transação.
//! - `.lock_for_update()` trava a linha no MySQL até o commit/rollback, impedindo venda duplicada do último item.

use std::collections::BTreeMap;

use laravel::db::{self, col};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::actions::{cart, shipping};
use crate::models::{
    Address, CartItem, DiscountType, Order, OrderItem, OrderStatus, PaymentMethod, StoreSetting, User,
};

#[derive(db::FromRow)]
struct LockedProduct {
    name: String,
    price: Decimal,
    weight_grams: i32,
    stock: i32,
    is_active: bool,
}

#[derive(db::FromRow)]
struct LockedCoupon {
    id: u64,
    code: String,
    title: String,
    discount_type: DiscountType,
    discount_value: Decimal,
    min_subtotal: Option<Decimal>,
    max_uses: Option<i32>,
    used_count: i32,
    is_active: bool,
    expires_at: Option<Timestamp>,
}

pub fn parse_payment_method(raw: &str) -> laravel::Result<PaymentMethod> {
    match raw {
        "pix" => Ok(PaymentMethod::Pix),
        "credit_card" => Ok(PaymentMethod::CreditCard),
        "boleto" => Ok(PaymentMethod::Boleto),
        _ => invalid!(payment_method => "Forma de pagamento inválida."),
    }
}

pub fn pix_discount(amount: &Decimal, payment_method: PaymentMethod) -> Decimal {
    if payment_method == PaymentMethod::Pix && amount > &Decimal::from(0) {
        (amount * &Decimal::from(5) / &Decimal::from(100)).round(2)
    } else {
        Decimal::from(0)
    }
}

pub async fn place_order(
    user: &User,
    address_id: u64,
    shipping_method: &str,
    payment_method_raw: &str,
    coupon_code: Option<&str>,
) -> laravel::Result<Order> {
    let payment_method = parse_payment_method(payment_method_raw)?;
    let user_id = user.id;
    let shipping_method_owned = shipping_method.to_string();
    let coupon_code_owned = coupon_code
        .map(str::trim)
        .filter(|c| !c.is_empty())
        .map(str::to_ascii_uppercase);
    let settings = StoreSetting::current().await?;
    let free_threshold = settings.free_shipping_threshold;

    db::transaction(async move |_| {
        let address = Address::query()
            .filter(Address::id.eq(address_id) & Address::user_id.eq(user_id))
            .first()
            .await?
            .or_abort(404)?;

        let cart_items = CartItem::query()
            .filter(CartItem::user_id.eq(user_id))
            .order_by(CartItem::product_id.asc())
            .get()
            .await?;

        if cart_items.is_empty() {
            invalid!(cart => "Seu carrinho está vazio.");
        }

        let mut quantities_by_product: BTreeMap<u64, i32> = BTreeMap::new();
        for item in &cart_items {
            *quantities_by_product.entry(item.product_id).or_insert(0) += item.quantity;
        }

        struct PreparedLine {
            product_id: u64,
            product_name: String,
            unit_price: Decimal,
            weight_grams: i32,
            quantity: i32,
            line_total: Decimal,
        }

        let mut lines = Vec::with_capacity(quantities_by_product.len());
        let mut subtotal = Decimal::from(0);
        let mut total_weight_grams = 0_i32;

        for (product_id, quantity) in quantities_by_product {
            let product: LockedProduct = db::table("products")
                .select(["name", "price", "weight_grams", "stock", "is_active"])
                .filter(col("id").eq(product_id))
                .lock_for_update()
                .first()
                .await?
                .or_abort(404)?;

            if !product.is_active {
                invalid!(
                    cart => format!("{} foi desativado e não pode ser comprado.", product.name)
                );
            }

            if product.stock < quantity {
                invalid!(
                    cart => format!(
                        "Estoque insuficiente para {}: disponível {}, solicitado {}.",
                        product.name, product.stock, quantity
                    )
                );
            }

            let line_total = (&product.price * Decimal::from(quantity)).round(2);
            subtotal = (&subtotal + &line_total).round(2);
            total_weight_grams += product.weight_grams * quantity;

            db::table("products")
                .filter(col("id").eq(product_id))
                .decrement("stock", quantity)
                .await?;

            lines.push(PreparedLine {
                product_id,
                product_name: product.name,
                unit_price: product.price,
                weight_grams: product.weight_grams,
                quantity,
                line_total,
            });
        }

        let mut applied_coupon_code: Option<String> = None;
        let mut coupon_discount = Decimal::from(0);
        let mut coupon_free_shipping = false;

        if let Some(ref code) = coupon_code_owned {
            let Some(locked) = db::table("coupons")
                .select([
                    "id",
                    "code",
                    "title",
                    "discount_type",
                    "discount_value",
                    "min_subtotal",
                    "max_uses",
                    "used_count",
                    "is_active",
                    "expires_at",
                ])
                .filter(col("code").eq(code))
                .lock_for_update()
                .first::<LockedCoupon>()
                .await?
            else {
                invalid!(coupon => "Cupom informado não foi encontrado.");
            };

            match cart::evaluate_coupon_fields(
                cart::CouponEvalInput {
                    code: &locked.code,
                    title: &locked.title,
                    discount_type: locked.discount_type,
                    discount_value: &locked.discount_value,
                    min_subtotal: locked.min_subtotal.as_ref(),
                    max_uses: locked.max_uses,
                    used_count: locked.used_count,
                    is_active: locked.is_active,
                    expires_at: locked.expires_at,
                },
                &subtotal,
            ) {
                Ok(info) => {
                    applied_coupon_code = Some(info.code);
                    coupon_discount = info.discount_amount;
                    coupon_free_shipping = info.free_shipping;
                    db::table("coupons")
                        .filter(col("id").eq(locked.id))
                        .increment("used_count", 1)
                        .await?;
                }
                Err(message) => {
                    invalid!(coupon => message);
                }
            }
        }

        let quote = shipping::find_quote(
            &address.cep,
            &subtotal,
            total_weight_grams,
            &free_threshold,
            coupon_free_shipping,
            &shipping_method_owned,
        )?;

        let after_coupon = (&subtotal - &coupon_discount).max(Decimal::from(0));
        let discount = pix_discount(&after_coupon, payment_method);
        let total = (&after_coupon - &discount + &quote.cost).round(2);
        let suffix = laravel::str::random(6).to_ascii_uppercase();
        let order_number = format!("PED-{suffix}");
        let tracking_code = if quote.method == "pickup" {
            None
        } else {
            Some(format!("LR{}BR", laravel::str::random(8).to_ascii_uppercase()))
        };

        let order = create!(Order {
            user_id,
            order_number,
            status: OrderStatus::Confirmed,
            payment_method,
            shipping_method: quote.method,
            shipping_label: quote.label,
            shipping_days: quote.days,
            subtotal,
            discount,
            coupon_code: applied_coupon_code,
            coupon_discount,
            shipping_cost: quote.cost,
            total,
            total_weight_grams,
            recipient_name: address.recipient_name,
            shipping_cep: address.cep,
            shipping_street: address.street,
            shipping_number: address.number,
            shipping_complement: address.complement,
            shipping_neighborhood: address.neighborhood,
            shipping_city: address.city,
            shipping_state: address.state,
            tracking_code,
            verified_at: Some(laravel::now()),
        })
        .await?;

        for line in lines {
            create!(OrderItem {
                order_id: order.id,
                product_id: line.product_id,
                product_name: line.product_name,
                unit_price: line.unit_price,
                weight_grams: line.weight_grams,
                quantity: line.quantity,
                line_total: line.line_total,
            })
            .await?;
        }

        CartItem::query().filter(CartItem::user_id.eq(user_id)).delete().await?;

        Ok(order)
    })
    .await
}
