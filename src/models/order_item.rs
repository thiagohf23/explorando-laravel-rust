use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{Order, Product};

#[model]
pub struct OrderItem {
    pub id: u64,
    pub order_id: u64,
    pub product_id: u64,
    pub product_name: String,
    pub unit_price: Decimal,
    pub weight_grams: i32,
    pub quantity: i32,
    pub line_total: Decimal,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub order: BelongsTo<Order>,
    #[belongs_to]
    pub product: BelongsTo<Product>,
}

#[factory(OrderItem)]
pub struct OrderItemFactory;

impl OrderItemFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<OrderItem> {
        let price: Decimal = "149.90".parse().expect("valid decimal");

        create!(OrderItem {
            order: Order::factory(),
            product: Product::factory(),
            product_name: "Produto Tech",
            unit_price: price.clone(),
            weight_grams: 450,
            quantity: 1,
            line_total: price,
        })
    }
}
