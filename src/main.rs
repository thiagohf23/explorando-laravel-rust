//! Ponto de entrada do servidor HTTP compilado em Rust (`public/index.php` no Laravel PHP).
//!
//! Diferente do PHP-FPM — que reinicia o estado a cada requisição — este binário sobe
//! uma única vez com runtime assíncrono Tokio e atende múltiplas conexões em memória.

use std::process::ExitCode;

// Substitui o alocador padrão do sistema operacional pelo MiMalloc, otimizado para
// milhares de alocações pequenas e concorrentes entre threads de um servidor web.
#[global_allocator]
static GLOBAL: mimalloc::MiMalloc = mimalloc::MiMalloc;

// `fn main() -> ExitCode` equivale ao ponto de entrada da CLI/servidor.
// Em Rust, a última expressão sem `;` é automaticamente retornada pela função.
fn main() -> ExitCode {
    app::configure().run()
}
