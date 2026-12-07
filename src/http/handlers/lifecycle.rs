//! Handler didático da rota `/ciclo-de-vida`.
//!
//! No Laravel PHP isso equivaleria a um `LifecycleController::__invoke()` que consulta
//! o banco via Eloquent e devolve `Inertia::render('Store/Lifecycle', [...])`.
//! Aqui em Rust:
//! - `pub async fn show()` define uma função assíncrona executada pelo runtime Tokio.
//! - `laravel::Result<Page>` indica que o retorno pode ser `Ok(Page)` ou `Err(...)`.
//! - O operador `?` no final das chamadas `.await?` propaga qualquer erro de banco/I/O
//!   automaticamente (substituindo blocos `try { ... } catch (...)` do PHP).

use laravel::inertia::{self, Page, props};
use serde_json::json;

use crate::models::{Badge, Category, Coupon, Order, Product, SearchTerm};

/// Consulta contagens reais no MySQL 8.4 e renderiza a página React `Store/Lifecycle`.
pub async fn show() -> laravel::Result<Page> {
    // `.count().await?` compila uma query `SELECT COUNT(*) ...` tipada contra o schema
    // e aguarda a resposta do pool MySQL sem bloquear a thread do servidor.
    let active_products = Product::query().filter(Product::is_active.eq(true)).count().await?;
    let categories_count = Category::query().count().await?;
    let badges_count = Badge::query().count().await?;
    let coupons_count = Coupon::query().count().await?;
    let orders_count = Order::query().count().await?;
    let searches_count = SearchTerm::query().count().await?;

    // `props!` serializa valores em JSON para a prop Inertia exatamente como um array associativo PHP.
    Ok(inertia::render(
        "Store/Lifecycle",
        props! {
            telemetry => json!({
                "laravelVersion": laravel::VERSION,
                "activeProducts": active_products,
                "categoriesCount": categories_count,
                "badgesCount": badges_count,
                "couponsCount": coupons_count,
                "ordersCount": orders_count,
                "searchesCount": searches_count,
            }),
        },
    ))
}
