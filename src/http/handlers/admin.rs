//! Handlers do painel administrativo (`/admin*`), protegidos por `(Authenticate, require_admin)`.
//!
//! Cobre painel com telemetria real (mais vendidos e termos buscados), produtos, categorias,
//! badges editoriais, despacho de pedidos, cupons e personalização sazonal da vitrine.

use laravel::db::{self, col, values};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::time::{Timestamp, civil};
use laravel::validation::invalid;

use crate::actions::catalog::{CatalogContext, sort_enriched};
use crate::models::{
    Badge, Category, Coupon, DiscountType, Order, OrderItem, OrderStatus, Product, SearchTerm, StoreSetting,
};

#[laravel::input]
#[validate(authenticated)]
pub struct AdminProductInput {
    #[validate(required, min_length(2), max_length(160))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(max_length(180))]
    pub slug: Option<String>,
    pub category_id: Option<u64>,
    #[validate(max_length(80))]
    pub category: Option<String>,
    #[validate(required, min_length(5))]
    pub description: String,
    #[validate(required, min_value(0))]
    pub price: Decimal,
    #[validate(required, min_value(1), max_value(100000))]
    pub weight_grams: i32,
    #[validate(required, min_value(0), max_value(100000))]
    pub stock: i32,
    pub badge_id: Option<u64>,
    #[validate(max_length(60))]
    pub badge: Option<String>,
    #[serde(default)]
    pub is_active: bool,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AdminCategoryInput {
    #[validate(required, min_length(2), max_length(80))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(max_length(100))]
    pub slug: Option<String>,
    #[validate(max_length(20))]
    pub icon: Option<String>,
    #[validate(required, one_of("rose", "emerald", "sky", "amber", "violet", "orange", "zinc"))]
    pub color_token: String,
    #[validate(max_length(60))]
    pub badge_label: Option<String>,
    #[validate(max_length(255))]
    pub description: Option<String>,
    #[serde(default)]
    pub is_electronic: bool,
    #[serde(default)]
    pub is_active: bool,
    #[serde(default)]
    #[validate(min_value(0), max_value(999))]
    pub sort_order: i32,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AdminBadgeInput {
    #[validate(required, min_length(2), max_length(60))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(max_length(80))]
    pub slug: Option<String>,
    #[validate(required, one_of("rose", "emerald", "sky", "amber", "violet", "orange", "zinc"))]
    pub color_token: String,
    #[validate(max_length(20))]
    pub icon: Option<String>,
    #[serde(default)]
    pub is_active: bool,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AdminCouponInput {
    #[transform(uppercase)]
    #[validate(required, min_length(2), max_length(40), alpha_dash, ascii)]
    pub code: String,
    #[validate(required, min_length(2), max_length(120))]
    pub title: String,
    #[validate(required, min_length(4), max_length(255))]
    pub description: String,
    #[validate(required, one_of("percentage", "fixed", "free_shipping"))]
    pub discount_type: String,
    #[validate(required, min_value(0))]
    pub discount_value: Decimal,
    #[validate(min_value(0))]
    pub min_subtotal: Option<Decimal>,
    #[validate(min_value(1))]
    pub max_uses: Option<i32>,
    #[validate(max_length(20))]
    pub expires_at: Option<String>,
    #[serde(default)]
    pub show_banner: bool,
    #[serde(default)]
    pub is_active: bool,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateAppearanceInput {
    #[validate(required, one_of("natal", "black_friday", "padrao"))]
    pub theme_preset: String,
    #[validate(required, min_length(2), max_length(120))]
    pub hero_badge: String,
    #[validate(required, min_length(3), max_length(180))]
    pub hero_title: String,
    #[validate(required, min_length(5))]
    pub hero_subtitle: String,
    #[serde(default)]
    pub promo_banner_enabled: bool,
    #[validate(required, min_length(3), max_length(255))]
    pub promo_banner_text: String,
    #[transform(uppercase)]
    #[validate(max_length(40))]
    pub promo_banner_coupon_code: Option<String>,
    #[validate(required, min_value(0))]
    pub free_shipping_threshold: Decimal,
    #[serde(default)]
    pub snow_enabled: bool,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AdminOrderUpdateInput {
    #[validate(required, one_of("pending", "confirmed", "shipped"))]
    pub status: String,
    #[transform(uppercase)]
    #[validate(max_length(32))]
    pub tracking_code: Option<String>,
}

#[laravel::query]
pub struct OrdersFilterQuery {
    pub status: Option<String>,
}

pub async fn dashboard() -> laravel::Result<Page> {
    let products = Product::query().order_by(Product::id.asc()).get().await?;
    let ctx = CatalogContext::load().await?;
    let enriched = ctx.enrich(&products);

    let products_count = products.len();
    let active_products_count = products.iter().filter(|p| p.is_active).count();
    let low_stock_products: Vec<_> = products
        .iter()
        .filter(|p| p.is_active && p.stock <= 5)
        .take(5)
        .cloned()
        .collect();
    let low_stock_count = products.iter().filter(|p| p.is_active && p.stock <= 5).count();
    let categories_count = Category::query().filter(Category::is_active.eq(true)).count().await?;
    let electronic_categories_count = Category::query()
        .filter(Category::is_active.eq(true) & Category::is_electronic.eq(true))
        .count()
        .await?;
    let badges_count = Badge::query().filter(Badge::is_active.eq(true)).count().await?;
    let coupons_count = Coupon::query().filter(Coupon::is_active.eq(true)).count().await?;

    let mut best_sellers: Vec<_> = enriched.into_iter().filter(|item| item.units_sold > 0).collect();
    sort_enriched(&mut best_sellers, "best_sellers");
    best_sellers.truncate(5);

    let top_searches = SearchTerm::query()
        .order_by(SearchTerm::hits_count.desc())
        .order_by(SearchTerm::last_searched_at.desc())
        .limit(8)
        .get()
        .await?;

    let all_orders = Order::query().order_by(Order::id.desc()).get().await?;
    let total_revenue = all_orders
        .iter()
        .filter(|o| o.status != OrderStatus::Pending)
        .fold(Decimal::from(0), |acc, o| (&acc + &o.total).round(2));
    let orders_count = all_orders.len();
    let recent_orders: Vec<_> = all_orders.into_iter().take(5).collect();
    let settings = StoreSetting::current().await?;

    Ok(inertia::render(
        "Admin/Dashboard",
        props! {
            stats => serde_json::json!({
                "productsCount": products_count,
                "activeProductsCount": active_products_count,
                "lowStockCount": low_stock_count,
                "categoriesCount": categories_count,
                "electronicCategoriesCount": electronic_categories_count,
                "badgesCount": badges_count,
                "couponsCount": coupons_count,
                "ordersCount": orders_count,
                "totalRevenue": total_revenue,
            }),
            lowStockProducts => low_stock_products,
            bestSellers => best_sellers,
            topSearches => top_searches,
            recentOrders => recent_orders,
            settings,
        },
    ))
}

pub async fn products_index() -> laravel::Result<Page> {
    let raw_products = Product::query().order_by(Product::id.desc()).get().await?;
    let ctx = CatalogContext::load().await?;
    let products = ctx.enrich(&raw_products);
    let categories = ctx.categories;
    let badges = ctx.badges;

    Ok(inertia::render(
        "Admin/Products",
        props! {
            products,
            categories,
            badges,
        },
    ))
}

pub async fn products_store(Valid(input): Valid<AdminProductInput>) -> laravel::Result<Redirect> {
    let slug = resolve_slug(input.slug.as_deref(), &input.name);

    if Product::query().filter(Product::slug.eq(&slug)).exists().await? {
        invalid!(slug => "Já existe um produto com este slug.");
    }

    let (category_id, category, badge_id, badge) = resolve_product_category_and_badge(
        input.category_id,
        input.category.as_deref(),
        input.badge_id,
        input.badge.as_deref(),
    )
    .await?;

    let product = create!(Product {
        category_id,
        name: input.name.trim(),
        slug,
        category: &category,
        description: input.description.trim(),
        price: input.price.round(2),
        weight_grams: input.weight_grams,
        stock: input.stock,
        badge_id,
        badge,
        is_active: input.is_active,
    })
    .await?;

    inertia::flash("toast", format!("Produto '{}' cadastrado!", product.name))?;
    Ok(Redirect::back())
}

pub async fn products_update(
    Params(product_id): Params<u64>,
    Valid(input): Valid<AdminProductInput>,
) -> laravel::Result<Redirect> {
    let mut product = Product::find_or_fail(product_id).await?;
    let next_slug = resolve_slug(input.slug.as_deref(), &input.name);

    if Product::query()
        .filter(Product::slug.eq(&next_slug) & Product::id.ne(product.id))
        .exists()
        .await?
    {
        invalid!(slug => "Outro produto já utiliza este slug.");
    }

    let (category_id, category, badge_id, badge) = resolve_product_category_and_badge(
        input.category_id,
        input.category.as_deref(),
        input.badge_id,
        input.badge.as_deref(),
    )
    .await?;

    update!(product {
        category_id,
        name: input.name.trim(),
        slug: next_slug,
        category: &category,
        description: input.description.trim(),
        price: input.price.round(2),
        weight_grams: input.weight_grams,
        stock: input.stock,
        badge_id,
        badge,
        is_active: input.is_active,
    })
    .await?;

    inertia::flash("toast", format!("Produto '{}' atualizado!", product.name))?;
    Ok(Redirect::back())
}

pub async fn products_destroy(Params(product_id): Params<u64>) -> laravel::Result<Redirect> {
    let mut product = Product::find_or_fail(product_id).await?;

    if OrderItem::query()
        .filter(OrderItem::product_id.eq(product.id))
        .exists()
        .await?
    {
        update!(product { is_active: false }).await?;
        inertia::flash(
            "toast",
            format!("Produto '{}' possui pedidos e foi apenas desativado.", product.name),
        )?;
        return Ok(Redirect::back());
    }

    let name = product.name.clone();
    product.delete().await?;
    inertia::flash("toast", format!("Produto '{name}' removido."))?;
    Ok(Redirect::back())
}

pub async fn categories_index() -> laravel::Result<Page> {
    let categories = Category::query()
        .order_by(Category::sort_order.asc())
        .order_by(Category::id.asc())
        .get()
        .await?;
    let products = Product::query().filter(Product::is_active.eq(true)).get().await?;
    let mut counts: std::collections::HashMap<String, usize> = std::collections::HashMap::new();
    for p in products {
        *counts.entry(p.category.to_ascii_lowercase()).or_insert(0) += 1;
    }

    let rows: Vec<serde_json::Value> = categories
        .into_iter()
        .map(|cat| {
            let count = counts.get(&cat.name.to_ascii_lowercase()).copied().unwrap_or(0);
            let mut val = serde_json::to_value(&cat).unwrap_or_default();
            if let Some(obj) = val.as_object_mut() {
                obj.insert("active_products_count".to_string(), serde_json::json!(count));
            }
            val
        })
        .collect();

    Ok(inertia::render("Admin/Categories", props! { categories => rows }))
}

pub async fn categories_store(Valid(input): Valid<AdminCategoryInput>) -> laravel::Result<Redirect> {
    let name = input.name.trim().to_string();
    let slug = resolve_slug(input.slug.as_deref(), &name);

    if Category::query()
        .filter(Category::slug.eq(&slug) | Category::name.eq(&name))
        .exists()
        .await?
    {
        invalid!(name => "Já existe uma categoria com este nome ou slug.");
    }

    let icon = trim_non_empty(input.icon.as_deref()).unwrap_or_else(|| "📦".to_string());
    let badge_label = trim_non_empty(input.badge_label.as_deref());
    let description = trim_non_empty(input.description.as_deref());

    let category = create!(Category {
        name: &name,
        slug,
        icon,
        color_token: &input.color_token,
        badge_label,
        description,
        is_electronic: input.is_electronic,
        is_active: input.is_active,
        sort_order: input.sort_order,
    })
    .await?;

    inertia::flash("toast", format!("Categoria '{}' criada!", category.name))?;
    Ok(Redirect::back())
}

pub async fn categories_update(
    mut category: Category,
    Valid(input): Valid<AdminCategoryInput>,
) -> laravel::Result<Redirect> {
    let name = input.name.trim().to_string();
    let next_slug = resolve_slug(input.slug.as_deref(), &name);

    if Category::query()
        .filter((Category::slug.eq(&next_slug) | Category::name.eq(&name)) & Category::id.ne(category.id))
        .exists()
        .await?
    {
        invalid!(name => "Outra categoria já utiliza este nome ou slug.");
    }

    let icon = trim_non_empty(input.icon.as_deref()).unwrap_or_else(|| "📦".to_string());
    let badge_label = trim_non_empty(input.badge_label.as_deref());
    let description = trim_non_empty(input.description.as_deref());

    update!(category {
        name: &name,
        slug: next_slug,
        icon,
        color_token: &input.color_token,
        badge_label,
        description,
        is_electronic: input.is_electronic,
        is_active: input.is_active,
        sort_order: input.sort_order,
    })
    .await?;

    db::table("products")
        .filter(col("category_id").eq(category.id))
        .update(values! { category: &category.name })
        .await?;

    inertia::flash("toast", format!("Categoria '{}' atualizada!", category.name))?;
    Ok(Redirect::back())
}

pub async fn categories_destroy(mut category: Category) -> laravel::Result<Redirect> {
    if Product::query()
        .filter(Product::category_id.eq(category.id) | Product::category.eq(&category.name))
        .exists()
        .await?
    {
        update!(category { is_active: false }).await?;
        inertia::flash(
            "toast",
            format!("Categoria '{}' possui produtos e foi apenas desativada.", category.name),
        )?;
        return Ok(Redirect::back());
    }

    let name = category.name.clone();
    category.delete().await?;
    inertia::flash("toast", format!("Categoria '{name}' removida."))?;
    Ok(Redirect::back())
}

pub async fn badges_index() -> laravel::Result<Page> {
    let badges = Badge::query().order_by(Badge::id.desc()).get().await?;
    let products = Product::query().filter(Product::badge_id.is_not_null()).get().await?;
    let mut counts: std::collections::HashMap<u64, usize> = std::collections::HashMap::new();
    for p in products {
        if let Some(bid) = p.badge_id {
            *counts.entry(bid).or_insert(0) += 1;
        }
    }

    let rows: Vec<serde_json::Value> = badges
        .into_iter()
        .map(|badge| {
            let count = counts.get(&badge.id).copied().unwrap_or(0);
            let mut val = serde_json::to_value(&badge).unwrap_or_default();
            if let Some(obj) = val.as_object_mut() {
                obj.insert("products_count".to_string(), serde_json::json!(count));
            }
            val
        })
        .collect();

    Ok(inertia::render("Admin/Badges", props! { badges => rows }))
}

pub async fn badges_store(Valid(input): Valid<AdminBadgeInput>) -> laravel::Result<Redirect> {
    let name = input.name.trim().to_string();
    let slug = resolve_slug(input.slug.as_deref(), &name);

    if Badge::query()
        .filter(Badge::slug.eq(&slug) | Badge::name.eq(&name))
        .exists()
        .await?
    {
        invalid!(name => "Já existe uma badge com este nome ou slug.");
    }

    let icon = trim_non_empty(input.icon.as_deref());

    let badge = create!(Badge {
        name: &name,
        slug,
        color_token: &input.color_token,
        icon,
        is_active: input.is_active,
    })
    .await?;

    inertia::flash("toast", format!("Badge '{}' criada!", badge.name))?;
    Ok(Redirect::back())
}

pub async fn badges_update(mut badge: Badge, Valid(input): Valid<AdminBadgeInput>) -> laravel::Result<Redirect> {
    let name = input.name.trim().to_string();
    let next_slug = resolve_slug(input.slug.as_deref(), &name);

    if Badge::query()
        .filter((Badge::slug.eq(&next_slug) | Badge::name.eq(&name)) & Badge::id.ne(badge.id))
        .exists()
        .await?
    {
        invalid!(name => "Outra badge já utiliza este nome ou slug.");
    }

    let icon = trim_non_empty(input.icon.as_deref());

    update!(badge {
        name: &name,
        slug: next_slug,
        color_token: &input.color_token,
        icon,
        is_active: input.is_active,
    })
    .await?;

    db::table("products")
        .filter(col("badge_id").eq(badge.id))
        .update(values! { badge: &badge.name })
        .await?;

    inertia::flash("toast", format!("Badge '{}' atualizada!", badge.name))?;
    Ok(Redirect::back())
}

pub async fn badges_destroy(badge: Badge) -> laravel::Result<Redirect> {
    let name = badge.name.clone();
    db::table("products")
        .filter(col("badge_id").eq(badge.id))
        .update(values! { badge_id: None::<u64>, badge: None::<String> })
        .await?;

    badge.delete().await?;
    inertia::flash("toast", format!("Badge '{name}' removida."))?;
    Ok(Redirect::back())
}

pub async fn orders_index(Query(filters): Query<OrdersFilterQuery>) -> laravel::Result<Page> {
    let status_filter = filters
        .status
        .as_deref()
        .map(str::trim)
        .filter(|s| matches!(*s, "pending" | "confirmed" | "shipped"))
        .unwrap_or("")
        .to_string();

    let mut query = Order::query().with(Order::items).order_by(Order::id.desc());
    if !status_filter.is_empty() {
        let parsed = parse_order_status(&status_filter)?;
        query = query.filter(Order::status.eq(parsed));
    }

    let orders = query.get().await?;

    Ok(inertia::render(
        "Admin/Orders",
        props! {
            orders,
            statusFilter => status_filter,
        },
    ))
}

pub async fn orders_update(mut order: Order, Valid(input): Valid<AdminOrderUpdateInput>) -> laravel::Result<Redirect> {
    let status = parse_order_status(&input.status)?;
    let tracking_code = trim_non_empty(input.tracking_code.as_deref());

    update!(order { status, tracking_code }).await?;

    inertia::flash("toast", format!("Pedido {} atualizado!", order.order_number))?;
    Ok(Redirect::back())
}

pub async fn coupons_index() -> laravel::Result<Page> {
    let coupons = Coupon::query().order_by(Coupon::id.desc()).get().await?;
    Ok(inertia::render("Admin/Coupons", props! { coupons }))
}

pub async fn coupons_store(Valid(input): Valid<AdminCouponInput>) -> laravel::Result<Redirect> {
    if Coupon::query().filter(Coupon::code.eq(&input.code)).exists().await? {
        invalid!(code => "Já existe um cupom com este código.");
    }

    let discount_type = parse_discount_type(&input.discount_type)?;
    if discount_type == DiscountType::Percentage && input.discount_value > Decimal::from(100) {
        invalid!(discount_value => "Desconto percentual não pode passar de 100%.");
    }
    let expires_at = parse_expires_at(input.expires_at.as_deref())?;

    let coupon = create!(Coupon {
        code: &input.code,
        title: input.title.trim(),
        description: input.description.trim(),
        discount_type,
        discount_value: input.discount_value.round(2),
        min_subtotal: input.min_subtotal.map(|d| d.round(2)),
        max_uses: input.max_uses,
        used_count: 0,
        show_banner: input.show_banner,
        is_active: input.is_active,
        expires_at,
    })
    .await?;

    inertia::flash("toast", format!("Cupom {} criado!", coupon.code))?;
    Ok(Redirect::back())
}

pub async fn coupons_update(coupon: Coupon, Valid(input): Valid<AdminCouponInput>) -> laravel::Result<Redirect> {
    if Coupon::query()
        .filter(Coupon::code.eq(&input.code) & Coupon::id.ne(coupon.id))
        .exists()
        .await?
    {
        invalid!(code => "Outro cupom já usa este código.");
    }

    let discount_type = parse_discount_type(&input.discount_type)?;
    if discount_type == DiscountType::Percentage && input.discount_value > Decimal::from(100) {
        invalid!(discount_value => "Desconto percentual não pode passar de 100%.");
    }
    let expires_at = parse_expires_at(input.expires_at.as_deref())?;

    let mut coupon = coupon;
    update!(coupon {
        code: &input.code,
        title: input.title.trim(),
        description: input.description.trim(),
        discount_type,
        discount_value: input.discount_value.round(2),
        min_subtotal: input.min_subtotal.map(|d| d.round(2)),
        max_uses: input.max_uses,
        show_banner: input.show_banner,
        is_active: input.is_active,
        expires_at,
    })
    .await?;

    inertia::flash("toast", format!("Cupom {} atualizado!", coupon.code))?;
    Ok(Redirect::back())
}

pub async fn coupons_destroy(coupon: Coupon) -> laravel::Result<Redirect> {
    let code = coupon.code.clone();
    coupon.delete().await?;
    inertia::flash("toast", format!("Cupom {code} removido."))?;
    Ok(Redirect::back())
}

pub async fn appearance_edit() -> laravel::Result<Page> {
    let settings = StoreSetting::current().await?;
    let coupons = Coupon::query()
        .filter(Coupon::is_active.eq(true))
        .order_by(Coupon::id.asc())
        .get()
        .await?;
    Ok(inertia::render("Admin/Appearance", props! { settings, coupons }))
}

pub async fn appearance_update(Valid(input): Valid<UpdateAppearanceInput>) -> laravel::Result<Redirect> {
    let mut settings = StoreSetting::current().await?;
    let banner_coupon = input
        .promo_banner_coupon_code
        .map(|c| c.trim().to_ascii_uppercase())
        .filter(|c| !c.is_empty());

    update!(settings {
        theme_preset: &input.theme_preset,
        hero_badge: input.hero_badge.trim(),
        hero_title: input.hero_title.trim(),
        hero_subtitle: input.hero_subtitle.trim(),
        promo_banner_enabled: input.promo_banner_enabled,
        promo_banner_text: input.promo_banner_text.trim(),
        promo_banner_coupon_code: banner_coupon,
        free_shipping_threshold: input.free_shipping_threshold.round(2),
        snow_enabled: input.snow_enabled,
    })
    .await?;

    inertia::flash("toast", "Aparência e banners da vitrine atualizados!")?;
    Ok(Redirect::back())
}

async fn resolve_product_category_and_badge(
    category_id: Option<u64>,
    category_raw: Option<&str>,
    badge_id: Option<u64>,
    badge_raw: Option<&str>,
) -> laravel::Result<(Option<u64>, String, Option<u64>, Option<String>)> {
    let (resolved_cat_id, resolved_cat_name) = if let Some(cid) = category_id {
        let cat = Category::find_or_fail(cid).await?;
        (Some(cat.id), cat.name)
    } else if let Some(raw_name) = trim_non_empty(category_raw) {
        let found = Category::query()
            .filter(Category::name.eq(&raw_name) | Category::slug.eq(raw_name.slug()))
            .first()
            .await?;
        match found {
            Some(cat) => (Some(cat.id), cat.name),
            None => (None, raw_name),
        }
    } else {
        invalid!(category => "Selecione ou informe uma categoria válida.");
    };

    let (resolved_badge_id, resolved_badge_name) = if let Some(bid) = badge_id {
        let b = Badge::find_or_fail(bid).await?;
        (Some(b.id), Some(b.name))
    } else if let Some(raw_badge) = trim_non_empty(badge_raw) {
        let found = Badge::query()
            .filter(Badge::name.eq(&raw_badge) | Badge::slug.eq(raw_badge.slug()))
            .first()
            .await?;
        match found {
            Some(b) => (Some(b.id), Some(b.name)),
            None => (None, Some(raw_badge)),
        }
    } else {
        (None, None)
    };

    Ok((
        resolved_cat_id,
        resolved_cat_name,
        resolved_badge_id,
        resolved_badge_name,
    ))
}

fn resolve_slug(explicit: Option<&str>, fallback_name: &str) -> String {
    explicit
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(|s| s.slug())
        .unwrap_or_else(|| fallback_name.slug())
}

fn trim_non_empty(raw: Option<&str>) -> Option<String> {
    raw.map(str::trim).filter(|s| !s.is_empty()).map(str::to_string)
}

fn parse_discount_type(raw: &str) -> laravel::Result<DiscountType> {
    match raw {
        "percentage" => Ok(DiscountType::Percentage),
        "fixed" => Ok(DiscountType::Fixed),
        "free_shipping" => Ok(DiscountType::FreeShipping),
        _ => invalid!(discount_type => "Tipo de desconto inválido."),
    }
}

fn parse_order_status(raw: &str) -> laravel::Result<OrderStatus> {
    match raw {
        "pending" => Ok(OrderStatus::Pending),
        "confirmed" => Ok(OrderStatus::Confirmed),
        "shipped" => Ok(OrderStatus::Shipped),
        _ => invalid!(status => "Status do pedido inválido."),
    }
}

fn parse_expires_at(raw: Option<&str>) -> laravel::Result<Option<Timestamp>> {
    let Some(trimmed) = trim_non_empty(raw) else {
        return Ok(None);
    };

    if let Ok(ts) = trimmed.parse::<Timestamp>() {
        return Ok(Some(ts));
    }

    if let Ok(date) = trimmed.parse::<civil::Date>()
        && let Ok(ts) = format!("{date}T23:59:59Z").parse::<Timestamp>()
    {
        return Ok(Some(ts));
    }

    invalid!(expires_at => "Data de expiração inválida. Use AAAA-MM-DD.")
}
