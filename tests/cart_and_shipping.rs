use app::models::{CartItem, Product, User};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guest_can_add_update_and_quote_shipping_in_cart(app: Application) -> laravel::Result<()> {
    let product = create!(Product::factory() {
        name: "Teclado Mecânico",
        slug: "teclado-mecanico",
        price: "200.00".parse::<Decimal>()?,
        weight_grams: 800,
        stock: 5,
    })
    .await?;

    let added = app
        .post("/cart/items")
        .from("/")
        .form([("product_id", product.id.to_string().as_str()), ("quantity", "1")])
        .await;
    added.assert_redirect_to("/");

    app.get("/cart")
        .with_cookies_from(&added)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Cart")
        .equals("summary.total_units", 1)
        .equals("summary.subtotal", "200.00");

    let item = CartItem::query().first().await?.expect("cart item exists");

    app.patch(format!("/cart/items/{}", item.id))
        .with_cookies_from(&added)
        .from("/cart")
        .form([("quantity", "10")])
        .await
        .assert_invalid(&["quantity"]);

    let updated = app
        .patch(format!("/cart/items/{}", item.id))
        .with_cookies_from(&added)
        .from("/cart")
        .form([("quantity", "2")])
        .await;
    updated.assert_redirect_to("/cart");

    app.post("/cart/shipping")
        .with_cookies_from(&updated)
        .from("/cart")
        .form([("cep", "123")])
        .await
        .assert_invalid(&["cep"]);

    let quoted = app
        .post("/cart/shipping")
        .with_cookies_from(&updated)
        .from("/cart")
        .form([("cep", "01310100")])
        .await;
    quoted.assert_redirect_to("/cart");

    app.get("/cart")
        .with_cookies_from(&quoted)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Cart")
        .equals("cep", "01310-100")
        .equals("summary.subtotal", "400.00")
        .satisfies("shippingQuotes", |quotes: Vec<serde_json::Value>| {
            quotes.iter().any(|q| {
                q.get("method").and_then(|v| v.as_str()) == Some("pac")
                    && q.get("free_applied").and_then(|v| v.as_bool()) == Some(true)
            })
        });

    Ok(())
}

#[laravel::test]
async fn guest_cart_merges_into_user_cart_on_login(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        email: "comprador@lojarust.com.br",
        password: "password",
    })
    .await?;

    let product = create!(Product::factory() {
        name: "SSD NVMe 1TB",
        slug: "ssd-nvme-1tb",
        stock: 10,
    })
    .await?;

    let added = app
        .post("/cart/items")
        .from("/")
        .form([("product_id", product.id.to_string().as_str()), ("quantity", "2")])
        .await;
    added.assert_redirect();

    app.post("/login")
        .with_cookies_from(&added)
        .form([("email", "comprador@lojarust.com.br"), ("password", "password")])
        .await
        .assert_redirect()
        .assert_authenticated_as(&user);

    app.assert_database_has(
        "cart_items",
        json!({
            "user_id": user.id,
            "product_id": product.id,
            "quantity": 2,
        }),
    )
    .await;

    Ok(())
}
