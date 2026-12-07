//! Handlers da etapa final de checkout (`/checkout`).
//!
//! Observe o uso de extratores declarativos nos parâmetros das funções:
//! - `Authenticated<User>`: só permite entrar se houver usuário autenticado (ou redireciona para `/login`).
//! - `Query<CheckoutQuery>`: lê `?address_id=&shipping_method=&payment_method=` para recálculo dinâmico.
//! - `#[laravel::input]`: valida os dados enviados via `POST /checkout` antes de executar a transação.

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::numeric::Decimal;
use laravel::prelude::*;

use crate::actions;
use crate::http::handlers::orders;
use crate::models::{Address, PaymentMethod, StoreSetting, User};

#[laravel::query]
pub struct CheckoutQuery {
    pub address_id: Option<u64>,
    pub shipping_method: Option<String>,
    pub payment_method: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct CheckoutInput {
    #[validate(required, min_value(1))]
    pub address_id: u64,
    #[validate(required, one_of("pac", "sedex", "pickup"))]
    pub shipping_method: String,
    #[validate(required, one_of("pix", "credit_card", "boleto"))]
    pub payment_method: String,
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    session: Session,
    Query(query): Query<CheckoutQuery>,
) -> laravel::Result<Page> {
    let items = actions::cart::load_items(Some(&user), &session).await?;
    let summary = actions::cart::summarize_and_verify(&items);
    let settings = StoreSetting::current().await?;
    let (applied_coupon, coupon_error) = actions::cart::resolve_session_coupon(&session, &summary.subtotal).await?;
    let banner_coupons = actions::cart::active_banner_coupons().await?;

    let addresses = Address::query()
        .filter(Address::user_id.eq(user.id))
        .order_by(Address::is_default.desc())
        .order_by(Address::id.desc())
        .get()
        .await?;

    let selected_address = query
        .address_id
        .and_then(|id| addresses.iter().find(|a| a.id == id))
        .or_else(|| addresses.first());

    let selected_cep = selected_address
        .map(|a| a.cep.clone())
        .or_else(|| session.get::<String>(actions::cart::SELECTED_CEP_SESSION_KEY));

    let coupon_free_shipping = applied_coupon.as_ref().is_some_and(|c| c.free_shipping);

    let shipping_quotes = if let Some(ref cep) = selected_cep
        && !summary.items.is_empty()
    {
        actions::shipping::quote_shipping(
            cep,
            &summary.subtotal,
            summary.total_weight_grams,
            &settings.free_shipping_threshold,
            coupon_free_shipping,
        )
        .ok()
    } else {
        None
    };

    let selected_shipping_method = query
        .shipping_method
        .filter(|m| matches!(m.as_str(), "pac" | "sedex" | "pickup"))
        .unwrap_or_else(|| "pac".to_string());

    let selected_payment_method = query
        .payment_method
        .filter(|p| matches!(p.as_str(), "pix" | "credit_card" | "boleto"))
        .unwrap_or_else(|| "pix".to_string());

    let selected_quote = shipping_quotes.as_ref().and_then(|quotes| {
        quotes
            .iter()
            .find(|q| q.method == selected_shipping_method)
            .or_else(|| quotes.first())
    });

    let shipping_cost = selected_quote
        .map(|q| q.cost.clone())
        .unwrap_or_else(|| Decimal::from(0));

    let coupon_discount = applied_coupon
        .as_ref()
        .map(|c| c.discount_amount.clone())
        .unwrap_or_else(|| Decimal::from(0));
    let after_coupon = (&summary.subtotal - &coupon_discount).max(Decimal::from(0));

    let payment_enum = match selected_payment_method.as_str() {
        "credit_card" => PaymentMethod::CreditCard,
        "boleto" => PaymentMethod::Boleto,
        _ => PaymentMethod::Pix,
    };
    let discount = actions::checkout::pix_discount(&after_coupon, payment_enum);
    let total = (&after_coupon - &discount + &shipping_cost).round(2);

    Ok(inertia::render(
        "Store/Checkout",
        props! {
            summary,
            addresses,
            selectedAddressId => selected_address.map(|a| a.id),
            selectedCep => selected_cep,
            shippingQuotes => shipping_quotes,
            selectedShippingMethod => selected_shipping_method,
            selectedPaymentMethod => selected_payment_method,
            appliedCoupon => applied_coupon,
            couponError => coupon_error,
            bannerCoupons => banner_coupons,
            previewTotals => serde_json::json!({
                "subtotal": summary.subtotal,
                "couponDiscount": coupon_discount,
                "discount": discount,
                "shippingCost": shipping_cost,
                "total": total,
            }),
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    session: Session,
    Valid(input): Valid<CheckoutInput>,
) -> laravel::Result<Redirect> {
    let coupon_code = session.get::<String>(actions::cart::APPLIED_COUPON_SESSION_KEY);
    let order = actions::checkout::place_order(
        &user,
        input.address_id,
        &input.shipping_method,
        &input.payment_method,
        coupon_code.as_deref(),
    )
    .await?;

    session.forget(actions::cart::APPLIED_COUPON_SESSION_KEY);
    inertia::flash(
        "toast",
        format!("Pedido {} confirmado e verificado!", order.order_number),
    )?;

    Ok(redirect!(orders::show, &order))
}
