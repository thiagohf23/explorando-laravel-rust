mod badges;
mod categories;
mod coupons;
mod products;

use laravel::db::seeder;
use laravel::model::create;
use laravel::numeric::Decimal;

use crate::models::{Address, Order, OrderItem, OrderStatus, PaymentMethod, Product, SearchTerm, StoreSetting, User};

pub use badges::badges;
pub use categories::categories;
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
    categories().await?;
    badges().await?;
    products().await?;
    coupons().await?;

    if Order::query().count().await? == 0 {
        seed_demo_sales(&customer).await?;
    }

    if SearchTerm::query().count().await? == 0 {
        seed_initial_search_terms().await?;
    }

    Ok(())
}

async fn seed_demo_sales(customer: &User) -> laravel::Result<()> {
    let teclado = Product::query()
        .filter(Product::slug.eq("teclado-mecanico-keychron-k2-pro"))
        .first()
        .await?;
    let mouse = Product::query()
        .filter(Product::slug.eq("mouse-sem-fio-ergonomico-mx-pro"))
        .first()
        .await?;
    let deskmat = Product::query()
        .filter(Product::slug.eq("deskmat-couro-ecologico-90x40"))
        .first()
        .await?;

    let Some(teclado) = teclado else {
        return Ok(());
    };

    let mut items: Vec<(&Product, i32)> = vec![(&teclado, 3)];
    if let Some(ref m) = mouse {
        items.push((m, 2));
    }
    if let Some(ref d) = deskmat {
        items.push((d, 2));
    }

    let mut subtotal = Decimal::from(0);
    let mut weight = 0_i32;
    for (p, qty) in &items {
        subtotal = (&subtotal + (&p.price * Decimal::from(*qty))).round(2);
        weight += p.weight_grams * *qty;
    }

    let order = create!(Order {
        user_id: customer.id,
        order_number: "PED-NATAL01",
        status: OrderStatus::Shipped,
        payment_method: PaymentMethod::Pix,
        shipping_method: "pac",
        shipping_label: "Econômico (PAC)",
        shipping_days: 3,
        subtotal: subtotal.clone(),
        discount: Decimal::from(0),
        coupon_code: None::<String>,
        coupon_discount: Decimal::from(0),
        shipping_cost: Decimal::from(0),
        total: subtotal,
        total_weight_grams: weight,
        recipient_name: "Cliente Demo",
        shipping_cep: "01310-100",
        shipping_street: "Avenida Paulista",
        shipping_number: "1578",
        shipping_complement: Some("Conjunto 12".to_string()),
        shipping_neighborhood: "Bela Vista",
        shipping_city: "São Paulo",
        shipping_state: "SP",
        tracking_code: Some("LRNATAL01BR".to_string()),
        verified_at: Some(laravel::now()),
    })
    .await?;

    for (p, qty) in items {
        create!(OrderItem {
            order_id: order.id,
            product_id: p.id,
            product_name: &p.name,
            unit_price: p.price.clone(),
            weight_grams: p.weight_grams,
            quantity: qty,
            line_total: (&p.price * Decimal::from(qty)).round(2),
        })
        .await?;
    }

    Ok(())
}

async fn seed_initial_search_terms() -> laravel::Result<()> {
    let initial = [
        ("teclado", 14, 2),
        ("ssd", 11, 1),
        ("monitor", 9, 1),
        ("deskmat", 7, 1),
        ("usb-c", 5, 1),
    ];

    for (term, hits_count, last_results_count) in initial {
        create!(SearchTerm {
            term,
            hits_count,
            last_results_count,
            last_searched_at: laravel::now(),
        })
        .await?;
    }

    Ok(())
}
