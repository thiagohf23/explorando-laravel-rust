use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{addresses, admin, auth, cart, catalog, checkout, orders};
use crate::http::middleware::require_admin;

pub fn routes(route: &mut Router) {
    route.get("/", catalog::index);
    route.get("/products/{product}", catalog::show);

    route.get("/cart", cart::index);
    route.post("/cart/items", cart::store);
    route.patch("/cart/items/{cart_item}", cart::update_item);
    route.delete("/cart/items/{cart_item}", cart::destroy);
    route.post("/cart/shipping", cart::quote_shipping);
    route.post("/cart/coupon", cart::apply_coupon);
    route.delete("/cart/coupon", cart::remove_coupon);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
    });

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

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
