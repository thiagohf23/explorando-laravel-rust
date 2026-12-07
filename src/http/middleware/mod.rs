//! Middlewares HTTP customizados da loja (`app/Http/Middleware/*.php` no Laravel).
//!
//! A macro de atributo `#[middleware]` transforma funções `async` comuns em filtros
//! da pipeline HTTP antes que a requisição alcance o handler final.

mod handle_inertia_requests;

use laravel::auth::Auth;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

use crate::models::User;

pub use handle_inertia_requests::HandleInertiaRequests;

/// Middleware de exemplo sem alterações no fluxo — apenas encaminha `request` para `next`.
#[middleware]
pub async fn example_middleware(request: Request, next: Next) -> Response {
    next.run(request).await
}

/// Restringe acesso às rotas `/admin*`.
///
/// Como lê parâmetros tipados (`auth: Auth<User>`):
/// 1. Busca o usuário autenticado; se for `None`, `.or_abort(403)?` interrompe com HTTP 403.
/// 2. Confere `user.is_admin` via `abort_unless`; se falso, interrompe também com HTTP 403.
/// 3. Só então delega a requisição ao próximo elo da cadeia (`next.run(request).await`).
#[middleware]
pub async fn require_admin(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    let user = auth.user().await?.or_abort(403)?;
    laravel::abort_unless(user.is_admin, 403)?;

    Ok(next.run(request).await)
}
