//! Rotas JSON da API prefixadas automaticamente com `/api` (`routes/api.php` no Laravel).
//!
//! Diferente de `routes/web.rs`, este grupo não passa pela sessão web nem renderiza Inertia.

use laravel::prelude::*;
use serde_json::json;

pub fn routes(route: &mut Router) {
    // Retorna JSON puro serializado via `serde_json::json!`.
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.fallback(async || laravel::abort(404));
}
