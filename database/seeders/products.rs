use laravel::db::seeder;
use laravel::model::{create, update};
use laravel::numeric::Decimal;

use crate::models::{Badge, Category, Product};

struct SeedProduct {
    name: &'static str,
    slug: &'static str,
    category_slug: &'static str,
    badge_slug: Option<&'static str>,
    description: &'static str,
    price: &'static str,
    weight_grams: i32,
    stock: i32,
}

const PRODUCTS: &[SeedProduct] = &[
    SeedProduct {
        name: "Teclado Mecânico Keychron K2 Pro",
        slug: "teclado-mecanico-keychron-k2-pro",
        category_slug: "teclados",
        badge_slug: Some("edicao-pro"),
        description: "Layout compacto 75%, switches hot-swappable, Bluetooth 5.1 e USB-C com keycaps PBT.",
        price: "649.90",
        weight_grams: 820,
        stock: 12,
    },
    SeedProduct {
        name: "Mouse Sem Fio Ergonômico MX Pro",
        slug: "mouse-sem-fio-ergonomico-mx-pro",
        category_slug: "mouses",
        badge_slug: Some("destaque-setup"),
        description: "Sensor 8000 DPI, rolagem eletromagnética silenciosa e conexão para até 3 dispositivos.",
        price: "429.00",
        weight_grams: 260,
        stock: 18,
    },
    SeedProduct {
        name: "Hub USB-C 8-em-1 4K60",
        slug: "hub-usb-c-8-em-1-4k60",
        category_slug: "conectividade",
        badge_slug: Some("novidade"),
        description: "HDMI 4K 60Hz, Power Delivery 100W, Gigabit Ethernet, leitor SD/microSD e 3 portas USB-A.",
        price: "219.90",
        weight_grams: 190,
        stock: 25,
    },
    SeedProduct {
        name: "SSD NVMe PCIe 4.0 1TB",
        slug: "ssd-nvme-pcie-4-1tb",
        category_slug: "armazenamento",
        badge_slug: Some("alta-velocidade"),
        description: "Leitura sequencial de até 7.000 MB/s com dissipador de alumínio de perfil baixo.",
        price: "489.00",
        weight_grams: 120,
        stock: 9,
    },
    SeedProduct {
        name: "Monitor Ultrawide 29\" IPS Full HD",
        slug: "monitor-ultrawide-29-ips",
        category_slug: "monitores",
        badge_slug: Some("ultimas-unidades"),
        description: "Proporção 21:9, sRGB 99%, HDR10, USB-C e ajuste de altura para produtividade.",
        price: "1399.00",
        weight_grams: 5400,
        stock: 4,
    },
    SeedProduct {
        name: "Deskmat Couro Ecológico 90x40cm",
        slug: "deskmat-couro-ecologico-90x40",
        category_slug: "acessorios-de-mesa",
        badge_slug: Some("oferta-natal"),
        description: "Base antiderrapante com costura reforçada e superfície resistente a respingos.",
        price: "119.90",
        weight_grams: 520,
        stock: 30,
    },
    SeedProduct {
        name: "Suporte Ergonômico de Alumínio para Notebook",
        slug: "suporte-ergonomico-aluminio-notebook",
        category_slug: "acessorios-de-mesa",
        badge_slug: Some("destaque-setup"),
        description: "Estrutura articulada em alumínio anodizado com ajuste de ângulo e apoio em silicone.",
        price: "159.90",
        weight_grams: 680,
        stock: 16,
    },
    SeedProduct {
        name: "Kit Keycaps PBT Double-Shot Edição Festiva",
        slug: "kit-keycaps-pbt-edicao-festiva",
        category_slug: "acessorios-de-mesa",
        badge_slug: Some("oferta-natal"),
        description: "Conjunto com 136 teclas em PBT texturizado compatível com switches Cherry MX (sem eletrônica).",
        price: "189.90",
        weight_grams: 340,
        stock: 14,
    },
    SeedProduct {
        name: "Teclado Low-Profile Alumínio 65%",
        slug: "teclado-low-profile-aluminio-65",
        category_slug: "teclados",
        badge_slug: Some("novidade"),
        description: "Chassi ultrafino em alumínio CNC, switches mecânicos lineares e tri-mode wireless.",
        price: "529.00",
        weight_grams: 640,
        stock: 11,
    },
];

#[seeder]
pub async fn products() -> laravel::Result<()> {
    for item in PRODUCTS {
        let category = Category::query()
            .filter(Category::slug.eq(item.category_slug))
            .first()
            .await?;
        let badge = match item.badge_slug {
            Some(slug) => Badge::query().filter(Badge::slug.eq(slug)).first().await?,
            None => None,
        };

        let price: Decimal = item.price.parse().expect("valid decimal price");
        let category_name = category
            .as_ref()
            .map(|c| c.name.clone())
            .unwrap_or_else(|| "Periféricos".to_string());
        let badge_name = badge.as_ref().map(|b| b.name.clone());

        let mut product = Product::first_or_create(
            Product::slug.eq(item.slug),
            create!(Product {
                category_id: category.as_ref().map(|c| c.id),
                name: item.name,
                category: &category_name,
                description: item.description,
                price,
                weight_grams: item.weight_grams,
                stock: item.stock,
                badge_id: badge.as_ref().map(|b| b.id),
                badge: badge_name.clone(),
                is_active: true,
                ..
            }),
        )
        .await?;

        // Backfill category_id/badge_id and replace old static metric badges on existing seed records.
        let needs_sync =
            product.category_id != category.as_ref().map(|c| c.id) || product.badge_id != badge.as_ref().map(|b| b.id);
        if needs_sync {
            update!(product {
                category_id: category.as_ref().map(|c| c.id),
                category: &category_name,
                badge_id: badge.as_ref().map(|b| b.id),
                badge: badge_name,
            })
            .await?;
        }
    }

    Ok(())
}
