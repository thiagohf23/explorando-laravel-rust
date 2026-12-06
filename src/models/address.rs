use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Address {
    pub id: u64,
    pub user_id: u64,
    pub label: String,
    pub recipient_name: String,
    pub cep: String,
    pub street: String,
    pub number: String,
    pub complement: Option<String>,
    pub neighborhood: String,
    pub city: String,
    pub state: String,
    #[default]
    pub is_default: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

pub struct AddressPolicy;

#[policy]
impl AddressPolicy {
    pub fn view(user: &User, address: &Address) -> bool {
        user.id == address.user_id
    }

    pub fn update(user: &User, address: &Address) -> bool {
        user.id == address.user_id
    }

    pub fn delete(user: &User, address: &Address) -> bool {
        user.id == address.user_id
    }
}

#[factory(Address)]
pub struct AddressFactory;

impl AddressFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Address> {
        create!(Address {
            user: User::factory(),
            label: "Casa",
            recipient_name: fake.name(),
            cep: "01310-100",
            street: "Av. Paulista",
            number: "1000",
            complement: Some("Apto 42".to_string()),
            neighborhood: "Bela Vista",
            city: "São Paulo",
            state: "SP",
            is_default: false,
        })
    }

    pub fn default_address(self) -> Self {
        self.state(|address, _| address.is_default(true))
    }
}
