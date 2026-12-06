use laravel::db::seeder;
use laravel::model::create;

use crate::models::Badge;

struct SeedBadge {
    name: &'static str,
    slug: &'static str,
    color_token: &'static str,
    icon: Option<&'static str>,
}

const BADGES: &[SeedBadge] = &[
    SeedBadge {
        name: "Edição Pro",
        slug: "edicao-pro",
        color_token: "orange",
        icon: Some("⚡"),
    },
    SeedBadge {
        name: "Destaque Setup",
        slug: "destaque-setup",
        color_token: "emerald",
        icon: Some("✨"),
    },
    SeedBadge {
        name: "Alta Velocidade",
        slug: "alta-velocidade",
        color_token: "amber",
        icon: Some("🚀"),
    },
    SeedBadge {
        name: "Últimas Unidades",
        slug: "ultimas-unidades",
        color_token: "rose",
        icon: Some("⏳"),
    },
    SeedBadge {
        name: "Oferta Natal",
        slug: "oferta-natal",
        color_token: "rose",
        icon: Some("🎄"),
    },
    SeedBadge {
        name: "Novidade",
        slug: "novidade",
        color_token: "sky",
        icon: Some("🆕"),
    },
];

#[seeder]
pub async fn badges() -> laravel::Result<()> {
    for item in BADGES {
        Badge::first_or_create(
            Badge::slug.eq(item.slug),
            create!(Badge {
                name: item.name,
                color_token: item.color_token,
                icon: item.icon.map(str::to_string),
                is_active: true,
                ..
            }),
        )
        .await?;
    }

    Ok(())
}
