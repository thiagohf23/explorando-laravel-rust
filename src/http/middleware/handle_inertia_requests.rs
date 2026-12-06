use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::actions;
use crate::models::{StoreSetting, User};

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let cart_count = match request.session() {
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

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
