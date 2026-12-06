use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("products", |table| {
            table.foreign_id("category_id").nullable().constrained().null_on_delete();
        })
        .await
}
