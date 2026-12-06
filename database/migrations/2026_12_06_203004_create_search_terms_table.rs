use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("search_terms", |table| {
            table.id();
            table.string("term").length(120).unique();
            table.integer("hits_count").default(1);
            table.integer("last_results_count").default(0);
            table.timestamp("last_searched_at");
            table.timestamps();
        })
        .await
}
