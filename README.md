# Explorando Laravel for Rust — LojaRust

Projeto prático explorando **Laravel for Rust** (`laravel-rust` v0.2) em uma loja virtual completa com **MySQL 8.4**, **Inertia.js + React 19 + TypeScript + shadcn/ui + Lucide Icons + Tailwind CSS v4**, painel administrativo, sistema de cupons e experiência mobile-first com **PWA**.

> **Novo por aqui (vem do Laravel PHP / React e está aprendendo Rust)?**
>
> - Acesse a página interativa **[`/ciclo-de-vida`](http://localhost:8000/ciclo-de-vida)** rodando na própria aplicação ([`resources/js/pages/Store/Lifecycle.tsx`](resources/js/pages/Store/Lifecycle.tsx)) para explorar etapa por etapa com telemetria real do MySQL.
> - Leia o guia detalhado **[`docs/ciclo-de-vida-laravel-rust.md`](docs/ciclo-de-vida-laravel-rust.md)** com tradutor Laravel PHP ↔ Rust.
> - Ou clique diretamente nos links da tabela abaixo: todos os arquivos centrais estão comentados por dentro explicando cada macro, struct, borrowing e chamada Inertia.

---

## Ciclo de Vida da Requisição (Clique para Abrir os Arquivos)

```mermaid
flowchart LR
    Req["HTTP Request (:8000)"] --> Main["src/main.rs (mimalloc + run)"]
    Main --> App["src/app.rs (bootstrap + auth + routes)"]
    App --> Routes["src/routes/web.rs (Router + Model Binding)"]
    Routes --> Mw["Middlewares (HandleInertiaRequests / require_admin)"]
    Mw --> Handler["src/http/handlers/*.rs (Query / Valid / Authenticated)"]
    Handler --> Action["src/actions/*.rs + src/models/*.rs"]
    Action --> Db["MySQL 8.4 (:3308)"]
    Handler --> Inertia["inertia::render(Page, props!)"]
    Inertia --> React["resources/js/app.tsx -> pages/*.tsx (React + shadcn/ui)"]
```

### Índice Clicável de Estudo (Por Camada)

| Etapa | Papel no Laravel PHP | Arquivo Comentado no Projeto | O que Você Aprende Nele |
| :--- | :--- | :--- | :--- |
| **1. Entrada** | `public/index.php` + PHP-FPM | [`src/main.rs`](src/main.rs) | `#[global_allocator]` (`mimalloc`), `ExitCode` e retorno implícito sem `;` |
| **2. Módulos** | `composer.json` (PSR-4) | [`src/lib.rs`](src/lib.rs) | Árvore explícita de módulos (`mod` vs `pub mod`) e re-exportação |
| **3. Bootstrap** | `bootstrap/app.php` | [`src/app.rs`](src/app.rs) | `Application::configure()`, `migrations!`, `schema!`, sessão auth e middlewares |
| **4. Rotas Web** | `routes/web.php` | [`src/routes/web.rs`](src/routes/web.rs) | `Router`, `&mut`, grupos de middleware e binding `{product}` por slug |
| **5. Rotas API** | `routes/api.php` | [`src/routes/api.rs`](src/routes/api.rs) | Rotas JSON puras em `/api/*` com `serde_json::json!` |
| **6. Middlewares** | `app/Http/Middleware/*` | [`src/http/middleware/mod.rs`](src/http/middleware/mod.rs) | `#[middleware]`, `Auth<User>`, `.or_abort(403)?` |
| **7. Inertia Share** | `HandleInertiaRequests.php` | [`src/http/middleware/handle_inertia_requests.rs`](src/http/middleware/handle_inertia_requests.rs) | `impl Trait for Struct`, `Option<User>` e props globais React |
| **8. Vitrine & Ciclo** | `CatalogController` | [`src/http/handlers/catalog.rs`](src/http/handlers/catalog.rs) | `#[laravel::query]`, Eloquent query builder `.await?` e `inertia::render` |
| **9. Rota Didática** | Invokable Controller | [`src/http/handlers/lifecycle.rs`](src/http/handlers/lifecycle.rs) | Queries `COUNT(*)` tipadas + entrega via `props!` para `Store/Lifecycle` |
| **10. Auth & Forms** | `LoginController` + `FormRequest` | [`src/http/handlers/auth.rs`](src/http/handlers/auth.rs) | `#[laravel::input]`, `Valid<T>`, borrowing `&form.email` |
| **11. Carrinho & CEP** | `CartController` | [`src/http/handlers/cart.rs`](src/http/handlers/cart.rs) | Token em sessão para visitante + merge ao logar |
| **12. Checkout HTTP** | `CheckoutController` | [`src/http/handlers/checkout.rs`](src/http/handlers/checkout.rs) | `Authenticated<User>`, recálculo server-side e validação |
| **13. Transação SQL** | `DB::transaction` + `lockForUpdate` | [`src/actions/checkout.rs`](src/actions/checkout.rs) | Atomicidade, `Decimal` financeiro, `async move`, `.lock_for_update()` |
| **14. Contexto Vitrine** | Service / Read Action | [`src/actions/catalog.rs`](src/actions/catalog.rs) | Mapas em memória anti-N+1 (`EnrichedProduct`, vendas e buscas) |
| **15. Pedidos & Policy** | `OrderController` + Policy | [`src/http/handlers/orders.rs`](src/http/handlers/orders.rs) | `user.authorize(OrderPolicy::view, &order)` |
| **16. Painel Admin** | `AdminController` | [`src/http/handlers/admin.rs`](src/http/handlers/admin.rs) | CRUD de produtos, categorias, badges, pedidos, cupons e tema |
| **17. Models & Enums** | `app/Models/*.php` | [`src/models/product.rs`](src/models/product.rs) e [`src/models/order.rs`](src/models/order.rs) | `#[model(route_key = "slug")]`, `Enum`, `#[belongs_to]`, `#[policy]`, `#[factory]` |
| **18. Migrations** | `database/migrations/*.php` | [`database/migrations/2026_12_06_181500_create_products_table.rs`](database/migrations/2026_12_06_181500_create_products_table.rs) | Schema em Rust (`AnyTransaction`) embutido no executável |
| **19. Ponte React** | `resources/js/app.tsx` | [`resources/js/app.tsx`](resources/js/app.tsx) e [`resources/js/layouts/StoreLayout.tsx`](resources/js/layouts/StoreLayout.tsx) | `createInertiaApp`, `usePage<SharedPageProps>()`, `Toaster`, `TooltipProvider` |
| **20. UI shadcn** | Componentes UI & Páginas | [`resources/js/pages/Store/Index.tsx`](resources/js/pages/Store/Index.tsx) e [`resources/js/pages/Store/Lifecycle.tsx`](resources/js/pages/Store/Lifecycle.tsx) | `CommandDialog` (`⌘K`), `Tabs`, `Select`, `Card`, `Badge`, Lucide icons |
| **21. Testes Feature** | `tests/Feature/*Test.php` | [`tests/welcome.rs`](tests/welcome.rs) | `#[laravel::test]`, `app.get(...).assert_inertia()`, factories reais |

---

## O que foi construído

### Loja & Checkout Transacional
- **Vitrine e Busca (`/`, `/products/{slug}`):** listagem de produtos ativos, filtro por categoria, filtro eletrônico / não eletrônico, busca rápida com `CommandDialog` (`⌘K`), termos mais buscados, produtos mais vendidos, relacionados e banners promocionais.
- **Ciclo de Vida Interativo (`/ciclo-de-vida`):** página didática dentro da própria loja com 4 abas interativas (Ciclo da Requisição em 8 etapas, Tradutor Laravel PHP ↔ Rust, Conceitos de Rust sem medo e Mapa Completo de Rotas).
- **Carrinho Persistente (`/cart`):** suporte a visitantes (token em sessão) e usuários autenticados, com mesclagem automática do carrinho ao fazer login.
- **Cálculo de Frete por CEP (`/cart/shipping`):** simulação de **PAC**, **SEDEX** e **Retirada na Loja**, respeitando piso configurável de frete grátis e cupons de frete grátis.
- **Endereços e Pedidos (`/addresses`, `/orders`):** gerenciamento de endereços por usuário e histórico detalhado de pedidos protegido por Policies.
- **Checkout com Verificação Atômica (`/checkout`):** transação no MySQL com `lock_for_update` no estoque dos produtos e no cupom aplicado, desconto automático de **5% no Pix** e baixa segura de estoque.

### Painel Admin & Campanhas (`/admin`)
- Protegido pelo middleware `require_admin`.
- **Dashboard (`/admin`):** KPIs, produtos mais vendidos, termos mais buscados pelos clientes, alerta de estoque crítico e pedidos recentes.
- **Produtos (`/admin/products`), Categorias (`/admin/categories`) e Badges (`/admin/badges`):** classificação eletrônico / não eletrônico, cores semânticas, ordenação e desativação segura quando um produto já possui pedidos.
- **Pedidos (`/admin/orders`):** filtro por status (`pending`, `confirmed`, `shipped`) e atualização de código de rastreamento.
- **Cupons (`/admin/coupons`):** suporte a desconto percentual (`percentage`), valor fixo (`fixed`) ou frete grátis (`free_shipping`), valor mínimo, limite de usos e exibição em banners (seeds iniciais: `NATAL15`, `SETUP50` e `FRETENATAL`).
- **Aparência e Campanhas (`/admin/appearance`):** customização ao vivo do tema (`natal`, `black_friday`, `padrao`), barra promocional superior, texto da vitrine, piso de frete grátis e efeito de neve animada.

### Experiência Mobile-First, shadcn/ui & PWA
- **UI System com shadcn/ui (`radix-nova`) + Lucide Icons:** cards, badges, tabs, selects, switches, campos de formulário com validação (`Field`/`FieldError`), `CommandDialog`, `Table`, `RadioGroup` e toasts `Sonner` sincronizados ao tema.
- **Modo Dark** com alternância no cabeçalho/sheet e script anti-flash em `localStorage`.
- **Menu Flutuante Mobile (`< 768px`):** oculto automaticamente em `/login` e `/register`; nas demais rotas fica posicionado acima da área segura de gestos (`env(safe-area-inset-bottom)`), com **Vitrine**, **Pedidos**, **Checkout central em destaque**, **Carrinho** e **Conta** (Bottom Sheet).
- **Animação Fly-to-Cart & PWA:** ficha animada via Web Animations API + `manifest.json`, ícones `192x192` / `512x512`, `sw.js` e fallback `offline.html`.

---

## Stack Principal

- **Backend:** Rust (`laravel-rust` 0.2), ORM/Query Builder, Migrations em Rust, Validação tipada, Auth por sessão, Policies e Testes HTTP/Inertia.
- **Banco de Dados:** MySQL 8.4 (via Docker Compose na porta `3308`).
- **Frontend:** Inertia React v3, React 19, TypeScript, **shadcn/ui (`radix-nova`)**, Lucide Icons, Tailwind CSS v4 e Vite+ (`vp`).

---

## Como rodar localmente

### 1. Subir o MySQL 8.4
```bash
docker compose up -d
```

### 2. Configurar ambiente e dependências
```bash
cp .env.example .env
npm install
```

Crie também `.env.testing` caso queira isolar os testes automatizados:
```env
DB_CONNECTION=mysql
DATABASE_URL=mysql://loja:secret@127.0.0.1:3308/loja_test
```

### 3. Gerar chave, rodar migrations e popular o banco
```bash
laravel key:generate
laravel migrate
laravel db:seed
```

### 4. Iniciar servidor + Vite
```bash
laravel dev
```

Acesse:
- Loja: **http://localhost:8000**
- Guia Interativo do Ciclo de Vida: **http://localhost:8000/ciclo-de-vida**

### Contas de demonstração (seed)
| Perfil | E-mail | Senha |
| --- | --- | --- |
| **Admin** | `admin@lojarust.com.br` | `password` |
| **Cliente** | `cliente@lojarust.com.br` | `password` |

---

## Testes e Qualidade

```bash
# Backend Rust
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test

# Frontend TypeScript / Vite+
npm run types:check
npm run check
npm run build
```

---

## Licença

MIT — consulte [LICENSE.md](LICENSE.md).
