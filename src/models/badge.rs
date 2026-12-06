use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::prelude::Str;
use laravel::time::Timestamp;

#[model]
pub struct Badge {
    pub id: u64,
    pub name: String,
    pub slug: String,
    #[default]
    pub color_token: String,
    pub icon: Option<String>,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Badge)]
pub struct BadgeFactory;

impl BadgeFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Badge> {
        let n = fake.unique().number::<u32>(100..=999);
        let name = format!("Selo {n}");
        let slug = name.slug();

        create!(Badge {
            name,
            slug,
            color_token: "orange",
            icon: Some("✨".to_string()),
            is_active: true,
        })
    }
}
