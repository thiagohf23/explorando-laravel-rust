use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Product, User};

#[model]
pub struct CartItem {
    pub id: u64,
    pub user_id: Option<u64>,
    pub guest_token: Option<String>,
    pub product_id: u64,
    #[default]
    pub quantity: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
    #[belongs_to]
    pub product: BelongsTo<Product>,
}

#[factory(CartItem)]
pub struct CartItemFactory;

impl CartItemFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<CartItem> {
        create!(CartItem {
            product: Product::factory(),
            quantity: 1,
        })
    }
}
