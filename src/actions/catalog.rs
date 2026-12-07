//! Action e contexto em memória para enriquecer produtos da vitrine.
//!
//! `CatalogContext::load()` evita consultas N+1 carregando categorias, badges e vendas
//! agregadas por `OrderItem` em mapas indexados por ID/nome antes de montar `EnrichedProduct`.

use std::collections::{BTreeSet, HashMap, HashSet};

use laravel::db;
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Badge, Category, Product, SearchTerm, StoreSetting};

#[derive(Clone, Debug, Serialize)]
pub struct EnrichedProduct {
    #[serde(flatten)]
    pub product: Product,
    pub category_slug: String,
    pub is_electronic: bool,
    pub category_icon: String,
    pub category_color: String,
    pub category_badge: Option<String>,
    pub badge_color: String,
    pub badge_icon: Option<String>,
    pub units_sold: i64,
    pub search_score: i64,
    pub is_best_seller: bool,
    pub qualifies_free_shipping: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct CategorySummary {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub icon: String,
    pub color_token: String,
    pub badge_label: Option<String>,
    pub description: Option<String>,
    pub is_electronic: bool,
    pub sort_order: i32,
    pub active_products_count: i64,
}

#[derive(Clone, Debug, Serialize)]
pub struct BadgeSummary {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub color_token: String,
    pub icon: Option<String>,
    pub is_active: bool,
    pub products_count: usize,
}

#[derive(Clone, Debug, Serialize)]
pub struct CatalogCounts {
    pub total: usize,
    pub electronic: usize,
    pub non_electronic: usize,
    pub in_stock: usize,
}

#[derive(db::FromRow)]
struct SalesAggregateRow {
    product_id: u64,
    units_sold: i64,
}

pub struct CatalogContext {
    pub categories: Vec<Category>,
    pub badges: Vec<Badge>,
    pub categories_by_id: HashMap<u64, Category>,
    pub categories_by_key: HashMap<String, Category>,
    pub badges_by_id: HashMap<u64, Badge>,
    pub badges_by_name: HashMap<String, Badge>,
    pub sales_by_product: HashMap<u64, i64>,
    pub top_terms: Vec<SearchTerm>,
    pub free_shipping_threshold: Decimal,
}

impl CatalogContext {
    pub async fn load() -> laravel::Result<Self> {
        let categories = Category::query()
            .order_by(Category::sort_order.asc())
            .order_by(Category::name.asc())
            .get()
            .await?;

        let mut categories_by_id = HashMap::with_capacity(categories.len());
        let mut categories_by_key = HashMap::with_capacity(categories.len() * 2);
        for cat in &categories {
            categories_by_key.insert(cat.name.to_ascii_lowercase(), cat.clone());
            categories_by_key.insert(cat.slug.to_ascii_lowercase(), cat.clone());
            categories_by_id.insert(cat.id, cat.clone());
        }

        let badges = Badge::query().order_by(Badge::name.asc()).get().await?;
        let mut badges_by_id = HashMap::with_capacity(badges.len());
        let mut badges_by_name = HashMap::with_capacity(badges.len());
        for badge in &badges {
            badges_by_name.insert(badge.name.to_ascii_lowercase(), badge.clone());
            badges_by_id.insert(badge.id, badge.clone());
        }

        let sales_by_product = sales_map_by_product().await?;
        let top_terms = SearchTerm::query()
            .order_by(SearchTerm::hits_count.desc())
            .order_by(SearchTerm::last_searched_at.desc())
            .limit(12)
            .get()
            .await?;
        let settings = StoreSetting::current().await?;

        Ok(Self {
            categories,
            badges,
            categories_by_id,
            categories_by_key,
            badges_by_id,
            badges_by_name,
            sales_by_product,
            top_terms,
            free_shipping_threshold: settings.free_shipping_threshold,
        })
    }

    pub fn resolve_category(&self, product: &Product) -> Option<&Category> {
        product
            .category_id
            .and_then(|id| self.categories_by_id.get(&id))
            .or_else(|| self.categories_by_key.get(&product.category.to_ascii_lowercase()))
    }

    pub fn resolve_badge(&self, product: &Product) -> Option<&Badge> {
        product.badge_id.and_then(|id| self.badges_by_id.get(&id)).or_else(|| {
            product
                .badge
                .as_deref()
                .and_then(|name| self.badges_by_name.get(&name.to_ascii_lowercase()))
        })
    }

    pub fn enrich(&self, products: &[Product]) -> Vec<EnrichedProduct> {
        let mut sold_counts: Vec<i64> = products
            .iter()
            .map(|p| *self.sales_by_product.get(&p.id).unwrap_or(&0))
            .filter(|&count| count > 0)
            .collect();
        sold_counts.sort_unstable_by(|a, b| b.cmp(a));
        let top_threshold = sold_counts.get(2).copied().or_else(|| sold_counts.last().copied());

        products
            .iter()
            .map(|product| {
                let cat = self.resolve_category(product);
                let badge_model = self.resolve_badge(product);
                let units_sold = *self.sales_by_product.get(&product.id).unwrap_or(&0);
                let search_score = compute_search_score(product, &self.top_terms);
                let is_best_seller = top_threshold.is_some_and(|min_sold| units_sold > 0 && units_sold >= min_sold);

                let (category_slug, is_electronic, category_icon, category_color, category_badge) = match cat {
                    Some(c) => (
                        c.slug.clone(),
                        c.is_electronic,
                        c.icon.clone(),
                        c.color_token.clone(),
                        c.badge_label.clone(),
                    ),
                    None => (
                        product.category.slug(),
                        !product.category.to_ascii_lowercase().contains("mesa"),
                        default_icon_for_category(&product.category).to_string(),
                        "zinc".to_string(),
                        None,
                    ),
                };

                let (badge_color, badge_icon) = match badge_model {
                    Some(b) if b.is_active => (b.color_token.clone(), b.icon.clone()),
                    _ => ("orange".to_string(), None),
                };

                EnrichedProduct {
                    qualifies_free_shipping: product.price >= self.free_shipping_threshold,
                    product: product.clone(),
                    category_slug,
                    is_electronic,
                    category_icon,
                    category_color,
                    category_badge,
                    badge_color,
                    badge_icon,
                    units_sold,
                    search_score,
                    is_best_seller,
                }
            })
            .collect()
    }
}

pub async fn sales_map_by_product() -> laravel::Result<HashMap<u64, i64>> {
    let rows: Vec<SalesAggregateRow> = db::query!(
        "SELECT oi.product_id, CAST(COALESCE(SUM(oi.quantity), 0) AS SIGNED) AS units_sold \
         FROM order_items oi \
         INNER JOIN orders o ON o.id = oi.order_id \
         WHERE o.status IN ('confirmed', 'shipped') \
         GROUP BY oi.product_id"
    )
    .select_as()
    .await?;

    Ok(rows.into_iter().map(|r| (r.product_id, r.units_sold)).collect())
}

pub async fn record_search_term(raw_query: &str, results_count: usize) -> laravel::Result<()> {
    let normalized = raw_query.trim().to_ascii_lowercase();
    let len = normalized.chars().count();
    if !(2..=120).contains(&len) {
        return Ok(());
    }

    let now: laravel::time::Timestamp = laravel::now().into();
    let results_count = results_count as i32;

    if let Some(mut existing) = SearchTerm::query()
        .filter(SearchTerm::term.eq(&normalized))
        .first()
        .await?
    {
        update!(existing {
            hits_count += 1,
            last_results_count: results_count,
            last_searched_at: now,
        })
        .await?;
    } else {
        let _ = create!(SearchTerm {
            term: &normalized,
            hits_count: 1,
            last_results_count: results_count,
            last_searched_at: now,
        })
        .await;
    }

    Ok(())
}

pub fn build_category_summaries(categories: &[Category], enriched_active: &[EnrichedProduct]) -> Vec<CategorySummary> {
    let mut counts_by_name: HashMap<String, i64> = HashMap::new();
    for item in enriched_active {
        *counts_by_name
            .entry(item.product.category.to_ascii_lowercase())
            .or_insert(0) += 1;
    }

    let mut seen_names: HashSet<String> = HashSet::new();
    let mut summaries: Vec<CategorySummary> = categories
        .iter()
        .filter(|c| c.is_active)
        .map(|cat| {
            let key = cat.name.to_ascii_lowercase();
            seen_names.insert(key.clone());
            let count = *counts_by_name.get(&key).unwrap_or(&0);
            CategorySummary {
                id: cat.id,
                name: cat.name.clone(),
                slug: cat.slug.clone(),
                icon: cat.icon.clone(),
                color_token: cat.color_token.clone(),
                badge_label: cat.badge_label.clone(),
                description: cat.description.clone(),
                is_electronic: cat.is_electronic,
                sort_order: cat.sort_order,
                active_products_count: count,
            }
        })
        .filter(|s| s.active_products_count > 0)
        .collect();

    // Ensure ad-hoc categories from tests/legacy rows remain discoverable in the filter bar.
    let mut extra_names = BTreeSet::new();
    for item in enriched_active {
        let key = item.product.category.to_ascii_lowercase();
        if !seen_names.contains(&key) {
            extra_names.insert(item.product.category.clone());
        }
    }

    for extra_name in extra_names {
        let count = *counts_by_name.get(&extra_name.to_ascii_lowercase()).unwrap_or(&0);
        summaries.push(CategorySummary {
            id: 0,
            name: extra_name.clone(),
            slug: extra_name.slug(),
            icon: default_icon_for_category(&extra_name).to_string(),
            color_token: "zinc".to_string(),
            badge_label: None,
            description: None,
            is_electronic: !extra_name.to_ascii_lowercase().contains("mesa"),
            sort_order: 999,
            active_products_count: count,
        });
    }

    summaries
}

pub fn product_matches_badge(item: &EnrichedProduct, badge_id: Option<u64>, badge_name: &str) -> bool {
    badge_id.is_some_and(|id| item.product.badge_id == Some(id))
        || item
            .product
            .badge
            .as_deref()
            .is_some_and(|name| name.eq_ignore_ascii_case(badge_name))
        || item
            .category_badge
            .as_deref()
            .is_some_and(|name| name.eq_ignore_ascii_case(badge_name))
}

pub fn build_badge_summaries(badges: &[Badge], enriched_active: &[EnrichedProduct]) -> Vec<BadgeSummary> {
    badges
        .iter()
        .filter(|b| b.is_active)
        .map(|badge| {
            let products_count = enriched_active
                .iter()
                .filter(|item| product_matches_badge(item, Some(badge.id), &badge.name))
                .count();

            BadgeSummary {
                id: badge.id,
                name: badge.name.clone(),
                slug: badge.slug.clone(),
                color_token: badge.color_token.clone(),
                icon: badge.icon.clone(),
                is_active: badge.is_active,
                products_count,
            }
        })
        .collect()
}

pub fn related_products(
    target: &EnrichedProduct,
    active_catalog: &[EnrichedProduct],
    limit: usize,
) -> Vec<EnrichedProduct> {
    let mut picked: Vec<EnrichedProduct> = Vec::with_capacity(limit);
    let mut used_ids: HashSet<u64> = HashSet::new();
    used_ids.insert(target.product.id);

    let mut ranked: Vec<EnrichedProduct> = active_catalog
        .iter()
        .filter(|item| item.product.id != target.product.id)
        .cloned()
        .collect();

    ranked.sort_by(|a, b| {
        b.units_sold
            .cmp(&a.units_sold)
            .then_with(|| b.search_score.cmp(&a.search_score))
            .then_with(|| a.product.id.cmp(&b.product.id))
    });

    // Tier 1: same category
    for item in &ranked {
        if picked.len() >= limit {
            break;
        }
        let same_cat = (target.product.category_id.is_some() && item.product.category_id == target.product.category_id)
            || item.product.category.eq_ignore_ascii_case(&target.product.category);
        if same_cat && used_ids.insert(item.product.id) {
            picked.push(item.clone());
        }
    }

    // Tier 2: same electronic/non-electronic classification
    for item in &ranked {
        if picked.len() >= limit {
            break;
        }
        if item.is_electronic == target.is_electronic && used_ids.insert(item.product.id) {
            picked.push(item.clone());
        }
    }

    // Tier 3: top remaining catalog items (best-sellers / popular)
    for item in &ranked {
        if picked.len() >= limit {
            break;
        }
        if used_ids.insert(item.product.id) {
            picked.push(item.clone());
        }
    }

    picked
}

pub fn sort_enriched(items: &mut [EnrichedProduct], sort: &str) {
    match sort {
        "best_sellers" => items.sort_by(|a, b| {
            b.units_sold
                .cmp(&a.units_sold)
                .then_with(|| a.product.id.cmp(&b.product.id))
        }),
        "most_searched" => items.sort_by(|a, b| {
            b.search_score
                .cmp(&a.search_score)
                .then_with(|| b.units_sold.cmp(&a.units_sold))
                .then_with(|| a.product.id.cmp(&b.product.id))
        }),
        "price_asc" => items.sort_by(|a, b| {
            a.product
                .price
                .cmp(&b.product.price)
                .then_with(|| a.product.id.cmp(&b.product.id))
        }),
        "price_desc" => items.sort_by(|a, b| {
            b.product
                .price
                .cmp(&a.product.price)
                .then_with(|| a.product.id.cmp(&b.product.id))
        }),
        "newest" => items.sort_by_key(|a| std::cmp::Reverse(a.product.id)),
        _ => items.sort_by_key(|a| a.product.id),
    }
}

fn compute_search_score(product: &Product, top_terms: &[SearchTerm]) -> i64 {
    let haystack = format!(
        "{} {} {}",
        product.name.to_ascii_lowercase(),
        product.category.to_ascii_lowercase(),
        product.description.to_ascii_lowercase()
    );

    top_terms
        .iter()
        .filter(|t| haystack.contains(&t.term))
        .map(|t| i64::from(t.hits_count))
        .sum()
}

fn default_icon_for_category(category: &str) -> &'static str {
    match category.to_ascii_lowercase().as_str() {
        "teclados" => "⌨️",
        "mouses" => "🖱️",
        "monitores" => "🖥️",
        "armazenamento" => "⚡",
        "conectividade" => "🔌",
        "periféricos" | "perifericos" => "🎧",
        "acessórios de mesa" | "acessorios de mesa" | "acessórios" => "🪑",
        _ => "📦",
    }
}
