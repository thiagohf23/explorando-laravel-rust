use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("badges", |table| {
            table.id();
            table.string("name").unique();
            table.string("slug").unique();
            table.string("color_token").length(24).default("orange");
            table.string("icon").length(20).nullable();
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await
}
