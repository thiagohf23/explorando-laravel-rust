use app::models::{Address, CartItem, Order, Product, User};
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_cannot_access_addresses_checkout_or_orders(app: Application) {
    app.get("/addresses").await.assert_redirect_to("/login");
    app.get("/checkout").await.assert_redirect_to("/login");
    app.get("/orders").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn users_can_manage_addresses_and_cannot_modify_others(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;

    app.post("/addresses")
        .acting_as(&owner)
        .from("/addresses")
        .form([
            ("label", "Escritório"),
            ("recipient_name", "Ana Silva"),
            ("cep", "30130110"),
            ("street", "Av. Afonso Pena"),
            ("number", "400"),
            ("neighborhood", "Centro"),
            ("city", "Belo Horizonte"),
            ("state", "mg"),
            ("is_default", "true"),
        ])
        .await
        .assert_redirect_to("/addresses");

    let address = Address::query()
        .filter(Address::user_id.eq(owner.id))
        .first()
        .await?
        .expect("address saved");

    assert_eq!(address.cep, "30130-110");
    assert_eq!(address.state, "MG");
    assert!(address.is_default);

    app.delete(format!("/addresses/{}", address.id))
        .acting_as(&intruder)
        .await
        .assert_not_found();

    app.delete(format!("/addresses/{}", address.id))
        .acting_as(&owner)
        .from("/addresses")
        .await
        .assert_redirect_to("/addresses");

    app.assert_model_missing(&address).await;

    Ok(())
}

#[laravel::test]
async fn checkout_verifies_stock_applies_pix_discount_and_creates_order(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let other_user = User::factory().create().await?;

    let address = create!(Address::factory() {
        user: &user,
        cep: "01310-100",
        is_default: true,
    })
    .await?;

    let product = create!(Product::factory() {
        name: "Monitor Ultrawide",
        slug: "monitor-ultrawide",
        price: "200.00".parse::<Decimal>()?,
        weight_grams: 1200,
        stock: 5,
    })
    .await?;

    create!(CartItem {
        user_id: Some(user.id),
        guest_token: None::<String>,
        product_id: product.id,
        quantity: 2,
    })
    .await?;

    app.get("/checkout")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Checkout")
        .equals("summary.can_checkout", true)
        .equals("previewTotals.subtotal", "400.00")
        .equals("previewTotals.discount", "20.00")
        .equals("previewTotals.shippingCost", "0")
        .equals("previewTotals.total", "380.00");

    app.post("/checkout")
        .acting_as(&user)
        .from("/checkout")
        .form([
            ("address_id", address.id.to_string().as_str()),
            ("shipping_method", "pac"),
            ("payment_method", "pix"),
        ])
        .await
        .assert_redirect();

    let order = Order::query()
        .filter(Order::user_id.eq(user.id))
        .with(Order::items)
        .first()
        .await?
        .expect("order created");

    assert_eq!(order.subtotal, "400.00".parse::<Decimal>()?);
    assert_eq!(order.discount, "20.00".parse::<Decimal>()?);
    assert_eq!(order.shipping_cost, Decimal::from(0));
    assert_eq!(order.total, "380.00".parse::<Decimal>()?);
    assert_eq!(order.items.len(), 1);
    assert!(order.verified_at.is_some());

    let updated_product = Product::find_or_fail(product.id).await?;
    assert_eq!(updated_product.stock, 3);

    app.assert_database_missing("cart_items", json!({ "user_id": user.id }))
        .await;

    app.get(format!("/orders/{}", order.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/OrderShow")
        .equals("order.order_number", &order.order_number);

    app.get(format!("/orders/{}", order.id))
        .acting_as(&other_user)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn checkout_blocks_when_requested_quantity_exceeds_stock(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let address = create!(Address::factory() {
        user: &user,
        is_default: true,
    })
    .await?;

    let product = create!(Product::factory() {
        name: "Mouse Raro",
        slug: "mouse-raro",
        stock: 1,
    })
    .await?;

    create!(CartItem {
        user_id: Some(user.id),
        guest_token: None::<String>,
        product_id: product.id,
        quantity: 3,
    })
    .await?;

    app.get("/checkout")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Checkout")
        .equals("summary.can_checkout", false);

    app.post("/checkout")
        .acting_as(&user)
        .from("/checkout")
        .form([
            ("address_id", address.id.to_string().as_str()),
            ("shipping_method", "pac"),
            ("payment_method", "pix"),
        ])
        .await
        .assert_invalid(&["cart"]);

    let unchanged = Product::find_or_fail(product.id).await?;
    assert_eq!(unchanged.stock, 1);

    app.assert_database_missing("orders", json!({ "user_id": user.id }))
        .await;

    Ok(())
}
