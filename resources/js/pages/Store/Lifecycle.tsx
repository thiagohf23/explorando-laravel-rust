import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    BookOpenIcon,
    CheckCircle2Icon,
    Code2Icon,
    CpuIcon,
    DatabaseIcon,
    FileCode2Icon,
    LayersIcon,
    LockIcon,
    RouteIcon,
    ServerIcon,
    ShieldCheckIcon,
    SparklesIcon,
    TerminalIcon,
    ZapIcon,
} from 'lucide-react';
import { useState } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StoreLayout from '@/layouts/StoreLayout';

interface Props {
    telemetry: {
        laravelVersion: string;
        activeProducts: number;
        categoriesCount: number;
        badgesCount: number;
        couponsCount: number;
        ordersCount: number;
        searchesCount: number;
    };
}

interface LifecycleStage {
    id: string;
    step: string;
    title: string;
    layer: string;
    file: string;
    laravelEquivalent: string;
    summary: string;
    code: string;
    rustConcepts: { term: string; explanation: string }[];
}

const STAGES: LifecycleStage[] = [
    {
        id: 'boot',
        step: '01',
        title: 'Entrada do binário & Alocador',
        layer: 'Runtime',
        file: 'src/main.rs',
        laravelEquivalent: 'public/index.php + PHP-FPM',
        summary:
            'Diferente do PHP, onde o servidor recria o estado a cada requisição HTTP, em Rust o projeto compila em um único executável nativo que fica residente em memória atendendo conexões concorrentes com Tokio.',
        code: `#[global_allocator]
static GLOBAL: mimalloc::MiMalloc = mimalloc::MiMalloc;

fn main() -> ExitCode {
    app::configure().run()
}`,
        rustConcepts: [
            {
                term: '#[global_allocator]',
                explanation:
                    'Substitui o alocador de memória padrão pelo MiMalloc, otimizado para milhares de pequenas alocações concorrentes em servidores HTTP.',
            },
            {
                term: 'fn main() -> ExitCode',
                explanation:
                    'Ponto de entrada obrigatório de todo binário Rust. Sem ponto e vírgula na última linha, o valor de `app::configure().run()` vira o retorno automático da função.',
            },
        ],
    },
    {
        id: 'app',
        step: '02',
        title: 'Bootstrap da Aplicação',
        layer: 'Foundation',
        file: 'src/app.rs',
        laravelEquivalent: 'bootstrap/app.php',
        summary:
            'Monta o núcleo do Laravel for Rust: embute migrations e schema no próprio binário, configura sessão/autenticação em `User`, registra grupos de rotas e pendura os middlewares globais.',
        code: `pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing.web(routes::web::routes).api(routes::api::routes).health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests));
            });
        })
}`,
        rustConcepts: [
            {
                term: 'Builder Pattern (.with_*)',
                explanation:
                    'Cada método consome e devolve `ApplicationBuilder`, permitindo encadear configurações de forma fluente e verificada em tempo de compilação.',
            },
            {
                term: 'Closures |auth, _| { ... }',
                explanation:
                    'Equivalentes às funções anônimas `fn ($auth) => ...` do PHP. O sublinhado `_` indica um segundo parâmetro que ignoramos propositalmente.',
            },
        ],
    },
    {
        id: 'routing',
        step: '03',
        title: 'Roteamento & Model Binding',
        layer: 'Router',
        file: 'src/routes/web.rs',
        laravelEquivalent: 'routes/web.php',
        summary:
            'Associa verbos HTTP e URLs aos handlers assíncronos. Parâmetros entre chaves como `{product}` ou `{order}` são resolvidos automaticamente no banco via Route Model Binding.',
        code: `route.get("/", catalog::index);
route.get("/products/{product}", catalog::show);

route.middleware(Authenticate).group(|route| {
    route.get("/checkout", checkout::show);
    route.post("/checkout", checkout::store);
});

route.middleware((Authenticate, require_admin)).group(|route| {
    route.get("/admin", admin::dashboard);
});`,
        rustConcepts: [
            {
                term: 'route: &mut Router',
                explanation:
                    'O `&mut` significa empréstimo mutável (mutable borrow): a função pode registrar novas rotas dentro do mesmo `Router` sem copiar nem tomar posse dele.',
            },
            {
                term: 'Tupla de middlewares (A, B)',
                explanation:
                    'No Rust, uma tupla `(Authenticate, require_admin)` funciona como um array fixo heterogêneo para encadear middlewares na rota.',
            },
        ],
    },
    {
        id: 'middleware',
        step: '04',
        title: 'Middlewares & Props Globais Inertia',
        layer: 'Middleware',
        file: 'src/http/middleware/handle_inertia_requests.rs',
        laravelEquivalent: 'HandleInertiaRequests.php + AdminMiddleware.php',
        summary:
            'Antes de chegar ao controller/handler, os middlewares rodam em cadeia. `HandleInertiaRequests` injeta usuário autenticado, total de itens do carrinho, tema Natal/Black Friday e toasts em TODAS as páginas React.',
        code: `impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let cart_count = actions::cart::count_units(user.as_ref(), session).await?;
        let store_settings = StoreSetting::current().await?;

        Ok(props! {
            auth => json!({ "user": user }),
            cartCount => cart_count,
            storeSettings => store_settings,
        })
    }
}`,
        rustConcepts: [
            {
                term: 'impl Trait for Struct',
                explanation:
                    'No PHP seria `class HandleInertiaRequests implements Middleware`. No Rust, dados (`struct`) e contratos (`trait`) ficam sempre em blocos separados.',
            },
            {
                term: 'Option<User>',
                explanation:
                    'Rust não possui `null`. Ou há `Some(user)` (visitante autenticado) ou `None` (visitante anônimo), obrigando você a tratar o caso vazio.',
            },
        ],
    },
    {
        id: 'handler',
        step: '05',
        title: 'Handler, Extratores & Validação',
        layer: 'HTTP Controller',
        file: 'src/http/handlers/checkout.rs',
        laravelEquivalent: 'Controller + FormRequest',
        summary:
            'Handlers são funções `async` cujos parâmetros declaram o que a rota precisa: `Authenticated<User>` garante login, `Valid<Input>` valida como um `FormRequest`, e `Query<Filters>` lê `?q=...`.',
        code: `#[laravel::input]
#[validate(authenticated)]
pub struct CheckoutInput {
    #[validate(required, min_value(1))]
    pub address_id: u64,
    #[validate(required, one_of("pac", "sedex", "pickup"))]
    pub shipping_method: String,
    #[validate(required, one_of("pix", "credit_card", "boleto"))]
    pub payment_method: String,
}`,
        rustConcepts: [
            {
                term: 'Valid<CheckoutInput>',
                explanation:
                    'Se os dados JSON/form falharem nas regras `#[validate(...)]`, o framework aborta automaticamente e devolve erros 422 no `form.errors` do React.',
            },
            {
                term: 'Authenticated<User>',
                explanation:
                    'Extrator tipado que garante que o usuário existe dentro do handler; você nunca precisa checar `if (!$user)` manualmente.',
            },
        ],
    },
    {
        id: 'action',
        step: '06',
        title: 'Action & Transação Atômica no MySQL',
        layer: 'Domain / Action',
        file: 'src/actions/checkout.rs',
        laravelEquivalent: 'DB::transaction() + Actions',
        summary:
            'Regras críticas ficam isoladas em `src/actions/`. No checkout, `db::transaction` abre transação MySQL, trava linhas de produto/cupom com `lock_for_update()` e faz cálculos monetários sem imprecisão de ponto flutuante.',
        code: `db::transaction(async move |_| {
    let product: LockedProduct = db::table("products")
        .filter(col("id").eq(product_id))
        .lock_for_update()
        .first()
        .await?
        .or_abort(404)?;

    if product.stock < quantity {
        invalid!(cart => "Estoque insuficiente.");
    }
    db::table("products").filter(col("id").eq(product_id)).decrement("stock", quantity).await?;
    Ok(order)
}).await`,
        rustConcepts: [
            {
                term: 'Decimal em vez de f64',
                explanation:
                    'Preços usam `laravel::numeric::Decimal` (`0.10 + 0.20 == 0.30` exato) em vez de floats binários, evitando erros de centavos.',
            },
            {
                term: 'Operador .await?',
                explanation:
                    '`.await` espera a query assíncrona no MySQL; `?` faz rollback automático da transação e retorna erro HTTP caso algo falhe.',
            },
        ],
    },
    {
        id: 'models',
        step: '07',
        title: 'Models, Enums, Policies & Migrations',
        layer: 'ORM / Data',
        file: 'src/models/order.rs',
        laravelEquivalent: 'Eloquent Model + Policy + Migration',
        summary:
            'A macro `#[model]` gera query builder tipado (`Order::query().filter(...).with(Order::items)`), relacionamentos (`#[has_many]`, `#[belongs_to]`), autorização com `#[policy]` e fábricas para testes.',
        code: `#[model]
pub struct Order {
    pub id: u64,
    pub status: OrderStatus,
    pub payment_method: PaymentMethod,
    pub total: Decimal,
    #[has_many]
    pub items: HasMany<OrderItem>,
}

#[policy]
impl OrderPolicy {
    pub fn view(user: &User, order: &Order) -> bool {
        user.id == order.user_id
    }
}`,
        rustConcepts: [
            {
                term: 'Enums tipados (OrderStatus)',
                explanation:
                    'Em vez de strings soltas sujeitas a erro de digitação, status e métodos de pagamento são enums checados pelo compilador.',
            },
            {
                term: 'Ownership & Referências (&User)',
                explanation:
                    '`OrderPolicy::view(user: &User, order: &Order)` só lê os objetos emprestados por referência (`&`), sem duplicá-los na memória.',
            },
        ],
    },
    {
        id: 'inertia',
        step: '08',
        title: 'Ponte Inertia -> React 19 & shadcn/ui',
        layer: 'Frontend',
        file: 'resources/js/app.tsx',
        laravelEquivalent: 'resources/views/app.blade.php + app.tsx',
        summary:
            'Na primeira visita, o Rust injeta JSON inicial em `app.html` e o React hidrata a página. Nas navegações com `<Link>` ou `router.post()`, o servidor responde apenas JSON e o Inertia troca o componente instantaneamente sem recarregar a página.',
        code: `// Backend Rust (src/http/handlers/lifecycle.rs)
Ok(inertia::render("Store/Lifecycle", props! { telemetry }))

// Frontend React (resources/js/app.tsx + pages/Store/Lifecycle.tsx)
void createInertiaApp({ serverHead: true, progress: { color: '#F53003' } });`,
        rustConcepts: [
            {
                term: 'Contrato tipado Server -> UI',
                explanation:
                    'O nome `"Store/Lifecycle"` mapeia exatamente para `resources/js/pages/Store/Lifecycle.tsx`, recebendo `telemetry` como prop React.',
            },
            {
                term: 'Vite + HMR em Rust',
                explanation:
                    'Em desenvolvimento (`laravel dev`), o servidor Rust serve HTML/API na porta 8000 enquanto o Vite compila TSX/Tailwind v4 na porta 5173.',
            },
        ],
    },
];

const LARAVEL_RUST_MAP = [
    {
        concept: 'Bootstrap da aplicação',
        laravel: 'bootstrap/app.php',
        rust: 'src/app.rs (Application::configure())',
        notes: 'Configura auth, migrations embutidas, rotas e middlewares em cadeia.',
    },
    {
        concept: 'Autoloading PSR-4 / Namespaces',
        laravel: 'composer.json + namespace App\\...',
        rust: 'src/lib.rs + mod.rs (mod / pub mod)',
        notes: 'Em Rust cada arquivo/pasta só existe se declarado explicitamente com `mod`.',
    },
    {
        concept: 'Rotas Web / API',
        laravel: 'routes/web.php e routes/api.php',
        rust: 'src/routes/web.rs e src/routes/api.rs',
        notes: 'Usa `route.get(...)`, grupos de middleware e `{product}` via `route_key`.',
    },
    {
        concept: 'Controllers',
        laravel: 'app/Http/Controllers/*Controller.php',
        rust: 'src/http/handlers/*.rs',
        notes: 'Funções assíncronas simples sem precisar herdar de classe base.',
    },
    {
        concept: 'FormRequest / Validação',
        laravel: 'app/Http/Requests/*Request.php',
        rust: '#[laravel::input] + Valid<T>',
        notes: 'Deserializa JSON/form, transforma strings e devolve erro 422 automático.',
    },
    {
        concept: 'Middleware Inertia & Auth',
        laravel: 'HandleInertiaRequests::share()',
        rust: 'src/http/middleware/handle_inertia_requests.rs',
        notes: 'Injeta `auth.user`, `cartCount` e `storeSettings` em toda resposta.',
    },
    {
        concept: 'Eloquent ORM',
        laravel: 'Product::where(...)->with(...)->get()',
        rust: 'Product::query().filter(...).with(...).get().await?',
        notes: 'Colunas viram métodos tipados (`Product::is_active.eq(true)`).',
    },
    {
        concept: 'Transações e Lock',
        laravel: 'DB::transaction(fn() => ... ->lockForUpdate())',
        rust: 'db::transaction(async move |_| ... .lock_for_update()).await',
        notes: 'Faz rollback automático caso qualquer operação retorne `Err(...)` com `?`.',
    },
    {
        concept: 'Authorization Policies',
        laravel: 'app/Policies/OrderPolicy.php',
        rust: '#[policy] em src/models/order.rs + user.authorize(...)',
        notes: 'Valida se `user.id == order.user_id` antes de exibir pedido/endereço.',
    },
    {
        concept: 'Nullabilidade',
        laravel: '?User / $user?->name / null',
        rust: 'Option<User> (Some(u) ou None)',
        notes: 'O compilador impede `NullPointerException` antes mesmo de rodar.',
    },
    {
        concept: 'Exceções (try / catch)',
        laravel: 'try { ... } catch (Exception $e)',
        rust: 'laravel::Result<T> + operador ?',
        notes: 'Erros são valores explícitos retornados e propagados com `?`.',
    },
    {
        concept: 'Comandos Artisan',
        laravel: 'php artisan migrate / tinker / queue',
        rust: 'laravel migrate / db:seed / #[command("...")]',
        notes: 'Definidos em `src/console/*.rs` e executados pela CLI `laravel`.',
    },
];

const RUST_ESSENTIALS = [
    {
        badge: 'Memória sem Garbage Collector',
        title: '1. Ownership & Borrowing (`&` vs `move`)',
        description:
            'No PHP ou JavaScript, você passa objetos por referência e o Garbage Collector limpa depois. Em Rust cada valor tem um único dono. Quando você vê `&user`, a função está apenas pegando emprestado para leitura; quando vê `move`, a closure passa a ser dona dos dados (comum dentro de blocos `async`).',
        example: 'actions::cart::load_items(Some(&user), &session).await?',
    },
    {
        badge: 'Zero Null Exceptions',
        title: '2. `Option<T>` no lugar de `null`',
        description:
            'No PHP uma variável pode ser `null` sem aviso e quebrar em produção. Em Rust, campos opcionais do banco ou sessão retornam `Option<T>` (`Some(valor)` ou `None`), obrigando você a usar `if let Some(...)`, `.unwrap_or(...)` ou `.map(...)`.',
        example: 'let coupon_code: Option<String> = session.get("coupon");',
    },
    {
        badge: 'Erros Explícitos',
        title: '3. `Result<T, E>` e o operador `?`',
        description:
            'Operações que podem falhar (query SQL, validação, I/O) retornam `Result`. Colocar `?` ao final de `.await?` significa: "se deu certo, extraia o valor; se deu erro, retorne o erro HTTP imediatamente" — bem mais limpo que blocos `try/catch` aninhados.',
        example: 'let settings = StoreSetting::current().await?;',
    },
    {
        badge: 'Produtividade estilo Laravel',
        title: '4. Macros com `#[...]` e `!...`',
        description:
            'Atributos como `#[model]`, `#[laravel::input]` e `#[middleware]` geram código repetitivo em tempo de compilação. Chamadas terminadas em `!` (`props!`, `create!`, `invalid!`, `update!`) também são macros que transformam sintaxe estilo Laravel em Rust fortemente tipado.',
        example: 'inertia::render("Store/Index", props! { products, categories })',
    },
    {
        badge: 'Concorrência Nativa',
        title: '5. `async fn` e `.await` sem PHP-FPM',
        description:
            'Enquanto o PHP-FPM bloqueia um worker esperando o MySQL responder, funções `async` no Rust liberam a thread imediatamente durante o `.await`, permitindo que poucas threads atendam milhares de requisições simultâneas com baixíssimo consumo de RAM.',
        example: 'pub async fn show() -> laravel::Result<Page>',
    },
    {
        badge: 'Strings & Dinheiro Exato',
        title: '6. `String` vs `&str` e `Decimal`',
        description:
            '`&str` é uma fatia emprestada e imutável de texto literal (`"pix"`); `String` é um texto mutável alocado no heap. Já valores financeiros usam `Decimal` (como `DECIMAL(10,2)` do MySQL) no lugar de `f64` para nunca perder 1 centavo em arredondamentos.',
        example: 'let total = (&subtotal - &discount + &shipping).round(2);',
    },
];

const ROUTE_MAP = [
    { method: 'GET', path: '/', middleware: 'Pública', handler: 'catalog::index', page: 'Store/Index' },
    {
        method: 'GET',
        path: '/products/{product}',
        middleware: 'Pública (route_key=slug)',
        handler: 'catalog::show',
        page: 'Store/Product',
    },
    {
        method: 'GET',
        path: '/ciclo-de-vida',
        middleware: 'Pública',
        handler: 'lifecycle::show',
        page: 'Store/Lifecycle',
    },
    {
        method: 'GET / POST / PATCH / DELETE',
        path: '/cart*',
        middleware: 'Sessão (Visitante ou Logado)',
        handler: 'cart::{index,store,update_item,destroy,...}',
        page: 'Store/Cart',
    },
    {
        method: 'GET / POST',
        path: '/login, /register',
        middleware: 'RedirectIfAuthenticated',
        handler: 'auth::{login,register}',
        page: 'Auth/Login & Register',
    },
    {
        method: 'GET / POST / DELETE',
        path: '/addresses*, /checkout, /orders*',
        middleware: 'Authenticate + Policies',
        handler: 'addresses, checkout, orders',
        page: 'Account/Addresses, Store/Checkout & Orders',
    },
    {
        method: 'GET / POST / PATCH / DELETE',
        path: '/admin*',
        middleware: '(Authenticate, require_admin)',
        handler: 'admin::*',
        page: 'Admin/{Dashboard,Products,Categories,Badges,Orders,Coupons,Appearance}',
    },
    {
        method: 'GET',
        path: '/api/version',
        middleware: 'API JSON pura (sem Inertia)',
        handler: 'src/routes/api.rs',
        page: 'JSON { "laravel": "..." }',
    },
];

export default function Lifecycle({ telemetry }: Props) {
    const [activeStageId, setActiveStageId] = useState<string>(STAGES[0].id);
    const activeStage = STAGES.find((stage) => stage.id === activeStageId) ?? STAGES[0];

    return (
        <StoreLayout>
            <Head title="Ciclo de Vida: Laravel for Rust + React — LojaRust" />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/">
                        <ArrowLeftIcon data-icon="inline-start" />
                        Voltar para a vitrine
                    </Link>
                </Button>

                <Badge variant="outline" className="font-mono text-xs">
                    <TerminalIcon data-icon="inline-start" />
                    laravel-rust v{telemetry.laravelVersion}
                </Badge>
            </div>

            <section className="mb-8 rounded-3xl border bg-card p-6 shadow-xs sm:p-8">
                <div className="flex flex-col gap-3">
                    <div>
                        <Badge className="bg-brand/15 text-brand">
                            <BookOpenIcon data-icon="inline-start" />
                            Guia Interativo de Arquitetura · Para devs Laravel & React
                        </Badge>
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                        Como o Rust + Laravel + React funcionam por trás desta loja
                    </h1>
                    <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                        Esta página foi gerada agora pelo handler{' '}
                        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                            src/http/handlers/lifecycle.rs
                        </code>
                        , consultou o MySQL 8.4 ao vivo e entregou os dados abaixo via Inertia para React + shadcn/ui.
                        Use as abas para explorar etapa por etapa do ciclo de vida.
                    </p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {[
                        { label: 'Produtos ativos', value: telemetry.activeProducts },
                        { label: 'Categorias', value: telemetry.categoriesCount },
                        { label: 'Badges', value: telemetry.badgesCount },
                        { label: 'Cupons', value: telemetry.couponsCount },
                        { label: 'Pedidos MySQL', value: telemetry.ordersCount },
                        { label: 'Termos buscados', value: telemetry.searchesCount },
                    ].map((metric) => (
                        <div key={metric.label} className="rounded-xl border bg-muted/40 px-3.5 py-2.5">
                            <p className="text-[11px] font-medium text-muted-foreground">{metric.label}</p>
                            <p className="mt-0.5 text-xl font-semibold text-foreground tabular-nums">{metric.value}</p>
                        </div>
                    ))}
                </div>
            </section>

            <Tabs defaultValue="pipeline" className="gap-6">
                <TabsList className="flex h-auto flex-wrap justify-start gap-1">
                    <TabsTrigger value="pipeline">
                        <ZapIcon className="size-3.5" />
                        1. Ciclo da Requisição
                    </TabsTrigger>
                    <TabsTrigger value="translator">
                        <LayersIcon className="size-3.5" />
                        2. Tradutor Laravel ↔ Rust
                    </TabsTrigger>
                    <TabsTrigger value="rust">
                        <CpuIcon className="size-3.5" />
                        3. Rust Sem Medo
                    </TabsTrigger>
                    <TabsTrigger value="routes">
                        <RouteIcon className="size-3.5" />
                        4. Mapa de Rotas
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="pipeline">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="flex flex-col gap-2 lg:col-span-5">
                            {STAGES.map((stage) => {
                                const selected = stage.id === activeStage.id;
                                return (
                                    <button
                                        key={stage.id}
                                        type="button"
                                        onClick={() => setActiveStageId(stage.id)}
                                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                                            selected
                                                ? 'border-brand bg-brand/8 ring-1 ring-brand/40'
                                                : 'bg-card hover:bg-muted/50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Badge
                                                variant={selected ? 'default' : 'secondary'}
                                                className={
                                                    selected ? 'bg-brand text-brand-foreground font-mono' : 'font-mono'
                                                }
                                            >
                                                {stage.step}
                                            </Badge>
                                            <div>
                                                <p className="text-sm font-semibold text-foreground">{stage.title}</p>
                                                <p className="font-mono text-[11px] text-muted-foreground">
                                                    {stage.file}
                                                </p>
                                            </div>
                                        </div>
                                        <ArrowRightIcon
                                            className={`size-4 shrink-0 ${
                                                selected ? 'text-brand' : 'text-muted-foreground'
                                            }`}
                                        />
                                    </button>
                                );
                            })}
                        </div>

                        <Card className="shadow-xs lg:col-span-7">
                            <CardHeader>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge className="bg-brand text-brand-foreground font-mono">
                                        Etapa {activeStage.step}
                                    </Badge>
                                    <Badge variant="outline">{activeStage.layer}</Badge>
                                    <Badge variant="secondary" className="font-mono text-xs">
                                        {activeStage.file}
                                    </Badge>
                                </div>
                                <CardTitle className="pt-2 text-xl">{activeStage.title}</CardTitle>
                                <CardDescription className="text-sm leading-relaxed">
                                    {activeStage.summary}
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="flex flex-col gap-5">
                                <Alert className="bg-muted/40">
                                    <ServerIcon className="text-brand" />
                                    <AlertTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                        No Laravel PHP tradicional isso equivale a:
                                    </AlertTitle>
                                    <AlertDescription className="font-mono text-sm font-semibold text-foreground">
                                        {activeStage.laravelEquivalent}
                                    </AlertDescription>
                                </Alert>

                                <div>
                                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        <Code2Icon className="size-3.5" />
                                        Trecho real do projeto
                                    </p>
                                    <pre className="overflow-x-auto rounded-xl border bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100">
                                        <code>{activeStage.code}</code>
                                    </pre>
                                </div>

                                <Separator />

                                <div className="flex flex-col gap-3">
                                    <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        <SparklesIcon className="size-3.5 text-brand" />O que observar em Rust aqui
                                    </p>
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {activeStage.rustConcepts.map((item) => (
                                            <div key={item.term} className="rounded-xl border bg-muted/30 p-3.5">
                                                <p className="font-mono text-xs font-bold text-brand">{item.term}</p>
                                                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                                                    {item.explanation}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="translator">
                    <Card className="shadow-xs">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <FileCode2Icon className="size-5 text-brand" />
                                Dicionário Laravel (PHP) ↔ Laravel for Rust
                            </CardTitle>
                            <CardDescription>
                                Se você já domina Laravel no PHP, quase tudo tem um equivalente direto em Rust com
                                checagem de tipos em tempo de compilação.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Conceito</TableHead>
                                        <TableHead>Laravel (PHP)</TableHead>
                                        <TableHead>Laravel for Rust (neste repo)</TableHead>
                                        <TableHead>Como funciona</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {LARAVEL_RUST_MAP.map((row) => (
                                        <TableRow key={row.concept}>
                                            <TableCell className="whitespace-normal font-medium text-foreground">
                                                {row.concept}
                                            </TableCell>
                                            <TableCell className="whitespace-normal font-mono text-xs text-muted-foreground">
                                                {row.laravel}
                                            </TableCell>
                                            <TableCell className="whitespace-normal font-mono text-xs font-semibold text-brand">
                                                {row.rust}
                                            </TableCell>
                                            <TableCell className="whitespace-normal text-xs text-muted-foreground">
                                                {row.notes}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="rust">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {RUST_ESSENTIALS.map((item) => (
                            <Card key={item.title} className="shadow-xs">
                                <CardHeader>
                                    <div>
                                        <Badge variant="secondary" className="text-[11px]">
                                            {item.badge}
                                        </Badge>
                                    </div>
                                    <CardTitle className="pt-1 text-base">{item.title}</CardTitle>
                                    <CardDescription className="text-xs leading-relaxed">
                                        {item.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <pre className="overflow-x-auto rounded-lg border bg-muted/50 px-3 py-2 font-mono text-xs text-foreground">
                                        <code>{item.example}</code>
                                    </pre>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="routes">
                    <Card className="shadow-xs">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <RouteIcon className="size-5 text-brand" />
                                Mapa Completo de Rotas e Fluxos
                            </CardTitle>
                            <CardDescription>
                                Todas as rotas registradas em <code className="font-mono">src/routes/web.rs</code> e{' '}
                                <code className="font-mono">src/routes/api.rs</code>, seus middlewares e os componentes
                                React renderizados pelo Inertia.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-5">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Verbo</TableHead>
                                        <TableHead>Rota</TableHead>
                                        <TableHead>Middleware / Acesso</TableHead>
                                        <TableHead>Handler Rust</TableHead>
                                        <TableHead>Página React</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {ROUTE_MAP.map((route) => (
                                        <TableRow key={route.path}>
                                            <TableCell className="font-mono text-xs font-bold text-foreground">
                                                {route.method}
                                            </TableCell>
                                            <TableCell className="font-mono text-xs text-brand">{route.path}</TableCell>
                                            <TableCell className="whitespace-normal text-xs text-muted-foreground">
                                                {route.middleware}
                                            </TableCell>
                                            <TableCell className="whitespace-normal font-mono text-xs text-foreground">
                                                {route.handler}
                                            </TableCell>
                                            <TableCell className="whitespace-normal font-mono text-xs text-muted-foreground">
                                                {route.page}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div className="flex items-start gap-2.5 rounded-xl border bg-muted/30 p-3.5 text-xs">
                                    <DatabaseIcon className="mt-0.5 size-4 shrink-0 text-brand" />
                                    <div>
                                        <p className="font-semibold text-foreground">Migrations em Rust</p>
                                        <p className="mt-0.5 text-muted-foreground">
                                            Ficam em <code className="font-mono">database/migrations/*.rs</code> e são
                                            embutidas no binário em <code className="font-mono">src/app.rs</code>.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 rounded-xl border bg-muted/30 p-3.5 text-xs">
                                    <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
                                    <div>
                                        <p className="font-semibold text-foreground">Policies & Guard Admin</p>
                                        <p className="mt-0.5 text-muted-foreground">
                                            Pedidos/endereços usam <code className="font-mono">#[policy]</code>;
                                            <code className="font-mono"> /admin*</code> exige{' '}
                                            <code className="font-mono">require_admin</code>.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 rounded-xl border bg-muted/30 p-3.5 text-xs">
                                    <LockIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    <div>
                                        <p className="font-semibold text-foreground">CSRF & Testes Reais</p>
                                        <p className="mt-0.5 text-muted-foreground">
                                            CSRF automático em rotas web; 19 testes de integração em{' '}
                                            <code className="font-mono">tests/*.rs</code> rodam contra MySQL real.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <Alert className="mt-8 border-success/30 bg-success/10">
                <CheckCircle2Icon className="text-success" />
                <AlertTitle>Quer ler os arquivos originais com comentários linha a linha?</AlertTitle>
                <AlertDescription>
                    Abra o <code className="font-mono font-semibold">README.md</code> na raiz do projeto: ele traz um
                    índice clicável que abre cada arquivo Rust e React comentado diretamente no seu editor ou no GitHub.
                </AlertDescription>
            </Alert>
        </StoreLayout>
    );
}
