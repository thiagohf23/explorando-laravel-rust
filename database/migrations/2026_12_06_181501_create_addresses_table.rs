use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("addresses", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("label").length(60);
            table.string("recipient_name");
            table.string("cep").length(9);
            table.string("street");
            table.string("number").length(20);
            table.string("complement").nullable();
            table.string("neighborhood");
            table.string("city");
            table.string("state").length(2);
            table.boolean("is_default").default(false);
            table.timestamps();

            table.index(["user_id", "is_default"]);
        })
        .await
}
