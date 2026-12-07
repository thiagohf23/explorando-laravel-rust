# Guia de Arquitetura: Entendendo Laravel for Rust (Para Devs Laravel PHP & React)

Este documento resume como **uma única requisição HTTP** atravessa o binário Rust, consulta o MySQL 8.4 e entrega props tipadas para React + shadcn/ui via Inertia.js. Você também pode abrir esta explicação de forma interativa em [`/ciclo-de-vida`](http://localhost:8000/ciclo-de-vida).

---

## 1. A Grande Diferença Entre Laravel (PHP) e Laravel for Rust

| Aspecto | Laravel PHP | Laravel for Rust (`LojaRust`) |
| :--- | :--- | :--- |
| **Modelo de execução** | PHP-FPM sobe ou reaproveita worker; cada request recria objetos em memória. | Um único binário compilado ([`src/main.rs`](src/main.rs)) fica rodando no runtime Tokio e atende requisições concorrentes sem Garbage Collector. |
| **Carregamento de arquivos** | Autoload PSR-4 pelo Composer (`namespace App\...`). | Árvore estática declarada em [`src/lib.rs`](src/lib.rs) com `mod` / `pub mod`. Se um arquivo não for declarado, o compilador nem o enxerga. |
| **Erros e Nulls** | Exceções (`try/catch`) e `null`. | Tipos explícitos `Result<T, E>` (propagados com `?`) e `Option<T>` (`Some` ou `None`). Bugs de tipo ou coluna inexistente falham na compilação. |
| **Dinheiro** | `float` ou strings BC Math. | [`laravel::numeric::Decimal`](src/actions/checkout.rs) com precisão exata e `.round(2)`. |

---

## 2. O Passo a Passo Completo de uma Requisição

### Etapa 1 — Startup único em [`src/main.rs`](src/main.rs) e [`src/app.rs`](src/app.rs)
1. `src/main.rs` configura `mimalloc::MiMalloc` como alocador global e chama `app::configure().run()`.
2. `src/app.rs` (equivalente a `bootstrap/app.php`):
   - Embute todas as migrations Rust de `database/migrations/` dentro do binário via `laravel::db::migrations!`.
   - Valida consultas contra `database/schema` via `laravel::db::schema!`.
   - Configura autenticação por sessão ligada ao model [`User`](src/models/user.rs).
   - Registra os arquivos de rotas [`src/routes/web.rs`](src/routes/web.rs), [`src/routes/api.rs`](src/routes/api.rs) e [`src/routes/channels.rs`](src/routes/channels.rs).
   - Pendura middlewares globais, começando pelo [`HandleInertiaRequests`](src/http/middleware/handle_inertia_requests.rs).

### Etapa 2 — Roteamento e Model Binding em [`src/routes/web.rs`](src/routes/web.rs)
- O método `routes(route: &mut Router)` recebe um **empréstimo mutável** (`&mut Router`) para registrar rotas GET/POST/PATCH/DELETE.
- Quando você acessa `/products/teclado-mecanico-keychron-k2-pro`:
  - A rota `/products/{product}` lê `#[model(route_key = "slug")]` declarado em [`src/models/product.rs`](src/models/product.rs).
  - O framework busca no MySQL pelo `slug` e já injeta `product: Product` dentro de `catalog::show`. Se não existir, aborta com `404` antes mesmo de entrar no handler.
- Rotas protegidas agrupam middlewares em tuplas, como `.middleware((Authenticate, require_admin))`.

### Etapa 3 — Pipeline de Middlewares em [`src/http/middleware/`](src/http/middleware/mod.rs)
- [`require_admin`](src/http/middleware/mod.rs): usa o extrator `Auth<User>`, aborta com `403` se for `None` ou se `user.is_admin == false`, e só então chama `next.run(request).await`.
- [`HandleInertiaRequests`](src/http/middleware/handle_inertia_requests.rs): implementa o contrato (`trait`) `inertia::Middleware::share`. Toda página React recebe automaticamente `auth.user`, `cartCount`, `storeSettings` (tema Natal/Black Friday, cupom da barra superior, neve) e flashes de status.

### Etapa 4 — Handlers & Validação Estilo `FormRequest` em `src/http/handlers/`
Os handlers são funções `pub async fn (...) -> laravel::Result<Page | Redirect>`:
- **Query strings tipadas:** em [`src/http/handlers/catalog.rs`](src/http/handlers/catalog.rs), `#[laravel::query] pub struct CatalogFilters` lê `?q=&category=&electronic=&sort=&in_stock=1` com tipagem estática.
- **Validação de entrada:** `#[laravel::input]` em [`src/http/handlers/auth.rs`](src/http/handlers/auth.rs), [`src/http/handlers/cart.rs`](src/http/handlers/cart.rs) e [`src/http/handlers/checkout.rs`](src/http/handlers/checkout.rs) funciona como um `FormRequest` do Laravel — valida, transforma strings (`lowercase`, `uppercase`) e devolve erros 422 diretamente para o `useForm().errors` do React.
- **Policies de autorização:** em [`src/http/handlers/orders.rs`](src/http/handlers/orders.rs) e [`src/models/order.rs`](src/models/order.rs), `#[policy]` garante que um cliente só visualize seus próprios pedidos.

### Etapa 5 — Regras de Domínio & Transações em [`src/actions/`](src/actions/checkout.rs)
- [`src/actions/catalog.rs`](src/actions/catalog.rs) carrega categorias, badges, vendas (`OrderItem`) e termos buscados em mapas em memória (`CatalogContext::load()`) para evitar consultas N+1.
- [`src/actions/checkout.rs`](src/actions/checkout.rs) executa `db::transaction(async move |_| { ... })`:
  - Lê e trava produtos e cupom com `.lock_for_update()`.
  - Aborta com `invalid!(...)` (rollback automático) se faltar estoque ou o cupom estiver expirado.
  - Calcula desconto progressivo de cupom + **5% no Pix** usando `Decimal`, cria `Order` e `OrderItem`, limpa o carrinho e devolve o pedido criado.

### Etapa 6 — Entrega Inertia -> React 19 + shadcn/ui
1. No Rust: `inertia::render("Store/Index", props! { products, categories, ... })`.
2. Primeira visita HTTP: Rust responde `resources/views/app.html` com payload JSON embutido.
3. [`resources/js/app.tsx`](resources/js/app.tsx) chama `createInertiaApp()`, resolve `resources/js/pages/<Nome>.tsx`, monta [`StoreLayout.tsx`](resources/js/layouts/StoreLayout.tsx) com os props compartilhados e renderiza a UI com componentes shadcn (`Card`, `Tabs`, `Select`, `CommandDialog`, `Badge`, `Switch`) e ícones `lucide-react`.
4. Cliques internos via `<Link>` ou `router.post()` trafegam apenas JSON leve entre Tokio/MySQL e React, sem reload completo de página.

---

## 3. Mini Glossário de Sintaxe Rust (Sem Medo)

- **`struct` + `impl`**: No Rust não existem classes com herança. Os dados ficam em `pub struct Foo { ... }` e os métodos/interfaces em `impl Foo { ... }` ou `impl Trait for Foo { ... }`.
- **`&` e `&mut`**: Empréstimo (_borrowing_). `&user` empresta apenas para leitura sem copiar memória; `&mut router` empresta permitindo alterar o objeto.
- **`move`**: Em closures assíncronas (como `db::transaction(async move |_| ...)`), transfere a posse das variáveis locais para dentro da task assíncrona com segurança de thread.
- **`String` vs `&str`**: `&str` é uma fatia fixa de texto emprestada; `String` é texto dono da própria alocação.
- **`Option<T>` (`Some(x)` / `None`)**: Substitui `null`. O compilador te obriga a tratar quando algo pode não existir.
- **`Result<T, E>` e `?`**: Substitui `throw / try / catch`. Colocar `?` após `.await` devolve o erro imediatamente caso a operação falhe (e faz rollback em transações).
- **Macros (`#[...]` e `...!(...)`)**: `#[model]`, `#[laravel::input]`, `props!`, `create!`, `update!` e `invalid!` geram código Rust boilerplate automaticamente na compilação.
