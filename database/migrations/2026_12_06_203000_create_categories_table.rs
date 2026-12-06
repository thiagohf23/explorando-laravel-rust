use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("categories", |table| {
            table.id();
            table.string("name").unique();
            table.string("slug").unique();
            table.string("icon").length(20).default("📦");
            table.string("color_token").length(24).default("zinc");
            table.string("badge_label").length(60).nullable();
            table.string("description").nullable();
            table.boolean("is_electronic").default(true);
            table.boolean("is_active").default(true);
            table.integer("sort_order").default(0);
            table.timestamps();
        })
        .await
}
