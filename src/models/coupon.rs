use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::prelude::Enum;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum DiscountType {
    Percentage,
    Fixed,
    FreeShipping,
}

#[model]
pub struct Coupon {
    pub id: u64,
    pub code: String,
    pub title: String,
    pub description: String,
    pub discount_type: DiscountType,
    pub discount_value: Decimal,
    pub min_subtotal: Option<Decimal>,
    pub max_uses: Option<i32>,
    #[default]
    pub used_count: i32,
    #[default]
    pub show_banner: bool,
    #[default]
    pub is_active: bool,
    pub expires_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Coupon)]
pub struct CouponFactory;

impl CouponFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Coupon> {
        let n = fake.unique().number::<u32>(100..=999);
        create!(Coupon {
            code: format!("CUPOM{n}"),
            title: "Desconto Promocional",
            description: "10% de desconto em toda a loja",
            discount_type: DiscountType::Percentage,
            discount_value: Decimal::from(10),
            min_subtotal: None::<Decimal>,
            max_uses: None::<i32>,
            used_count: 0,
            show_banner: true,
            is_active: true,
            expires_at: None::<Timestamp>,
        })
    }
}
