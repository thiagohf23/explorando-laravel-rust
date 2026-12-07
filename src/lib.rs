//! Árvore raiz de módulos da biblioteca `app` (papel parecido com `composer.json` + PSR-4).
//!
//! Em Rust não existe autoloading automático por pasta: cada módulo só passa a fazer
//! parte do projeto quando declarado explicitamente com `mod` ou `pub mod`.

/// Ações de domínio reutilizáveis (regras de catálogo, carrinho, frete e checkout).
pub mod actions;
/// Configuração central da aplicação (`bootstrap/app.php`).
mod app;
/// Arquivos tipados de configuração (`config/*.rs`).
pub mod config;
/// Comandos CLI customizados executados via binário (`php artisan`).
mod console;
/// Definições de eventos do domínio.
pub mod events;
/// Camada HTTP: middlewares e handlers (controllers).
mod http;
/// Ouvintes (listeners) disparados pelos eventos.
pub mod listeners;
/// Models, enums, relacionamentos, policies e factories do ORM.
pub mod models;
/// Tabelas de roteamento Web, API e canais realtime.
pub mod routes;
/// Popular banco inicial (`#[path = ...]` aponta para pasta fora de `src/`).
#[path = "../database/seeders/mod.rs"]
pub mod seeders;
/// Helpers exclusivos para testes de integração.
pub mod testing;

// Re-exporta `configure` e `create` na raiz da crate para `src/main.rs` e `tests/*.rs`.
pub use app::{configure, create};
