use std::collections::HashMap;

use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::Dates;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{CartItem, Coupon, DiscountType, Product, User};

pub const GUEST_CART_SESSION_KEY: &str = "guest_cart_token";
pub const SELECTED_CEP_SESSION_KEY: &str = "shipping_cep";
pub const APPLIED_COUPON_SESSION_KEY: &str = "applied_coupon_code";

#[derive(Clone, Debug, Serialize)]
pub struct VerifiedCartItem {
    pub id: u64,
    pub product_id: u64,
    pub product_name: String,
    pub product_slug: String,
    pub category: String,
    pub unit_price: Decimal,
    pub line_total: Decimal,
    pub weight_grams: i32,
    pub quantity: i32,
    pub available_stock: i32,
    pub is_active: bool,
    pub is_available: bool,
    pub issue: Option<String>,
}

#[derive(Clone, Debug, Serialize)]
pub struct CartSummary {
    pub items: Vec<VerifiedCartItem>,
    pub total_units: i32,
    pub total_weight_grams: i32,
    pub subtotal: Decimal,
    pub has_issues: bool,
    pub issues: Vec<String>,
    pub can_checkout: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct AppliedCouponInfo {
    pub code: String,
    pub title: String,
    pub discount_type: DiscountType,
    pub discount_amount: Decimal,
    pub free_shipping: bool,
}

pub fn guest_token(session: &Session) -> Option<String> {
    session.get::<String>(GUEST_CART_SESSION_KEY)
}

pub fn ensure_guest_token(session: &Session) -> String {
    if let Some(token) = guest_token(session) {
        return token;
    }

    let token = laravel::str::random(32);
    session.put(GUEST_CART_SESSION_KEY, &token);
    token
}

pub async fn load_items(user: Option<&User>, session: &Session) -> laravel::Result<Vec<CartItem>> {
    if let Some(user) = user {
        return CartItem::query()
            .filter(CartItem::user_id.eq(user.id))
            .with(CartItem::product)
            .order_by(CartItem::id.asc())
            .get()
            .await;
    }

    let Some(token) = guest_token(session) else {
        return Ok(Vec::new());
    };

    CartItem::query()
        .filter(CartItem::guest_token.eq(token) & CartItem::user_id.is_null())
        .with(CartItem::product)
        .order_by(CartItem::id.asc())
        .get()
        .await
}

pub async fn count_units(user: Option<&User>, session: &Session) -> laravel::Result<i32> {
    let items = if let Some(user) = user {
        CartItem::query().filter(CartItem::user_id.eq(user.id)).get().await?
    } else if let Some(token) = guest_token(session) {
        CartItem::query()
            .filter(CartItem::guest_token.eq(token) & CartItem::user_id.is_null())
            .get()
            .await?
    } else {
        Vec::new()
    };

    Ok(items.into_iter().map(|item| item.quantity).sum())
}

pub async fn merge_guest_cart_into_user(user: &User, session: &Session) -> laravel::Result<()> {
    let Some(token) = guest_token(session) else {
        return Ok(());
    };

    let guest_items = CartItem::query()
        .filter(CartItem::guest_token.eq(&token) & CartItem::user_id.is_null())
        .with(CartItem::product)
        .get()
        .await?;

    if guest_items.is_empty() {
        session.forget(GUEST_CART_SESSION_KEY);
        return Ok(());
    }

    let user_items = CartItem::query().filter(CartItem::user_id.eq(user.id)).get().await?;

    let mut by_product: HashMap<u64, CartItem> = user_items.into_iter().map(|item| (item.product_id, item)).collect();

    for guest_item in guest_items {
        let max_stock = guest_item.product.stock.max(1);
        if let Some(mut existing) = by_product.remove(&guest_item.product_id) {
            let merged_qty = (existing.quantity + guest_item.quantity).min(max_stock);
            update!(existing { quantity: merged_qty }).await?;
            guest_item.delete().await?;
        } else {
            let mut item = guest_item;
            let capped = item.quantity.min(max_stock);
            update!(item {
                user_id: Some(user.id),
                guest_token: None::<String>,
                quantity: capped,
            })
            .await?;
        }
    }

    session.forget(GUEST_CART_SESSION_KEY);
    Ok(())
}

pub fn summarize_and_verify(items: &[CartItem]) -> CartSummary {
    let mut verified_items = Vec::with_capacity(items.len());
    let mut total_units = 0_i32;
    let mut total_weight_grams = 0_i32;
    let mut subtotal = Decimal::from(0);
    let mut issues = Vec::new();

    for item in items {
        let product: &Product = &item.product;
        let line_total = (&product.price * Decimal::from(item.quantity)).round(2);
        let item_weight = product.weight_grams * item.quantity;

        let issue = if !product.is_active {
            Some(format!("{} não está mais disponível para venda.", product.name))
        } else if product.stock <= 0 {
            Some(format!("{} está sem estoque no momento.", product.name))
        } else if item.quantity > product.stock {
            Some(format!(
                "{} possui apenas {} unidade(s) em estoque (você pediu {}).",
                product.name, product.stock, item.quantity
            ))
        } else {
            None
        };

        let is_available = issue.is_none();
        if let Some(ref message) = issue {
            issues.push(message.clone());
        }

        total_units += item.quantity;
        total_weight_grams += item_weight;
        subtotal = (&subtotal + &line_total).round(2);

        verified_items.push(VerifiedCartItem {
            id: item.id,
            product_id: product.id,
            product_name: product.name.clone(),
            product_slug: product.slug.clone(),
            category: product.category.clone(),
            unit_price: product.price.clone(),
            line_total,
            weight_grams: product.weight_grams,
            quantity: item.quantity,
            available_stock: product.stock,
            is_active: product.is_active,
            is_available,
            issue,
        });
    }

    let has_issues = !issues.is_empty();
    let can_checkout = !verified_items.is_empty() && !has_issues;

    CartSummary {
        items: verified_items,
        total_units,
        total_weight_grams,
        subtotal,
        has_issues,
        issues,
        can_checkout,
    }
}

pub struct CouponEvalInput<'a> {
    pub code: &'a str,
    pub title: &'a str,
    pub discount_type: DiscountType,
    pub discount_value: &'a Decimal,
    pub min_subtotal: Option<&'a Decimal>,
    pub max_uses: Option<i32>,
    pub used_count: i32,
    pub is_active: bool,
    pub expires_at: Option<laravel::time::Timestamp>,
}

pub fn evaluate_coupon_fields(input: CouponEvalInput<'_>, subtotal: &Decimal) -> Result<AppliedCouponInfo, String> {
    if !input.is_active {
        return Err("Este cupom está desativado.".to_string());
    }
    if let Some(expires_at) = input.expires_at
        && expires_at.is_past()
    {
        return Err("Este cupom expirou.".to_string());
    }
    if let Some(max_uses) = input.max_uses
        && input.used_count >= max_uses
    {
        return Err("Este cupom atingiu o limite máximo de usos.".to_string());
    }
    if let Some(min_subtotal) = input.min_subtotal
        && subtotal < min_subtotal
    {
        return Err(format!(
            "O cupom {} exige pedido mínimo de R$ {}.",
            input.code,
            min_subtotal.with_scale(2)
        ));
    }

    let (discount_amount, free_shipping) = match input.discount_type {
        DiscountType::Percentage => {
            let pct = (subtotal * input.discount_value / &Decimal::from(100)).round(2);
            let capped = if pct > *subtotal { subtotal.clone() } else { pct };
            (capped, false)
        }
        DiscountType::Fixed => {
            let capped = if *input.discount_value > *subtotal {
                subtotal.clone()
            } else {
                input.discount_value.clone()
            };
            (capped, false)
        }
        DiscountType::FreeShipping => (Decimal::from(0), true),
    };

    Ok(AppliedCouponInfo {
        code: input.code.to_string(),
        title: input.title.to_string(),
        discount_type: input.discount_type,
        discount_amount,
        free_shipping,
    })
}

pub fn evaluate_coupon_model(coupon: &Coupon, subtotal: &Decimal) -> Result<AppliedCouponInfo, String> {
    evaluate_coupon_fields(
        CouponEvalInput {
            code: &coupon.code,
            title: &coupon.title,
            discount_type: coupon.discount_type,
            discount_value: &coupon.discount_value,
            min_subtotal: coupon.min_subtotal.as_ref(),
            max_uses: coupon.max_uses,
            used_count: coupon.used_count,
            is_active: coupon.is_active,
            expires_at: coupon.expires_at,
        },
        subtotal,
    )
}

pub async fn resolve_session_coupon(
    session: &Session,
    subtotal: &Decimal,
) -> laravel::Result<(Option<AppliedCouponInfo>, Option<String>)> {
    let Some(code) = session.get::<String>(APPLIED_COUPON_SESSION_KEY) else {
        return Ok((None, None));
    };
    if subtotal <= &Decimal::from(0) {
        return Ok((None, None));
    }

    let Some(coupon) = Coupon::query().filter(Coupon::code.eq(&code)).first().await? else {
        session.forget(APPLIED_COUPON_SESSION_KEY);
        return Ok((None, Some("O cupom aplicado não existe mais.".to_string())));
    };

    match evaluate_coupon_model(&coupon, subtotal) {
        Ok(info) => Ok((Some(info), None)),
        Err(msg) => Ok((None, Some(msg))),
    }
}

pub async fn active_banner_coupons() -> laravel::Result<Vec<Coupon>> {
    let coupons = Coupon::query()
        .filter(Coupon::is_active.eq(true) & Coupon::show_banner.eq(true))
        .order_by(Coupon::id.asc())
        .get()
        .await?;

    Ok(coupons
        .into_iter()
        .filter(|coupon| !coupon.expires_at.is_some_and(|exp| exp.is_past()))
        .filter(|coupon| coupon.max_uses.is_none_or(|max| coupon.used_count < max))
        .collect())
}

pub async fn upsert_item(
    user: Option<&User>,
    session: &Session,
    product: &Product,
    quantity: i32,
) -> laravel::Result<CartItem> {
    if !product.is_active || product.stock <= 0 {
        invalid!(product_id => "Este produto está indisponível no momento.");
    }

    let existing = if let Some(user) = user {
        CartItem::query()
            .filter(CartItem::user_id.eq(user.id) & CartItem::product_id.eq(product.id))
            .first()
            .await?
    } else {
        let token = ensure_guest_token(session);
        CartItem::query()
            .filter(CartItem::guest_token.eq(token) & CartItem::user_id.is_null() & CartItem::product_id.eq(product.id))
            .first()
            .await?
    };

    if let Some(mut item) = existing {
        let next_qty = item.quantity + quantity;
        if next_qty > product.stock {
            invalid!(
                quantity => format!("Estoque insuficiente: máximo de {} unidade(s).", product.stock)
            );
        }
        update!(item { quantity: next_qty }).await?;
        return Ok(item);
    }

    if quantity > product.stock {
        invalid!(
            quantity => format!("Estoque insuficiente: máximo de {} unidade(s).", product.stock)
        );
    }

    if let Some(user) = user {
        create!(CartItem {
            user_id: Some(user.id),
            guest_token: None::<String>,
            product_id: product.id,
            quantity,
        })
        .await
    } else {
        let token = ensure_guest_token(session);
        create!(CartItem {
            user_id: None::<u64>,
            guest_token: Some(token),
            product_id: product.id,
            quantity,
        })
        .await
    }
}
