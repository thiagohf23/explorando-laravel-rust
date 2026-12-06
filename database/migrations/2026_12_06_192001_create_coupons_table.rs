use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("coupons", |table| {
            table.id();
            table.string("code").length(40).unique();
            table.string("title");
            table.string("description");
            table.string("discount_type").length(24);
            table.decimal("discount_value", 10, 2);
            table.decimal("min_subtotal", 10, 2).nullable();
            table.integer("max_uses").nullable();
            table.integer("used_count").default(0);
            table.boolean("show_banner").default(true);
            table.boolean("is_active").default(true);
            table.timestamp("expires_at").nullable();
            table.timestamps();
        })
        .await
}
