use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("orders", |table| {
            table.string("coupon_code").length(40).nullable();
            table.decimal("coupon_discount", 10, 2).default(0);
        })
        .await
}
