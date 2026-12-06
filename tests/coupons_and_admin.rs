use app::models::{Address, CartItem, Coupon, DiscountType, Order, Product, StoreSetting, User};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_and_non_admins_cannot_access_admin_panel(app: Application) -> laravel::Result<()> {
    let customer = User::factory().create().await?;

    for path in ["/admin", "/admin/products", "/admin/coupons", "/admin/appearance"] {
        app.get(path).await.assert_redirect_to("/login");
        app.get(path).acting_as(&customer).await.assert_forbidden();
    }

    app.post("/admin/products")
        .acting_as(&customer)
        .form([
            ("name", "Produto Invasor"),
            ("category", "Periféricos"),
            ("description", "Tentativa sem permissão"),
            ("price", "99.90"),
            ("weight_grams", "300"),
            ("stock", "10"),
        ])
        .await
        .assert_forbidden();

    app.patch("/admin/appearance")
        .acting_as(&customer)
        .form([
            ("theme_preset", "padrao"),
            ("hero_badge", "Badge"),
            ("hero_title", "Titulo"),
            ("hero_subtitle", "Subtitulo de teste"),
            ("promo_banner_text", "Banner"),
            ("free_shipping_threshold", "199"),
        ])
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_products_and_soft_deactivate_ordered_products(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;
    let buyer = User::factory().create().await?;

    app.get("/admin")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Dashboard");

    app.get("/admin/products")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Products");

    app.post("/admin/products")
        .acting_as(&admin)
        .from("/admin/products")
        .form([
            ("name", "Teclado Natal Edition"),
            ("category", "Periféricos"),
            ("description", "Teclado mecânico compacto edição especial de Natal."),
            ("price", "250.00"),
            ("weight_grams", "900"),
            ("stock", "12"),
            ("badge", "Natal 2026"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/products");

    let created = Product::query()
        .filter(Product::slug.eq("teclado-natal-edition"))
        .first()
        .await?
        .expect("product created");
    assert_eq!(created.price, "250.00".parse::<Decimal>()?);
    assert_eq!(created.stock, 12);
    assert!(created.is_active);

    app.get("/products/teclado-natal-edition")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Product")
        .equals("product.name", "Teclado Natal Edition");

    app.patch(format!("/admin/products/{}", created.id))
        .acting_as(&admin)
        .from("/admin/products")
        .form([
            ("name", "Teclado Natal Pro"),
            ("slug", "teclado-natal-edition"),
            ("category", "Periféricos"),
            ("description", "Teclado mecânico atualizado pelo painel admin."),
            ("price", "279.90"),
            ("weight_grams", "950"),
            ("stock", "8"),
            ("badge", "Edição Pro"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/products");

    let updated = Product::find_or_fail(created.id).await?;
    assert_eq!(updated.name, "Teclado Natal Pro");
    assert_eq!(updated.price, "279.90".parse::<Decimal>()?);
    assert_eq!(updated.stock, 8);

    app.delete(format!("/admin/products/{}", created.id))
        .acting_as(&admin)
        .from("/admin/products")
        .await
        .assert_redirect_to("/admin/products");

    app.assert_model_missing(&updated).await;

    let ordered_product = create!(Product::factory() {
        name: "Mouse Natal",
        slug: "mouse-natal",
        price: "180.00".parse::<Decimal>()?,
        stock: 5,
    })
    .await?;

    let address = create!(Address::factory() {
        user: &buyer,
        is_default: true,
    })
    .await?;

    create!(CartItem {
        user_id: Some(buyer.id),
        guest_token: None::<String>,
        product_id: ordered_product.id,
        quantity: 1,
    })
    .await?;

    app.post("/checkout")
        .acting_as(&buyer)
        .from("/checkout")
        .form([
            ("address_id", address.id.to_string().as_str()),
            ("shipping_method", "pickup"),
            ("payment_method", "pix"),
        ])
        .await
        .assert_redirect();

    app.delete(format!("/admin/products/{}", ordered_product.id))
        .acting_as(&admin)
        .from("/admin/products")
        .await
        .assert_redirect_to("/admin/products");

    let deactivated = Product::find_or_fail(ordered_product.id).await?;
    assert!(!deactivated.is_active);

    Ok(())
}

#[laravel::test]
async fn admin_can_manage_coupons_and_customize_store_appearance(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.get("/admin/coupons")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Coupons");

    app.get("/admin/appearance")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Appearance");

    app.post("/admin/coupons")
        .acting_as(&admin)
        .from("/admin/coupons")
        .form([
            ("code", "natal20"),
            ("title", "Especial Natal 20%"),
            ("description", "20% OFF acima de R$ 100"),
            ("discount_type", "percentage"),
            ("discount_value", "20"),
            ("min_subtotal", "100"),
            ("max_uses", "50"),
            ("show_banner", "true"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/coupons");

    let coupon = Coupon::query()
        .filter(Coupon::code.eq("NATAL20"))
        .first()
        .await?
        .expect("coupon created");
    assert_eq!(coupon.discount_type, DiscountType::Percentage);
    assert_eq!(coupon.discount_value, "20.00".parse::<Decimal>()?);

    app.patch(format!("/admin/coupons/{}", coupon.id))
        .acting_as(&admin)
        .from("/admin/coupons")
        .form([
            ("code", "NATAL20"),
            ("title", "Especial Natal 25%"),
            ("description", "25% OFF em todo o catálogo"),
            ("discount_type", "percentage"),
            ("discount_value", "25"),
            ("min_subtotal", "100"),
            ("max_uses", "80"),
            ("show_banner", "true"),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/coupons");

    let updated_coupon = Coupon::find_or_fail(coupon.id).await?;
    assert_eq!(updated_coupon.discount_value, "25.00".parse::<Decimal>()?);
    assert_eq!(updated_coupon.max_uses, Some(80));

    app.patch("/admin/appearance")
        .acting_as(&admin)
        .from("/admin/appearance")
        .form([
            ("theme_preset", "black_friday"),
            ("hero_badge", "Semana Black Tech"),
            ("hero_title", "Ofertas Relâmpago LojaRust"),
            (
                "hero_subtitle",
                "Descontos configurados direto pelo painel administrativo.",
            ),
            ("promo_banner_enabled", "true"),
            ("promo_banner_text", "Use NATAL20 e ganhe 25% OFF!"),
            ("promo_banner_coupon_code", "natal20"),
            ("free_shipping_threshold", "150"),
            ("snow_enabled", "false"),
        ])
        .await
        .assert_redirect_to("/admin/appearance");

    let settings = StoreSetting::current().await?;
    assert_eq!(settings.theme_preset, "black_friday");
    assert!(!settings.snow_enabled);
    assert_eq!(settings.promo_banner_coupon_code.as_deref(), Some("NATAL20"));

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .equals("storeSettings.theme_preset", "black_friday")
        .equals("storeSettings.snow_enabled", false)
        .equals("storeSettings.promo_banner_coupon_code", "NATAL20")
        .equals("storeSettings.free_shipping_threshold", "150.00")
        .satisfies("bannerCoupons", |coupons: Vec<serde_json::Value>| {
            coupons
                .iter()
                .any(|c| c.get("code").and_then(|v| v.as_str()) == Some("NATAL20"))
        });

    app.delete(format!("/admin/coupons/{}", coupon.id))
        .acting_as(&admin)
        .from("/admin/coupons")
        .await
        .assert_redirect_to("/admin/coupons");

    app.assert_model_missing(&updated_coupon).await;

    Ok(())
}

#[laravel::test]
async fn customer_can_apply_coupon_and_checkout_updates_usage_and_clears_session(
    app: Application,
) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let address = create!(Address::factory() {
        user: &user,
        cep: "01310-100",
        is_default: true,
    })
    .await?;

    let product = create!(Product::factory() {
        name: "SSD NVMe Natal",
        slug: "ssd-nvme-natal",
        price: "100.00".parse::<Decimal>()?,
        weight_grams: 500,
        stock: 10,
    })
    .await?;

    let coupon = create!(Coupon::factory() {
        code: "MIN150",
        title: "20% acima de R$ 150",
        discount_type: DiscountType::Percentage,
        discount_value: Decimal::from(20),
        min_subtotal: Some("150.00".parse::<Decimal>()?),
        max_uses: Some(2),
        is_active: true,
    })
    .await?;

    create!(Coupon::factory() {
        code: "INATIVO",
        discount_type: DiscountType::Fixed,
        discount_value: Decimal::from(30),
        is_active: false,
    })
    .await?;

    let mut item = create!(CartItem {
        user_id: Some(user.id),
        guest_token: None::<String>,
        product_id: product.id,
        quantity: 1,
    })
    .await?;

    app.post("/cart/coupon")
        .acting_as(&user)
        .from("/cart")
        .form([("code", "NAOEXISTE")])
        .await
        .assert_invalid(&["code"]);

    app.post("/cart/coupon")
        .acting_as(&user)
        .from("/cart")
        .form([("code", "MIN150")])
        .await
        .assert_invalid(&["code"]);

    app.post("/cart/coupon")
        .acting_as(&user)
        .from("/cart")
        .form([("code", "INATIVO")])
        .await
        .assert_invalid(&["code"]);

    laravel::model::update!(item { quantity: 2 }).await?;

    let applied = app
        .post("/cart/coupon")
        .acting_as(&user)
        .from("/cart")
        .form([("code", "min150")])
        .await;
    applied
        .assert_redirect_to("/cart")
        .assert_session_has("applied_coupon_code", "MIN150");

    app.get("/cart")
        .acting_as(&user)
        .with_cookies_from(&applied)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Cart")
        .equals("appliedCoupon.code", "MIN150")
        .equals("appliedCoupon.discount_amount", "40.00");

    app.get("/checkout")
        .acting_as(&user)
        .with_session(json!({ "applied_coupon_code": "MIN150" }))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Checkout")
        .equals("appliedCoupon.code", "MIN150")
        .equals("previewTotals.subtotal", "200.00")
        .equals("previewTotals.couponDiscount", "40.00")
        .equals("previewTotals.discount", "8.00");

    let checkout_resp = app
        .post("/checkout")
        .acting_as(&user)
        .with_session(json!({ "applied_coupon_code": "MIN150" }))
        .from("/checkout")
        .form([
            ("address_id", address.id.to_string().as_str()),
            ("shipping_method", "pickup"),
            ("payment_method", "pix"),
        ])
        .await;
    checkout_resp
        .assert_redirect()
        .assert_session_missing("applied_coupon_code");

    let order = Order::query()
        .filter(Order::user_id.eq(user.id))
        .first()
        .await?
        .expect("order created");

    assert_eq!(order.coupon_code.as_deref(), Some("MIN150"));
    assert_eq!(order.coupon_discount, "40.00".parse::<Decimal>()?);
    assert_eq!(order.discount, "8.00".parse::<Decimal>()?);
    assert_eq!(order.total, "152.00".parse::<Decimal>()?);

    let used_coupon = Coupon::find_or_fail(coupon.id).await?;
    assert_eq!(used_coupon.used_count, 1);

    Ok(())
}

#[laravel::test]
async fn free_shipping_coupon_zeros_shipping_and_can_be_removed(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let product = create!(Product::factory() {
        name: "Webcam Compacta",
        slug: "webcam-compacta",
        price: "100.00".parse::<Decimal>()?,
        weight_grams: 500,
        stock: 5,
    })
    .await?;

    create!(Coupon::factory() {
        code: "FRETEZERO",
        title: "Frete Grátis VIP",
        discount_type: DiscountType::FreeShipping,
        discount_value: Decimal::from(0),
        is_active: true,
    })
    .await?;

    create!(CartItem {
        user_id: Some(user.id),
        guest_token: None::<String>,
        product_id: product.id,
        quantity: 1,
    })
    .await?;

    app.get("/cart")
        .acting_as(&user)
        .with_session(json!({
            "applied_coupon_code": "FRETEZERO",
            "shipping_cep": "01310-100",
        }))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Cart")
        .equals("appliedCoupon.free_shipping", true)
        .satisfies("shippingQuotes", |quotes: Vec<serde_json::Value>| {
            let pac_free = quotes.iter().any(|q| {
                q.get("method").and_then(|v| v.as_str()) == Some("pac")
                    && q.get("free_applied").and_then(|v| v.as_bool()) == Some(true)
                    && q.get("cost").and_then(|v| v.as_str()) == Some("0")
            });
            let sedex_free = quotes.iter().any(|q| {
                q.get("method").and_then(|v| v.as_str()) == Some("sedex")
                    && q.get("free_applied").and_then(|v| v.as_bool()) == Some(true)
                    && q.get("cost").and_then(|v| v.as_str()) == Some("0")
            });
            pac_free && sedex_free
        });

    app.delete("/cart/coupon")
        .acting_as(&user)
        .with_session(json!({ "applied_coupon_code": "FRETEZERO" }))
        .from("/cart")
        .await
        .assert_redirect_to("/cart")
        .assert_session_missing("applied_coupon_code");

    Ok(())
}
