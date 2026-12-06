use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("orders", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("order_number").length(32).unique();
            table.string("status").length(32);
            table.string("payment_method").length(32);
            table.string("shipping_method").length(32);
            table.string("shipping_label");
            table.integer("shipping_days");
            table.decimal("subtotal", 10, 2);
            table.decimal("discount", 10, 2);
            table.decimal("shipping_cost", 10, 2);
            table.decimal("total", 10, 2);
            table.integer("total_weight_grams");
            table.string("recipient_name");
            table.string("shipping_cep").length(9);
            table.string("shipping_street");
            table.string("shipping_number").length(20);
            table.string("shipping_complement").nullable();
            table.string("shipping_neighborhood");
            table.string("shipping_city");
            table.string("shipping_state").length(2);
            table.string("tracking_code").length(32).nullable();
            table.timestamp("verified_at").nullable();
            table.timestamps();

            table.index(["user_id", "created_at"]);
        })
        .await
}
