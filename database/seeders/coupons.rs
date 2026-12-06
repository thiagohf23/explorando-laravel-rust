use laravel::db::seeder;
use laravel::model::create;
use laravel::numeric::Decimal;
use laravel::time::{Dates, ToSpan};

use crate::models::{Coupon, DiscountType};

#[seeder]
pub async fn coupons() -> laravel::Result<()> {
    let natal_expiry: laravel::time::Timestamp = laravel::now().plus(30.days()).into();

    Coupon::first_or_create(
        Coupon::code.eq("NATAL15"),
        create!(Coupon {
            title: "Especial de Natal 15% OFF",
            description: "15% de desconto em compras a partir de R$ 200,00.",
            discount_type: DiscountType::Percentage,
            discount_value: Decimal::from(15),
            min_subtotal: Some("200.00".parse::<Decimal>().expect("valid decimal")),
            max_uses: Some(500),
            used_count: 0,
            show_banner: true,
            is_active: true,
            expires_at: Some(natal_expiry),
            ..
        }),
    )
    .await?;

    Coupon::first_or_create(
        Coupon::code.eq("SETUP50"),
        create!(Coupon {
            title: "R$ 50 OFF no Setup",
            description: "R$ 50,00 de desconto direto para pedidos acima de R$ 350,00.",
            discount_type: DiscountType::Fixed,
            discount_value: "50.00".parse::<Decimal>().expect("valid decimal"),
            min_subtotal: Some("350.00".parse::<Decimal>().expect("valid decimal")),
            max_uses: Some(250),
            used_count: 0,
            show_banner: true,
            is_active: true,
            expires_at: None,
            ..
        }),
    )
    .await?;

    Coupon::first_or_create(
        Coupon::code.eq("FRETENATAL"),
        create!(Coupon {
            title: "Frete Grátis Natalino",
            description: "Zera o frete PAC ou SEDEX em pedidos a partir de R$ 150,00.",
            discount_type: DiscountType::FreeShipping,
            discount_value: Decimal::from(0),
            min_subtotal: Some("150.00".parse::<Decimal>().expect("valid decimal")),
            max_uses: None::<i32>,
            used_count: 0,
            show_banner: true,
            is_active: true,
            expires_at: Some(natal_expiry),
            ..
        }),
    )
    .await?;

    Ok(())
}
