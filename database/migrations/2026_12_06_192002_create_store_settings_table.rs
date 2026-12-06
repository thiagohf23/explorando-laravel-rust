use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("store_settings", |table| {
            table.id();
            table.string("theme_preset").length(32).default("natal");
            table.string("hero_badge");
            table.string("hero_title");
            table.text("hero_subtitle");
            table.boolean("promo_banner_enabled").default(true);
            table.string("promo_banner_text");
            table.string("promo_banner_coupon_code").length(40).nullable();
            table.decimal("free_shipping_threshold", 10, 2);
            table.boolean("snow_enabled").default(true);
            table.timestamps();
        })
        .await
}
