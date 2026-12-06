use laravel::db::seeder;
use laravel::model::create;
use laravel::numeric::Decimal;

use crate::models::Product;

struct SeedProduct {
    name: &'static str,
    slug: &'static str,
    category: &'static str,
    description: &'static str,
    price: &'static str,
    weight_grams: i32,
    stock: i32,
    badge: Option<&'static str>,
}

const PRODUCTS: &[SeedProduct] = &[
    SeedProduct {
        name: "Teclado Mecânico Keychron K2 Pro",
        slug: "teclado-mecanico-keychron-k2-pro",
        category: "Teclados",
        description: "Layout compacto 75%, switches hot-swappable, Bluetooth 5.1 e USB-C com keycaps PBT.",
        price: "649.90",
        weight_grams: 820,
        stock: 12,
        badge: Some("Mais vendido"),
    },
    SeedProduct {
        name: "Mouse Sem Fio Ergonômico MX Pro",
        slug: "mouse-sem-fio-ergonomico-mx-pro",
        category: "Mouses",
        description: "Sensor 8000 DPI, rolagem eletromagnética silenciosa e conexão para até 3 dispositivos.",
        price: "429.00",
        weight_grams: 260,
        stock: 18,
        badge: Some("Frete grátis"),
    },
    SeedProduct {
        name: "Hub USB-C 8-em-1 4K60",
        slug: "hub-usb-c-8-em-1-4k60",
        category: "Acessórios",
        description: "HDMI 4K 60Hz, Power Delivery 100W, Gigabit Ethernet, leitor SD/microSD e 3 portas USB-A.",
        price: "219.90",
        weight_grams: 190,
        stock: 25,
        badge: None,
    },
    SeedProduct {
        name: "SSD NVMe PCIe 4.0 1TB",
        slug: "ssd-nvme-pcie-4-1tb",
        category: "Armazenamento",
        description: "Leitura sequencial de até 7.000 MB/s com dissipador de alumínio de perfil baixo.",
        price: "489.00",
        weight_grams: 120,
        stock: 9,
        badge: Some("Alta velocidade"),
    },
    SeedProduct {
        name: "Monitor Ultrawide 29\" IPS Full HD",
        slug: "monitor-ultrawide-29-ips",
        category: "Monitores",
        description: "Proporção 21:9, sRGB 99%, HDR10, USB-C e ajuste de altura para produtividade.",
        price: "1399.00",
        weight_grams: 5400,
        stock: 4,
        badge: Some("Últimas unidades"),
    },
    SeedProduct {
        name: "Deskmat Couro Ecológico 90x40cm",
        slug: "deskmat-couro-ecologico-90x40",
        category: "Acessórios",
        description: "Base antiderrapante com costura reforçada e superfície resistente a respingos.",
        price: "119.90",
        weight_grams: 520,
        stock: 30,
        badge: Some("Oferta"),
    },
];

#[seeder]
pub async fn products() -> laravel::Result<()> {
    for item in PRODUCTS {
        let price: Decimal = item.price.parse().expect("valid decimal price");
        let badge = item.badge.map(str::to_string);

        Product::first_or_create(
            Product::slug.eq(item.slug),
            create!(Product {
                name: item.name,
                category: item.category,
                description: item.description,
                price,
                weight_grams: item.weight_grams,
                stock: item.stock,
                badge,
                is_active: true,
                ..
            }),
        )
        .await?;
    }

    Ok(())
}
