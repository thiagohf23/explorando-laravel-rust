//! Handlers do carrinho (`/cart*`): funcionam para visitantes anônimos (token na sessão)
//! e clientes autenticados, fazendo merge automático ao efetuar login (`auth::login`).

use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::actions;
use crate::http::handlers::checkout;
use crate::models::{Address, CartItem, Coupon, Product, StoreSetting, User};

#[laravel::input]
#[validate(anyone)]
pub struct AddToCartInput {
    #[validate(required, min_value(1))]
    pub product_id: u64,
    #[validate(required, min_value(1), max_value(99))]
    pub quantity: i32,
    #[serde(default)]
    pub buy_now: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct UpdateCartItemInput {
    #[validate(required, min_value(0), max_value(99))]
    pub quantity: i32,
}

#[laravel::input]
#[validate(anyone)]
pub struct QuoteShippingInput {
    #[validate(required, min_length(8), max_length(9))]
    pub cep: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct ApplyCouponInput {
    #[transform(uppercase)]
    #[validate(required, min_length(2), max_length(40))]
    pub code: String,
}

pub async fn index(auth: Auth<User>, session: Session) -> laravel::Result<Page> {
    let user = auth.user().await?;
    let items = actions::cart::load_items(user.as_ref(), &session).await?;
    let summary = actions::cart::summarize_and_verify(&items);
    let settings = StoreSetting::current().await?;

    let (applied_coupon, coupon_error) = actions::cart::resolve_session_coupon(&session, &summary.subtotal).await?;
    let banner_coupons = actions::cart::active_banner_coupons().await?;

    let mut cep = session.get::<String>(actions::cart::SELECTED_CEP_SESSION_KEY);
    if cep.is_none()
        && let Some(ref u) = user
    {
        cep = Address::query()
            .filter(Address::user_id.eq(u.id))
            .order_by(Address::is_default.desc())
            .order_by(Address::id.desc())
            .first()
            .await?
            .map(|a| a.cep);
    }

    let coupon_free_shipping = applied_coupon.as_ref().is_some_and(|c| c.free_shipping);

    let shipping_quotes = if let Some(ref cep_value) = cep
        && !summary.items.is_empty()
    {
        actions::shipping::quote_shipping(
            cep_value,
            &summary.subtotal,
            summary.total_weight_grams,
            &settings.free_shipping_threshold,
            coupon_free_shipping,
        )
        .ok()
    } else {
        None
    };

    Ok(inertia::render(
        "Store/Cart",
        props! {
            summary,
            cep,
            shippingQuotes => shipping_quotes,
            freeShippingThreshold => settings.free_shipping_threshold,
            appliedCoupon => applied_coupon,
            couponError => coupon_error,
            bannerCoupons => banner_coupons,
        },
    ))
}

pub async fn store(
    auth: Auth<User>,
    session: Session,
    Valid(input): Valid<AddToCartInput>,
) -> laravel::Result<Redirect> {
    let user = auth.user().await?;
    let product = Product::find_or_fail(input.product_id).await?;

    actions::cart::upsert_item(user.as_ref(), &session, &product, input.quantity).await?;

    if input.buy_now {
        if user.is_some() {
            return Ok(redirect!(checkout::show));
        }
        return Ok(redirect!(index));
    }

    inertia::flash("toast", format!("{} adicionado ao carrinho.", product.name))?;
    Ok(Redirect::back())
}

pub async fn update_item(
    auth: Auth<User>,
    session: Session,
    Params(cart_item_id): Params<u64>,
    Valid(input): Valid<UpdateCartItemInput>,
) -> laravel::Result<Redirect> {
    let user = auth.user().await?;
    let mut item = find_owned_cart_item(user.as_ref(), &session, cart_item_id).await?;

    if input.quantity == 0 {
        item.delete().await?;
        inertia::flash("toast", "Item removido do carrinho.")?;
        return Ok(Redirect::back());
    }

    let product = Product::find_or_fail(item.product_id).await?;
    if !product.is_active || input.quantity > product.stock {
        invalid!(
            quantity => format!("Quantidade indisponível: estoque atual de {} unidade(s).", product.stock)
        );
    }

    update!(item {
        quantity: input.quantity,
    })
    .await?;

    inertia::flash("toast", "Quantidade atualizada.")?;
    Ok(Redirect::back())
}

pub async fn destroy(
    auth: Auth<User>,
    session: Session,
    Params(cart_item_id): Params<u64>,
) -> laravel::Result<Redirect> {
    let user = auth.user().await?;
    let item = find_owned_cart_item(user.as_ref(), &session, cart_item_id).await?;
    item.delete().await?;

    inertia::flash("toast", "Item removido do carrinho.")?;
    Ok(Redirect::back())
}

pub async fn quote_shipping(session: Session, Valid(input): Valid<QuoteShippingInput>) -> laravel::Result<Redirect> {
    let Some(cep) = actions::shipping::normalize_cep(&input.cep) else {
        invalid!(cep => "CEP inválido. Digite 8 números (ex.: 01310-100).");
    };

    session.put(actions::cart::SELECTED_CEP_SESSION_KEY, &cep);
    inertia::flash("toast", format!("Frete calculado para o CEP {cep}."))?;

    Ok(Redirect::back())
}

pub async fn apply_coupon(
    auth: Auth<User>,
    session: Session,
    Valid(input): Valid<ApplyCouponInput>,
) -> laravel::Result<Redirect> {
    let code = input.code.trim().to_ascii_uppercase();
    let Some(coupon) = Coupon::query().filter(Coupon::code.eq(&code)).first().await? else {
        invalid!(code => "Cupom não encontrado.");
    };

    let user = auth.user().await?;
    let items = actions::cart::load_items(user.as_ref(), &session).await?;
    let summary = actions::cart::summarize_and_verify(&items);

    if summary.items.is_empty() {
        session.put(actions::cart::APPLIED_COUPON_SESSION_KEY, &coupon.code);
        inertia::flash(
            "toast",
            format!("Cupom {} salvo! Adicione itens ao carrinho para usar.", coupon.code),
        )?;
        return Ok(Redirect::back());
    }

    match actions::cart::evaluate_coupon_model(&coupon, &summary.subtotal) {
        Ok(_) => {
            session.put(actions::cart::APPLIED_COUPON_SESSION_KEY, &coupon.code);
            inertia::flash("toast", format!("Cupom {} aplicado com sucesso!", coupon.code))?;
            Ok(Redirect::back())
        }
        Err(message) => {
            invalid!(code => message);
        }
    }
}

pub async fn remove_coupon(session: Session) -> laravel::Result<Redirect> {
    session.forget(actions::cart::APPLIED_COUPON_SESSION_KEY);
    inertia::flash("toast", "Cupom removido.")?;
    Ok(Redirect::back())
}

async fn find_owned_cart_item(user: Option<&User>, session: &Session, cart_item_id: u64) -> laravel::Result<CartItem> {
    if let Some(user) = user {
        return CartItem::query()
            .filter(CartItem::id.eq(cart_item_id) & CartItem::user_id.eq(user.id))
            .first()
            .await?
            .or_abort(404);
    }

    let token = actions::cart::guest_token(session).or_abort(404)?;

    CartItem::query()
        .filter(CartItem::id.eq(cart_item_id) & CartItem::guest_token.eq(token) & CartItem::user_id.is_null())
        .first()
        .await?
        .or_abort(404)
}
