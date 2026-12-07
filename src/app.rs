//! Bootstrap central do projeto (equivalente direto ao `bootstrap/app.php` no Laravel 11/12).
//!
//! Aqui o builder encadeado (`Application::configure()`) registra em tempo de compilação:
//! migrations, schema tipado, autenticação por sessão, roteamento Web/API e middlewares.

use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};

use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::models::User;
use crate::routes;

// Macro que embute os arquivos `.rs` de `database/migrations/` dentro do executável compilado.
laravel::db::migrations!(fn migrations = "database/migrations");

/// Constrói a configuração completa da aplicação antes de iniciar o servidor ou testes.
pub fn configure() -> ApplicationBuilder {
    Application::configure()
        // Registra as migrations compiladas para uso em `laravel migrate` e `cargo test`.
        .with_migrations(migrations())
        // Valida queries em tempo de compilação contra os snapshots em `database/schema`.
        .with_schema(laravel::db::schema!("database/schema"))
        // Configura autenticação por sessão ligada ao model `User`.
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        // Registra os grupos de rotas Web, API (`/api`), Channels e healthcheck (`/up`).
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        // Anexa middlewares globais do grupo `web`, incluindo a ponte Inertia -> React.
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
}

/// Instancia `Application` pronta para uso direto em testes automatizados (`tests/*.rs`).
pub fn create() -> Application {
    configure().create()
}
