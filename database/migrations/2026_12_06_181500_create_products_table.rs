//! Migration compilada para criação da tabela `products` no MySQL 8.4 (`Schema::create` em PHP).
//! Embutida no binário via `laravel::db::migrations!` em `src/app.rs`.

use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products", |table| {
            table.id();
            table.string("name");
            table.string("slug").unique();
            table.string("category").index();
            table.text("description");
            table.decimal("price", 10, 2);
            table.integer("weight_grams").default(300);
            table.integer("stock").default(0);
            table.string("badge").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await
}
