//! Model `Order`, Enums tipados e `OrderPolicy` de autorização (`Eloquent + Policy` no Laravel).
//!
//! `OrderStatus` e `PaymentMethod` usam `derive(Enum, Serialize, Deserialize)` para garantir em
//! compilação que status e pagamento aceitem somente valores válidos e virem `snake_case` no JSON/MySQL.

use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::Enum;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{OrderItem, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum OrderStatus {
    Pending,
    Confirmed,
    Shipped,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PaymentMethod {
    Pix,
    CreditCard,
    Boleto,
}

#[model]
pub struct Order {
    pub id: u64,
    pub user_id: u64,
    pub order_number: String,
    pub status: OrderStatus,
    pub payment_method: PaymentMethod,
    pub shipping_method: String,
    pub shipping_label: String,
    pub shipping_days: i32,
    pub subtotal: Decimal,
    pub discount: Decimal,
    pub coupon_code: Option<String>,
    #[default]
    pub coupon_discount: Decimal,
    pub shipping_cost: Decimal,
    pub total: Decimal,
    pub total_weight_grams: i32,
    pub recipient_name: String,
    pub shipping_cep: String,
    pub shipping_street: String,
    pub shipping_number: String,
    pub shipping_complement: Option<String>,
    pub shipping_neighborhood: String,
    pub shipping_city: String,
    pub shipping_state: String,
    pub tracking_code: Option<String>,
    pub verified_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub items: HasMany<OrderItem>,
}

pub struct OrderPolicy;

#[policy]
impl OrderPolicy {
    pub fn view(user: &User, order: &Order) -> bool {
        user.id == order.user_id
    }
}

#[factory(Order)]
pub struct OrderFactory;

impl OrderFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Order> {
        let code = fake.unique().number::<u32>(10000..=99999);
        let subtotal: Decimal = "199.90".parse().expect("valid decimal");
        let shipping_cost: Decimal = "19.90".parse().expect("valid decimal");
        let total = (&subtotal + &shipping_cost).round(2);

        create!(Order {
            user: User::factory(),
            order_number: format!("PED-{code}"),
            status: OrderStatus::Confirmed,
            payment_method: PaymentMethod::Pix,
            shipping_method: "pac",
            shipping_label: "Econômico (PAC)",
            shipping_days: 5,
            subtotal,
            discount: Decimal::from(0),
            coupon_code: None::<String>,
            coupon_discount: Decimal::from(0),
            shipping_cost,
            total,
            total_weight_grams: 500,
            recipient_name: fake.name(),
            shipping_cep: "01310-100",
            shipping_street: "Av. Paulista",
            shipping_number: "1000",
            shipping_complement: None::<String>,
            shipping_neighborhood: "Bela Vista",
            shipping_city: "São Paulo",
            shipping_state: "SP",
            tracking_code: Some(format!("LR{code}BR")),
            verified_at: Some(laravel::now()),
        })
    }
}
