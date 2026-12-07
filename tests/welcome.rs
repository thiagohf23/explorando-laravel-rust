use app::models::Product;
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_store_catalog_renders_active_products(app: Application) -> laravel::Result<()> {
    let active = create!(Product::factory() {
        name: "Teclado Rust Pro",
        slug: "teclado-rust-pro",
        category: "Teclados",
        price: "349.90".parse::<Decimal>()?,
    })
    .await?;

    let inactive = Product::factory().inactive().create().await?;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .has_count("products", 1)
        .equals("products.0.slug", &active.slug);

    app.get(format!("/products/{}", active.slug))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Product")
        .equals("product.name", "Teclado Rust Pro");

    app.get(format!("/products/{}", inactive.slug)).await.assert_not_found();

    Ok(())
}

#[laravel::test]
async fn catalog_filters_by_search_and_category(app: Application) -> laravel::Result<()> {
    create!(Product::factory() {
        name: "Monitor 4K Studio",
        slug: "monitor-4k-studio",
        category: "Monitores",
    })
    .await?;

    create!(Product::factory() {
        name: "Mouse Gamer",
        slug: "mouse-gamer",
        category: "Mouses",
    })
    .await?;

    app.get("/?q=Monitor&category=Monitores")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .has_count("products", 1)
        .equals("products.0.slug", "monitor-4k-studio");

    Ok(())
}

#[laravel::test]
async fn lifecycle_page_renders_live_telemetry(app: Application) -> laravel::Result<()> {
    create!(Product::factory() {
        name: "Hub USB-C Pro",
        slug: "hub-usbc-pro",
    })
    .await?;

    app.get("/ciclo-de-vida")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Lifecycle")
        .equals("telemetry.activeProducts", 1);

    Ok(())
}
