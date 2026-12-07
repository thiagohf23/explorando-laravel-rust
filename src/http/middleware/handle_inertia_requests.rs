//! Middleware compartilhado do Inertia.js (equivalente a `HandleInertiaRequests.php`).
//!
//! Roda em todas as requisições web e injeta props globais acessíveis no React via
//! `usePage<SharedPageProps>().props`, evitando repetir essas queries em cada handler.

use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::actions;
use crate::models::{StoreSetting, User};

/// Em Rust não existe herança de classes: definimos uma `struct` vazia e implementamos
/// nela o contrato (`trait`) `inertia::Middleware` logo abaixo.
pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    /// Dados compartilhados com todas as páginas (`Store/Index`, `Auth/Login`, `Admin/*`, etc.).
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        // `Option<User>`: será `Some(user)` se logado ou `None` para visitante (sem `null`).
        let user: Option<User> = request.user().await?;
        let cart_count = match request.session() {
            // `user.as_ref()` empresta `&User` dentro do `Option` sem mover posse da variável.
            Ok(session) => actions::cart::count_units(user.as_ref(), session).await?,
            Err(_) => 0,
        };
        let store_settings = StoreSetting::current().await?;

        Ok(props! {
            name => laravel::config().app.name.clone(),
            auth => json!({ "user": user }),
            cartCount => cart_count,
            storeSettings => store_settings,
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
        })
    }

    /// Aponta erros HTTP (404, 403, 500) para o componente React `resources/js/pages/Error.tsx`.
    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
