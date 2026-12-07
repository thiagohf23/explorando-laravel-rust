use app::models::{Badge, Category, Coupon, Order, OrderItem, OrderStatus, PaymentMethod, Product, SearchTerm, User};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_and_customers_cannot_access_new_admin_modules(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;

    for path in ["/admin/categories", "/admin/badges", "/admin/orders"] {
        app.get(path).await.assert_redirect_to("/login");
        app.get(path).acting_as(&customer).await.assert_forbidden();
    }

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_categories_with_electronic_flag_and_sync_products(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.get("/admin/categories")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Categories");

    app.post("/admin/categories")
        .acting_as(&admin)
        .from("/admin/categories")
        .form([
            ("name", "Cadeiras"),
            ("icon", "🪑"),
            ("color_token", "emerald"),
            ("badge_label", "Ergonomia"),
            ("description", "Cadeiras de escritório e setup"),
            ("is_electronic", "false"),
            ("is_active", "true"),
            ("sort_order", "3"),
        ])
        .await
        .assert_redirect_to("/admin/categories");

    let category = Category::query()
        .filter(Category::slug.eq("cadeiras"))
        .first()
        .await?
        .expect("category created");
    assert!(!category.is_electronic);
    assert_eq!(category.badge_label.as_deref(), Some("Ergonomia"));

    app.post("/admin/products")
        .acting_as(&admin)
        .from("/admin/products")
        .form([
            ("name", "Cadeira Mesh Flex"),
            ("category_id", category.id.to_string().as_str()),
            ("description", "Cadeira ergonômica com ajuste lombar."),
            ("price", "899.90"),
            ("weight_grams", "12000"),
            ("stock", "6"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/products");

    let product = Product::query()
        .filter(Product::slug.eq("cadeira-mesh-flex"))
        .first()
        .await?
        .expect("product linked");
    assert_eq!(product.category_id, Some(category.id));
    assert_eq!(product.category, "Cadeiras");

    app.patch(format!("/admin/categories/{}", category.id))
        .acting_as(&admin)
        .from("/admin/categories")
        .form([
            ("name", "Cadeiras Pro"),
            ("icon", "🪑"),
            ("color_token", "emerald"),
            ("badge_label", "Ergonomia Premium"),
            ("is_electronic", "false"),
            ("is_active", "true"),
            ("sort_order", "1"),
        ])
        .await
        .assert_redirect_to("/admin/categories");

    let synced_product = Product::find_or_fail(product.id).await?;
    assert_eq!(synced_product.category, "Cadeiras Pro");

    app.delete(format!("/admin/categories/{}", category.id))
        .acting_as(&admin)
        .from("/admin/categories")
        .await
        .assert_redirect_to("/admin/categories");

    let deactivated = Category::find_or_fail(category.id).await?;
    assert!(!deactivated.is_active);

    let unused = Category::factory().create().await?;
    app.delete(format!("/admin/categories/{}", unused.id))
        .acting_as(&admin)
        .from("/admin/categories")
        .await
        .assert_redirect_to("/admin/categories");
    app.assert_model_missing(&unused).await;

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_badges_orders_dispatch_and_coupon_expiry(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let customer = User::factory().create().await?;

    app.get("/admin/badges")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Badges");

    app.post("/admin/badges")
        .acting_as(&admin)
        .from("/admin/badges")
        .form([
            ("name", "Edição Natal"),
            ("icon", "🎄"),
            ("color_token", "rose"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/badges");

    let badge = Badge::query()
        .filter(Badge::slug.eq("edicao-natal"))
        .first()
        .await?
        .expect("badge created");

    let product = create!(Product::factory() {
        name: "Teclado Natal Badge",
        slug: "teclado-natal-badge",
        badge_id: Some(badge.id),
        badge: Some(badge.name.clone()),
    })
    .await?;

    app.patch(format!("/admin/badges/{}", badge.id))
        .acting_as(&admin)
        .from("/admin/badges")
        .form([
            ("name", "Edição Festiva"),
            ("icon", "✨"),
            ("color_token", "amber"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/badges");

    let updated_product = Product::find_or_fail(product.id).await?;
    assert_eq!(updated_product.badge.as_deref(), Some("Edição Festiva"));

    app.delete(format!("/admin/badges/{}", badge.id))
        .acting_as(&admin)
        .from("/admin/badges")
        .await
        .assert_redirect_to("/admin/badges");

    app.assert_model_missing(&badge).await;
    let unlinked = Product::find_or_fail(product.id).await?;
    assert!(unlinked.badge.is_none());
    assert!(unlinked.badge_id.is_none());

    let order = create!(Order::factory() {
        user: &customer,
        status: OrderStatus::Confirmed,
        payment_method: PaymentMethod::Pix,
    })
    .await?;

    app.get("/admin/orders")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Orders");

    app.patch(format!("/admin/orders/{}", order.id))
        .acting_as(&admin)
        .from("/admin/orders")
        .form([("status", "shipped"), ("tracking_code", "lr999br")])
        .await
        .assert_redirect_to("/admin/orders");

    let shipped = Order::find_or_fail(order.id).await?;
    assert_eq!(shipped.status, OrderStatus::Shipped);
    assert_eq!(shipped.tracking_code.as_deref(), Some("LR999BR"));

    app.post("/admin/coupons")
        .acting_as(&admin)
        .from("/admin/coupons")
        .form([
            ("code", "VALIDADE28"),
            ("title", "Cupom com data"),
            ("description", "Expira no fim de 2028"),
            ("discount_type", "percentage"),
            ("discount_value", "10"),
            ("expires_at", "2028-12-31"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/coupons");

    let coupon = Coupon::query()
        .filter(Coupon::code.eq("VALIDADE28"))
        .first()
        .await?
        .expect("coupon with expires_at created");
    assert!(coupon.expires_at.is_some());

    Ok(())
}

#[laravel::test]
async fn catalog_filters_electronic_tracks_searches_best_sellers_and_related(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;

    let electronics = create!(Category::factory() {
        name: "Teclados",
        slug: "teclados",
        icon: "⌨️",
        color_token: "rose",
        badge_label: Some("Hot-Swap".to_string()),
        is_electronic: true,
    })
    .await?;

    let non_electronics = create!(Category::factory() {
        name: "Mesas",
        slug: "mesas",
        icon: "🪑",
        color_token: "emerald",
        badge_label: Some("Sem Eletrônica".to_string()),
        is_electronic: false,
    })
    .await?;

    let pro_badge = create!(Badge::factory() {
        name: "Pro Edition",
        slug: "pro-edition",
        is_active: true,
    })
    .await?;

    let keyboard = create!(Product::factory() {
        category_id: Some(electronics.id),
        badge_id: Some(pro_badge.id),
        badge: Some("Pro Edition".to_string()),
        name: "Teclado Alpha",
        slug: "teclado-alpha",
        category: "Teclados",
        price: "500.00".parse::<Decimal>()?,
    })
    .await?;

    let _mouse = create!(Product::factory() {
        badge: Some("Pro Edition".to_string()),
        name: "Mouse Beta",
        slug: "mouse-beta",
        category: "Mouses",
        price: "200.00".parse::<Decimal>()?,
    })
    .await?;

    let deskmat = create!(Product::factory() {
        category_id: Some(non_electronics.id),
        name: "Deskmat Madeira",
        slug: "deskmat-madeira",
        category: "Mesas",
        price: "100.00".parse::<Decimal>()?,
    })
    .await?;

    let order = create!(Order::factory() {
        user: &customer,
        status: OrderStatus::Confirmed,
    })
    .await?;

    create!(OrderItem {
        order_id: order.id,
        product_id: keyboard.id,
        product_name: &keyboard.name,
        unit_price: keyboard.price.clone(),
        weight_grams: keyboard.weight_grams,
        quantity: 4,
        line_total: "2000.00".parse::<Decimal>()?,
    })
    .await?;

    app.get("/?electronic=non_electronic")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .has_count("products", 1)
        .equals("products.0.slug", &deskmat.slug)
        .equals("products.0.is_electronic", false)
        .equals("products.0.category_badge", "Sem Eletrônica");

    app.get("/?electronic=electronic")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .has_count("products", 2);

    app.get("/?sort=best_sellers")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .equals("products.0.slug", &keyboard.slug)
        .equals("products.0.is_best_seller", true)
        .equals("products.0.units_sold", 4)
        .equals("bestSellers.0.slug", &keyboard.slug);

    app.get("/?q=teclado").await.assert_ok();
    app.get("/?q=Teclado")
        .await
        .assert_ok()
        .assert_inertia()
        .equals("topSearchTerms.0.term", "teclado")
        .equals("topSearchTerms.0.hits_count", 2);

    let term = SearchTerm::query()
        .filter(SearchTerm::term.eq("teclado"))
        .first()
        .await?
        .expect("search term saved");
    assert_eq!(term.hits_count, 2);

    app.get("/?q=inexistente")
        .await
        .assert_ok()
        .assert_inertia()
        .has_count("products", 0)
        .satisfies("suggestions", |s: Vec<serde_json::Value>| !s.is_empty());

    app.get("/?badge=Pro+Edition")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .has_count("products", 2)
        .equals("counts.total", 3)
        .equals("badges.0.name", "Pro Edition")
        .equals("badges.0.products_count", 2);

    // Deskmat is the only item in "Mesas", yet fallback still populates related products.
    app.get(format!("/products/{}", deskmat.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Product")
        .satisfies("related", |r: Vec<serde_json::Value>| !r.is_empty());

    Ok(())
}
