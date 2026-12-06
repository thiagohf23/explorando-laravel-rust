use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::prelude::Str;
use laravel::time::Timestamp;

#[model]
pub struct Category {
    pub id: u64,
    pub name: String,
    pub slug: String,
    #[default]
    pub icon: String,
    #[default]
    pub color_token: String,
    pub badge_label: Option<String>,
    pub description: Option<String>,
    #[default]
    pub is_electronic: bool,
    #[default]
    pub is_active: bool,
    #[default]
    pub sort_order: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Category)]
pub struct CategoryFactory;

impl CategoryFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Category> {
        let n = fake.unique().number::<u32>(100..=999);
        let name = format!("Categoria {n}");
        let slug = name.slug();

        create!(Category {
            name,
            slug,
            icon: "📦",
            color_token: "zinc",
            badge_label: Some("Selecionado".to_string()),
            description: Some("Categoria configurada no painel administrativo.".to_string()),
            is_electronic: true,
            is_active: true,
            sort_order: 10,
        })
    }
}
