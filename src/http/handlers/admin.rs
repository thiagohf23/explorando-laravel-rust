use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{Coupon, DiscountType, Order, OrderItem, Product, StoreSetting};

#[laravel::input]
#[validate(authenticated)]
pub struct AdminProductInput {
    #[validate(required, min_length(2), max_length(160))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(max_length(180))]
    pub slug: Option<String>,
    #[validate(required, min_length(2), max_length(80))]
    pub category: String,
    #[validate(required, min_length(5))]
    pub description: String,
    #[validate(required, min_value(0))]
    pub price: Decimal,
    #[validate(required, min_value(1), max_value(100000))]
    pub weight_grams: i32,
    #[validate(required, min_value(0), max_value(100000))]
    pub stock: i32,
    #[validate(max_length(60))]
    pub badge: Option<String>,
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

pub async fn dashboard() -> laravel::Result<Page> {
    let products_count = Product::query().count().await?;
    let active_products_count = Product::query().filter(Product::is_active.eq(true)).count().await?;
    let low_stock_count = Product::query()
        .filter(Product::is_active.eq(true) & Product::stock.le(5))
        .count()
        .await?;
    let coupons_count = Coupon::query().filter(Coupon::is_active.eq(true)).count().await?;
    let orders = Order::query().order_by(Order::id.desc()).limit(5).get().await?;
    let orders_count = Order::query().count().await?;
    let settings = StoreSetting::current().await?;

    Ok(inertia::render(
        "Admin/Dashboard",
        props! {
            stats => serde_json::json!({
                "productsCount": products_count,
                "activeProductsCount": active_products_count,
                "lowStockCount": low_stock_count,
                "couponsCount": coupons_count,
                "ordersCount": orders_count,
            }),
            recentOrders => orders,
            settings,
        },
    ))
}

pub async fn products_index() -> laravel::Result<Page> {
    let products = Product::query().order_by(Product::id.desc()).get().await?;
    Ok(inertia::render("Admin/Products", props! { products }))
}

pub async fn products_store(Valid(input): Valid<AdminProductInput>) -> laravel::Result<Redirect> {
    let slug = input
        .slug
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(|s| s.slug())
        .unwrap_or_else(|| input.name.slug());

    if Product::query().filter(Product::slug.eq(&slug)).exists().await? {
        invalid!(slug => "Já existe um produto com este slug.");
    }

    let badge = input.badge.map(|b| b.trim().to_string()).filter(|b| !b.is_empty());

    let product = create!(Product {
        name: input.name.trim(),
        slug,
        category: input.category.trim(),
        description: input.description.trim(),
        price: input.price.round(2),
        weight_grams: input.weight_grams,
        stock: input.stock,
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

    let next_slug = input
        .slug
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(|s| s.slug())
        .unwrap_or_else(|| input.name.slug());

    if Product::query()
        .filter(Product::slug.eq(&next_slug) & Product::id.ne(product.id))
        .exists()
        .await?
    {
        invalid!(slug => "Outro produto já utiliza este slug.");
    }

    let badge = input.badge.map(|b| b.trim().to_string()).filter(|b| !b.is_empty());

    update!(product {
        name: input.name.trim(),
        slug: next_slug,
        category: input.category.trim(),
        description: input.description.trim(),
        price: input.price.round(2),
        weight_grams: input.weight_grams,
        stock: input.stock,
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
        expires_at: None::<laravel::time::Timestamp>,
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

fn parse_discount_type(raw: &str) -> laravel::Result<DiscountType> {
    match raw {
        "percentage" => Ok(DiscountType::Percentage),
        "fixed" => Ok(DiscountType::Fixed),
        "free_shipping" => Ok(DiscountType::FreeShipping),
        _ => invalid!(discount_type => "Tipo de desconto inválido."),
    }
}
