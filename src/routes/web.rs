//! Mapa principal de rotas Web da loja (equivalente ao `routes/web.php` no Laravel).
//!
//! Observe como parâmetros dinâmicos entre chaves (`{product}`, `{order}`, `{address}`)
//! usam Route Model Binding: o framework busca o registro automaticamente no MySQL antes
//! mesmo de entrar no handler, retornando `404` se não existir.

use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{addresses, admin, auth, cart, catalog, checkout, lifecycle, orders};
use crate::http::middleware::require_admin;

/// Registra todas as rotas HTML/Inertia no `Router` emprestado mutavelmente (`&mut Router`).
pub fn routes(route: &mut Router) {
    // --- Vitrine pública & estudo de arquitetura ---
    route.get("/", catalog::index);
    route.get("/ciclo-de-vida", lifecycle::show);
    // `{product}` usa `#[model(route_key = "slug")]` declarado em `src/models/product.rs`.
    route.get("/products/{product}", catalog::show);

    // --- Carrinho persistente (visitantes usam token em sessão; usuários logados usam `user_id`) ---
    route.get("/cart", cart::index);
    route.post("/cart/items", cart::store);
    route.patch("/cart/items/{cart_item}", cart::update_item);
    route.delete("/cart/items/{cart_item}", cart::destroy);
    route.post("/cart/shipping", cart::quote_shipping);
    route.post("/cart/coupon", cart::apply_coupon);
    route.delete("/cart/coupon", cart::remove_coupon);

    // --- Somente visitantes (`guest` middleware) ---
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
    });

    // --- Cliente autenticado (`auth` middleware) ---
    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);

        route.get("/addresses", addresses::index);
        route.post("/addresses", addresses::store);
        route.patch("/addresses/{address}/default", addresses::make_default);
        route.delete("/addresses/{address}", addresses::destroy);

        route.get("/checkout", checkout::show);
        route.post("/checkout", checkout::store);

        route.get("/orders", orders::index);
        route.get("/orders/{order}", orders::show);
    });

    // --- Painel Administrativo: exige usuário logado E `is_admin == true` ---
    // Em Rust, múltiplos middlewares podem ser passados como uma tupla `(Authenticate, require_admin)`.
    route.middleware((Authenticate, require_admin)).group(|route| {
        route.get("/admin", admin::dashboard);

        route.get("/admin/products", admin::products_index);
        route.post("/admin/products", admin::products_store);
        route.patch("/admin/products/{product_id}", admin::products_update);
        route.delete("/admin/products/{product_id}", admin::products_destroy);

        route.get("/admin/categories", admin::categories_index);
        route.post("/admin/categories", admin::categories_store);
        route.patch("/admin/categories/{category}", admin::categories_update);
        route.delete("/admin/categories/{category}", admin::categories_destroy);

        route.get("/admin/badges", admin::badges_index);
        route.post("/admin/badges", admin::badges_store);
        route.patch("/admin/badges/{badge}", admin::badges_update);
        route.delete("/admin/badges/{badge}", admin::badges_destroy);

        route.get("/admin/orders", admin::orders_index);
        route.patch("/admin/orders/{order}", admin::orders_update);

        route.get("/admin/coupons", admin::coupons_index);
        route.post("/admin/coupons", admin::coupons_store);
        route.patch("/admin/coupons/{coupon}", admin::coupons_update);
        route.delete("/admin/coupons/{coupon}", admin::coupons_destroy);

        route.get("/admin/appearance", admin::appearance_edit);
        route.patch("/admin/appearance", admin::appearance_update);
    });

    // Qualquer URL desconhecida retorna página 404 do Inertia sem bloquear por CSRF.
    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
