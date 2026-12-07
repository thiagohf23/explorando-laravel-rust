//! Handlers de autenticação por sessão (`AuthController` + `FormRequest` do Laravel PHP).
//!
//! Destaques para quem vem do PHP/TypeScript:
//! - `#[laravel::input]` cria um FormRequest tipado validado antes do handler executar.
//! - `Valid<LoginInput>` funciona como injeção de dependência de um `FormRequest`.
//! - `&form.email` passa uma referência de leitura (borrowing) sem duplicar a string em memória.

use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::actions;
use crate::http::handlers::catalog;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct LoginInput {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct RegisterInput {
    #[validate(required, min_length(2), max_length(120))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("Auth/Login", props! {})
}

pub async fn login(auth: Auth<User>, session: Session, Valid(form): Valid<LoginInput>) -> laravel::Result<Redirect> {
    let user = auth
        .attempt(&form.email, &form.password)
        .remember(form.remember)
        .await?;

    actions::cart::merge_guest_cart_into_user(&user, &session).await?;
    inertia::flash("toast", format!("Bem-vindo de volta, {}!", user.name))?;

    Ok(Redirect::intended(catalog::index, ()))
}

pub async fn show_register() -> Page {
    inertia::render("Auth/Register", props! {})
}

pub async fn register(
    auth: Auth<User>,
    session: Session,
    Valid(form): Valid<RegisterInput>,
) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
        email_verified_at: Some(laravel::now()),
    })
    .await?;

    auth.login(&user).await?;
    actions::cart::merge_guest_cart_into_user(&user, &session).await?;
    inertia::flash("toast", "Conta criada com sucesso!")?;

    Ok(Redirect::intended(catalog::index, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(redirect!(catalog::index))
}
