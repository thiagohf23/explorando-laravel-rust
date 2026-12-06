use std::collections::BTreeSet;

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::actions;
use crate::models::Product;

#[laravel::query]
pub struct CatalogFilters {
    pub q: Option<String>,
    pub category: Option<String>,
}

#[laravel::auth::page(home)]
pub async fn index(session: Session, Query(filters): Query<CatalogFilters>) -> laravel::Result<Page> {
    let all_active = Product::query()
        .filter(Product::is_active.eq(true))
        .order_by(Product::id.asc())
        .get()
        .await?;

    let categories: Vec<String> = all_active
        .iter()
        .map(|p| p.category.clone())
        .collect::<BTreeSet<_>>()
        .into_iter()
        .collect();

    let mut query = Product::query().filter(Product::is_active.eq(true));

    if let Some(search) = filters.q.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        query = query.filter(Product::name.contains(search) | Product::description.contains(search));
    }

    if let Some(category) = filters
        .category
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty() && *s != "Todas")
    {
        query = query.filter(Product::category.eq(category));
    }

    let products = query.order_by(Product::id.asc()).get().await?;
    let banner_coupons = actions::cart::active_banner_coupons().await?;
    let saved_cep = session.get::<String>(actions::cart::SELECTED_CEP_SESSION_KEY);
    let applied_coupon_code = session.get::<String>(actions::cart::APPLIED_COUPON_SESSION_KEY);

    Ok(inertia::render(
        "Store/Index",
        props! {
            products,
            categories,
            bannerCoupons => banner_coupons,
            filters => serde_json::json!({
                "q": filters.q.unwrap_or_default(),
                "category": filters.category.unwrap_or_default(),
            }),
            savedCep => saved_cep,
            appliedCouponCode => applied_coupon_code,
        },
    ))
}

pub async fn show(product: Product) -> laravel::Result<Page> {
    laravel::abort_unless(product.is_active, 404)?;

    let related = Product::query()
        .filter(Product::is_active.eq(true) & Product::category.eq(&product.category) & Product::id.ne(product.id))
        .order_by(Product::id.asc())
        .limit(3)
        .get()
        .await?;

    let banner_coupons = actions::cart::active_banner_coupons().await?;

    Ok(inertia::render(
        "Store/Product",
        props! {
            product,
            related,
            bannerCoupons => banner_coupons,
        },
    ))
}
