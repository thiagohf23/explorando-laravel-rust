//! Model `Product` (`app/Models/Product.php` no Laravel Eloquent).
//!
//! Principais recursos mostrados aqui:
//! - `#[model(route_key = "slug")]`: faz `{product}` nas rotas resolver por `slug` em vez de `id`.
//! - `Option<u64>` / `Option<String>`: representa colunas anuláveis (`NULL`) sem risco de `NullPointerException`.
//! - `#[belongs_to(...)]`: relacionamento carregado sob demanda com `.with(...)`.
//! - `#[factory(Product)]`: fábrica tipada usada pelos `tests/*.rs` e seeders.

use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::Str;
use laravel::time::Timestamp;

use crate::models::{Badge, Category};

#[model(route_key = "slug")]
pub struct Product {
    pub id: u64,
    pub name: String,
    pub slug: String,
    #[default]
    pub category_id: Option<u64>,
    pub category: String,
    pub description: String,
    pub price: Decimal,
    #[default]
    pub weight_grams: i32,
    #[default]
    pub stock: i32,
    #[default]
    pub badge_id: Option<u64>,
    pub badge: Option<String>,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to(foreign_key = "category_id")]
    pub category_rel: BelongsTo<Option<Category>>,
    #[belongs_to(foreign_key = "badge_id")]
    pub badge_rel: BelongsTo<Option<Badge>>,
}

#[factory(Product)]
pub struct ProductFactory;

impl ProductFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Product> {
        let suffix = fake.unique().number::<u32>(1000..=9999);
        let name = format!("Produto Tech {suffix}");
        let slug = name.slug();
        let price: Decimal = "149.90".parse().expect("valid decimal");

        create!(Product {
            name,
            slug,
            category: "Periféricos",
            description: "Equipamento selecionado para setup e produtividade.",
            price,
            weight_grams: 450,
            stock: 15,
            badge: Some("Destaque".to_string()),
            is_active: true,
        })
    }

    pub fn out_of_stock(self) -> Self {
        self.state(|product, _| product.stock(0))
    }

    pub fn inactive(self) -> Self {
        self.state(|product, _| product.is_active(false))
    }
}
