use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("cart_items", |table| {
            table.id();
            table.foreign_id("user_id").nullable().constrained().cascade_on_delete();
            table.string("guest_token").length(64).nullable().index();
            table.foreign_id("product_id").constrained().cascade_on_delete();
            table.integer("quantity").default(1);
            table.timestamps();

            table.index(["user_id", "product_id"]);
            table.index(["guest_token", "product_id"]);
        })
        .await
}
