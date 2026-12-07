//! Handlers públicos da vitrine (`/`, `/products/{product}`).
//!
//! Equivale ao `CatalogController` no Laravel PHP:
//! - `#[laravel::query]` extrai e tipa query strings como `?q=...&electronic=electronic`.
//! - `#[laravel::auth::page(home)]` marca esta rota como destino padrão após login/logout.
//! - `inertia::render("Store/Index", props! { ... })` envia JSON para `Store/Index.tsx`.

use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::actions;
use crate::actions::catalog::{CatalogContext, CatalogCounts, EnrichedProduct};
use crate::models::{Product, StoreSetting};

#[laravel::query]
pub struct CatalogFilters {
    pub q: Option<String>,
    pub category: Option<String>,
    pub electronic: Option<String>,
    pub badge: Option<String>,
    pub sort: Option<String>,
    pub in_stock: Option<String>,
}

#[laravel::auth::page(home)]
pub async fn index(session: Session, Query(filters): Query<CatalogFilters>) -> laravel::Result<Page> {
    let all_active = Product::query()
        .filter(Product::is_active.eq(true))
        .order_by(Product::id.asc())
        .get()
        .await?;

    let ctx = CatalogContext::load().await?;
    let all_enriched = ctx.enrich(&all_active);
    let categories = actions::catalog::build_category_summaries(&ctx.categories, &all_enriched);
    let active_badges = actions::catalog::build_badge_summaries(&ctx.badges, &all_enriched);

    let counts = CatalogCounts {
        total: all_enriched.len(),
        electronic: all_enriched.iter().filter(|p| p.is_electronic).count(),
        non_electronic: all_enriched.iter().filter(|p| !p.is_electronic).count(),
        in_stock: all_enriched.iter().filter(|p| p.product.stock > 0).count(),
    };

    let mut best_sellers: Vec<EnrichedProduct> = all_enriched.iter().filter(|p| p.units_sold > 0).cloned().collect();
    actions::catalog::sort_enriched(&mut best_sellers, "best_sellers");
    best_sellers.truncate(4);

    let search = filters.q.as_deref().map(str::trim).unwrap_or("").to_string();
    let category = filters
        .category
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty() && *s != "Todas")
        .unwrap_or("")
        .to_string();
    let electronic = filters.electronic.as_deref().map(str::trim).unwrap_or("").to_string();
    let badge = filters.badge.as_deref().map(str::trim).unwrap_or("").to_string();
    let sort = filters
        .sort
        .as_deref()
        .map(str::trim)
        .unwrap_or("relevance")
        .to_string();
    let in_stock_only = matches!(filters.in_stock.as_deref(), Some("1") | Some("true"));

    let matched_badge_id = if badge.is_empty() {
        None
    } else {
        ctx.badges_by_name.get(&badge.to_ascii_lowercase()).map(|b| b.id)
    };

    let search_lower = search.to_ascii_lowercase();
    let mut products: Vec<EnrichedProduct> = all_enriched
        .iter()
        .filter(|item| {
            if !search_lower.is_empty() {
                let matches_q = item.product.name.to_ascii_lowercase().contains(&search_lower)
                    || item.product.description.to_ascii_lowercase().contains(&search_lower)
                    || item.product.category.to_ascii_lowercase().contains(&search_lower);
                if !matches_q {
                    return false;
                }
            }

            if !category.is_empty()
                && !item.product.category.eq_ignore_ascii_case(&category)
                && !item.category_slug.eq_ignore_ascii_case(&category)
            {
                return false;
            }

            match electronic.as_str() {
                "electronic" if !item.is_electronic => return false,
                "non_electronic" if item.is_electronic => return false,
                _ => {}
            }

            if !badge.is_empty() && !actions::catalog::product_matches_badge(item, matched_badge_id, &badge) {
                return false;
            }

            !(in_stock_only && item.product.stock <= 0)
        })
        .cloned()
        .collect();

    actions::catalog::sort_enriched(&mut products, &sort);

    let top_search_terms: Vec<_> = if search.chars().count() >= 2 {
        actions::catalog::record_search_term(&search, products.len()).await?;
        crate::models::SearchTerm::query()
            .filter(crate::models::SearchTerm::last_results_count.gt(0))
            .order_by(crate::models::SearchTerm::hits_count.desc())
            .order_by(crate::models::SearchTerm::last_searched_at.desc())
            .limit(6)
            .get()
            .await?
    } else {
        ctx.top_terms
            .iter()
            .filter(|t| t.last_results_count > 0)
            .take(6)
            .cloned()
            .collect()
    };

    let suggestions = if products.is_empty() {
        let mut fallback = all_enriched.clone();
        actions::catalog::sort_enriched(&mut fallback, "best_sellers");
        fallback.truncate(3);
        fallback
    } else {
        Vec::new()
    };

    let banner_coupons = actions::cart::active_banner_coupons().await?;
    let saved_cep = session.get::<String>(actions::cart::SELECTED_CEP_SESSION_KEY);
    let applied_coupon_code = session.get::<String>(actions::cart::APPLIED_COUPON_SESSION_KEY);

    Ok(inertia::render(
        "Store/Index",
        props! {
            products,
            categories,
            badges => active_badges,
            bestSellers => best_sellers,
            topSearchTerms => top_search_terms,
            suggestions,
            counts,
            bannerCoupons => banner_coupons,
            filters => serde_json::json!({
                "q": search,
                "category": category,
                "electronic": electronic,
                "badge": badge,
                "sort": sort,
                "in_stock": in_stock_only,
            }),
            savedCep => saved_cep,
            appliedCouponCode => applied_coupon_code,
        },
    ))
}

pub async fn show(session: Session, product: Product) -> laravel::Result<Page> {
    laravel::abort_unless(product.is_active, 404)?;

    let all_active = Product::query()
        .filter(Product::is_active.eq(true))
        .order_by(Product::id.asc())
        .get()
        .await?;

    let ctx = CatalogContext::load().await?;
    let all_enriched = ctx.enrich(&all_active);
    let enriched_product = all_enriched
        .iter()
        .find(|p| p.product.id == product.id)
        .cloned()
        .unwrap_or_else(|| {
            ctx.enrich(std::slice::from_ref(&product))
                .into_iter()
                .next()
                .expect("single product")
        });

    let related = actions::catalog::related_products(&enriched_product, &all_enriched, 4);
    let banner_coupons = actions::cart::active_banner_coupons().await?;
    let top_search_terms: Vec<_> = ctx
        .top_terms
        .iter()
        .filter(|t| t.last_results_count > 0)
        .take(6)
        .cloned()
        .collect();

    let settings = StoreSetting::current().await?;
    let preview_cep = session
        .get::<String>(actions::cart::SELECTED_CEP_SESSION_KEY)
        .unwrap_or_else(|| "01310-100".to_string());
    let shipping_preview = actions::shipping::quote_shipping(
        &preview_cep,
        &product.price,
        product.weight_grams,
        &settings.free_shipping_threshold,
        false,
    )
    .ok();

    Ok(inertia::render(
        "Store/Product",
        props! {
            product => enriched_product,
            related,
            bannerCoupons => banner_coupons,
            topSearchTerms => top_search_terms,
            shippingPreview => shipping_preview,
            previewCep => preview_cep,
        },
    ))
}
