mod coupons;
mod products;

use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Address, StoreSetting, User};

pub use coupons::coupons;
pub use products::products;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let customer = User::first_or_create(
        User::email.eq("cliente@lojarust.com.br"),
        create!(User {
            name: "Cliente Demo",
            password: "password",
            email_verified_at: laravel::now(),
            is_admin: false,
            ..
        }),
    )
    .await?;

    User::first_or_create(
        User::email.eq("admin@lojarust.com.br"),
        create!(User {
            name: "Admin LojaRust",
            password: "password",
            email_verified_at: laravel::now(),
            is_admin: true,
            ..
        }),
    )
    .await?;

    let existing_addresses = Address::query()
        .filter(Address::user_id.eq(customer.id))
        .count()
        .await?;

    if existing_addresses == 0 {
        create!(Address {
            user: &customer,
            label: "Casa",
            recipient_name: "Cliente Demo",
            cep: "01310-100",
            street: "Avenida Paulista",
            number: "1578",
            complement: Some("Conjunto 12".to_string()),
            neighborhood: "Bela Vista",
            city: "São Paulo",
            state: "SP",
            is_default: true,
        })
        .await?;
    }

    StoreSetting::current().await?;
    products().await?;
    coupons().await?;

    Ok(())
}
