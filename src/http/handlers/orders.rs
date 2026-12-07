//! Handlers de pedidos do cliente autenticado (`/orders` e `/orders/{order}`).
//!
//! Note como `{order}` na rota já chega resolvido como `order: Order` (Route Model Binding),
//! e `user.authorize(OrderPolicy::view, &order)` aplica autorização estilo Laravel Policy (`&` apenas lê).

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Order, OrderPolicy, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let orders = Order::query()
        .filter(Order::user_id.eq(user.id))
        .with(Order::items)
        .order_by(Order::id.desc())
        .get()
        .await?;

    Ok(inertia::render("Store/Orders", props! { orders }))
}

pub async fn show(Authenticated(user): Authenticated<User>, order: Order) -> laravel::Result<Page> {
    laravel::abort_unless(order.user_id == user.id, 404)?;
    user.authorize(OrderPolicy::view, &order).await?;

    let order = Order::query()
        .filter(Order::id.eq(order.id))
        .with(Order::items)
        .first_or_fail()
        .await?;

    Ok(inertia::render("Store/OrderShow", props! { order }))
}
