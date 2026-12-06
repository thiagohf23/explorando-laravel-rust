use laravel::db::seeder;
use laravel::model::{create, update};

use crate::models::Category;

struct SeedCategory {
    name: &'static str,
    slug: &'static str,
    icon: &'static str,
    color_token: &'static str,
    badge_label: Option<&'static str>,
    description: &'static str,
    is_electronic: bool,
    sort_order: i32,
}

const CATEGORIES: &[SeedCategory] = &[
    SeedCategory {
        name: "Teclados",
        slug: "teclados",
        icon: "⌨️",
        color_token: "rose",
        badge_label: Some("Hot-Swap & Sem Fio"),
        description: "Teclados mecânicos compactos e customizáveis para setup.",
        is_electronic: true,
        sort_order: 1,
    },
    SeedCategory {
        name: "Mouses",
        slug: "mouses",
        icon: "🖱️",
        color_token: "emerald",
        badge_label: Some("Alta Precisão"),
        description: "Mouses ergonômicos e sensores de alta taxa de resposta.",
        is_electronic: true,
        sort_order: 2,
    },
    SeedCategory {
        name: "Monitores",
        slug: "monitores",
        icon: "🖥️",
        color_token: "sky",
        badge_label: Some("Ultrawide & 4K"),
        description: "Telas IPS para produtividade, código e edição.",
        is_electronic: true,
        sort_order: 3,
    },
    SeedCategory {
        name: "Armazenamento",
        slug: "armazenamento",
        icon: "⚡",
        color_token: "amber",
        badge_label: Some("NVMe Gen4"),
        description: "SSDs de alta velocidade e expansão de armazenamento.",
        is_electronic: true,
        sort_order: 4,
    },
    SeedCategory {
        name: "Conectividade",
        slug: "conectividade",
        icon: "🔌",
        color_token: "violet",
        badge_label: Some("USB-C 100W"),
        description: "Hubs, docks e adaptadores eletrônicos para estação de trabalho.",
        is_electronic: true,
        sort_order: 5,
    },
    SeedCategory {
        name: "Periféricos",
        slug: "perifericos",
        icon: "🎧",
        color_token: "orange",
        badge_label: Some("Áudio & Vídeo"),
        description: "Webcams, headsets e periféricos para reuniões e streams.",
        is_electronic: true,
        sort_order: 6,
    },
    SeedCategory {
        name: "Acessórios de Mesa",
        slug: "acessorios-de-mesa",
        icon: "🪑",
        color_token: "emerald",
        badge_label: Some("Mesa & Ergonomia"),
        description: "Deskmats, suportes mecânicos e kits ergonômicos sem eletrônica.",
        is_electronic: false,
        sort_order: 7,
    },
];

#[seeder]
pub async fn categories() -> laravel::Result<()> {
    for item in CATEGORIES {
        let mut category = Category::first_or_create(
            Category::slug.eq(item.slug),
            create!(Category {
                name: item.name,
                icon: item.icon,
                color_token: item.color_token,
                badge_label: item.badge_label.map(str::to_string),
                description: Some(item.description.to_string()),
                is_electronic: item.is_electronic,
                is_active: true,
                sort_order: item.sort_order,
                ..
            }),
        )
        .await?;

        if category.badge_label.is_none() && item.badge_label.is_some() {
            update!(category {
                badge_label: item.badge_label.map(str::to_string),
                is_electronic: item.is_electronic,
                icon: item.icon,
                color_token: item.color_token,
            })
            .await?;
        }
    }

    Ok(())
}
