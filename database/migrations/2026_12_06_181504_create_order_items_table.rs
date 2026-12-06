use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("order_items", |table| {
            table.id();
            table.foreign_id("order_id").constrained().cascade_on_delete();
            table.foreign_id("product_id").constrained().restrict_on_delete();
            table.string("product_name");
            table.decimal("unit_price", 10, 2);
            table.integer("weight_grams");
            table.integer("quantity");
            table.decimal("line_total", 10, 2);
            table.timestamps();
        })
        .await
}
