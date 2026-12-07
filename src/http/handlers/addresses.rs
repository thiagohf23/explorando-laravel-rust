//! CRUD de endereços do cliente autenticado (`/addresses*`) com normalização de CEP e `AddressPolicy`.

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::actions;
use crate::models::{Address, AddressPolicy, User};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreAddressInput {
    #[validate(required, min_length(2), max_length(60))]
    pub label: String,
    #[validate(required, min_length(2), max_length(120))]
    pub recipient_name: String,
    #[validate(required, min_length(8), max_length(9))]
    pub cep: String,
    #[validate(required, min_length(2), max_length(180))]
    pub street: String,
    #[validate(required, min_length(1), max_length(20))]
    pub number: String,
    #[validate(max_length(120))]
    pub complement: Option<String>,
    #[validate(required, min_length(2), max_length(120))]
    pub neighborhood: String,
    #[validate(required, min_length(2), max_length(120))]
    pub city: String,
    #[transform(uppercase)]
    #[validate(required, min_length(2), max_length(2))]
    pub state: String,
    #[serde(default)]
    pub is_default: bool,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let addresses = Address::query()
        .filter(Address::user_id.eq(user.id))
        .order_by(Address::is_default.desc())
        .order_by(Address::id.desc())
        .get()
        .await?;

    Ok(inertia::render("Account/Addresses", props! { addresses }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreAddressInput>,
) -> laravel::Result<Redirect> {
    let Some(cep) = actions::shipping::normalize_cep(&input.cep) else {
        invalid!(cep => "CEP inválido. Informe os 8 dígitos (ex.: 01310-100).");
    };

    let existing_count = Address::query().filter(Address::user_id.eq(user.id)).count().await?;

    let should_be_default = input.is_default || existing_count == 0;
    if should_be_default {
        update!(Address::query().filter(Address::user_id.eq(user.id)) {
            is_default: false,
        })
        .await?;
    }

    let address = create!(Address {
        user: &user,
        label: &input.label,
        recipient_name: &input.recipient_name,
        cep,
        street: &input.street,
        number: &input.number,
        complement: input.complement,
        neighborhood: &input.neighborhood,
        city: &input.city,
        state: &input.state,
        is_default: should_be_default,
    })
    .await?;

    inertia::flash("toast", format!("Endereço '{}' salvo.", address.label))?;
    Ok(Redirect::back())
}

pub async fn make_default(Authenticated(user): Authenticated<User>, address: Address) -> laravel::Result<Redirect> {
    laravel::abort_unless(address.user_id == user.id, 404)?;
    user.authorize(AddressPolicy::update, &address).await?;

    update!(Address::query().filter(Address::user_id.eq(user.id)) {
        is_default: false,
    })
    .await?;

    let mut address = address;
    update!(address { is_default: true }).await?;

    inertia::flash("toast", "Endereço padrão atualizado.")?;
    Ok(Redirect::back())
}

pub async fn destroy(Authenticated(user): Authenticated<User>, address: Address) -> laravel::Result<Redirect> {
    laravel::abort_unless(address.user_id == user.id, 404)?;
    user.authorize(AddressPolicy::delete, &address).await?;

    let was_default = address.is_default;
    address.delete().await?;

    if was_default
        && let Some(mut next_default) = Address::query()
            .filter(Address::user_id.eq(user.id))
            .order_by(Address::id.desc())
            .first()
            .await?
    {
        update!(next_default { is_default: true }).await?;
    }

    inertia::flash("toast", "Endereço removido.")?;
    Ok(Redirect::back())
}
