import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArmchairIcon,
    ArrowRightIcon,
    CpuIcon,
    FlameIcon,
    LayersIcon,
    PackageSearchIcon,
    SearchIcon,
    SlidersHorizontalIcon,
    SparklesIcon,
    TagIcon,
    TreePineIcon,
    XIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import CouponBanners from '@/components/CouponBanners';
import ProductCard from '@/components/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from '@/components/ui/command';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import StoreLayout from '@/layouts/StoreLayout';
import { triggerFlyToCart } from '@/lib/flyToCart';
import { formatBRL } from '@/lib/format';
import type { Badge as StoreBadge, Category, Coupon, Product, SearchTerm, SharedPageProps } from '@/types/store';

interface FilterState {
    q: string;
    category: string;
    electronic: string;
    badge: string;
    sort: string;
    in_stock: boolean;
}

interface Props {
    products: Product[];
    categories: Category[];
    badges: StoreBadge[];
    bestSellers: Product[];
    topSearchTerms: SearchTerm[];
    suggestions: Product[];
    counts: {
        total: number;
        electronic: number;
        non_electronic: number;
        in_stock: number;
    };
    bannerCoupons: Coupon[];
    filters: FilterState;
    savedCep: string | null;
    appliedCouponCode: string | null;
}

const SORT_LABELS: Record<string, string> = {
    relevance: 'Relevância',
    best_sellers: 'Mais vendidos',
    most_searched: 'Mais buscados',
    price_asc: 'Menor preço',
    price_desc: 'Maior preço',
    newest: 'Novidades',
};

function formatBadgeLabel(badge: StoreBadge): string {
    const prefix = badge.icon ? `${badge.icon} ` : '';
    return `${prefix}${badge.name} (${badge.products_count ?? 0})`;
}

export default function Index({
    products,
    categories,
    badges,
    bestSellers,
    topSearchTerms,
    suggestions,
    counts,
    bannerCoupons,
    filters,
    savedCep,
    appliedCouponCode,
}: Props) {
    const { storeSettings } = usePage<SharedPageProps>().props;
    const [search, setSearch] = useState(filters.q ?? '');
    const [justAddedId, setJustAddedId] = useState<number | null>(null);
    const [commandOpen, setCommandOpen] = useState(false);
    const [catalogTab, setCatalogTab] = useState<'all' | 'best_sellers'>('all');

    const themePreset = storeSettings?.theme_preset ?? 'natal';

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setCommandOpen((open) => !open);
            }
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const commandProducts = useMemo(() => {
        const seen = new Set<number>();
        return [...products, ...bestSellers, ...suggestions].filter((item) => {
            if (seen.has(item.id)) return false;
            seen.add(item.id);
            return true;
        });
    }, [products, bestSellers, suggestions]);

    function applyFilters(patch: Partial<FilterState>) {
        const next: FilterState = { ...filters, q: search, ...patch };
        router.get(
            '/',
            {
                q: next.q || undefined,
                category: next.category || undefined,
                electronic: next.electronic || undefined,
                badge: next.badge || undefined,
                sort: next.sort && next.sort !== 'relevance' ? next.sort : undefined,
                in_stock: next.in_stock ? '1' : undefined,
            },
            { preserveState: true, replace: true },
        );
    }

    function resetAllFilters() {
        setSearch('');
        setCatalogTab('all');
        applyFilters({
            q: '',
            category: '',
            electronic: '',
            badge: '',
            sort: 'relevance',
            in_stock: false,
        });
    }

    function addToCart(product: Product, sourceEl: HTMLElement) {
        triggerFlyToCart(sourceEl, product.category_icon ?? '🛍️');
        setJustAddedId(product.id);
        router.post(
            '/cart/items',
            { product_id: product.id, quantity: 1 },
            {
                preserveScroll: true,
                onFinish: () => {
                    window.setTimeout(() => setJustAddedId((curr) => (curr === product.id ? null : curr)), 1200);
                },
            },
        );
    }

    const hasActiveFilter = Boolean(
        filters.q ||
        filters.category ||
        filters.electronic ||
        filters.badge ||
        (filters.sort && filters.sort !== 'relevance') ||
        filters.in_stock,
    );

    const selectedCategory = useMemo(
        () =>
            categories.find(
                (category) =>
                    category.name.toLowerCase() === filters.category.toLowerCase() ||
                    category.slug.toLowerCase() === filters.category.toLowerCase(),
            ) ?? null,
        [categories, filters.category],
    );

    const selectedBadge = useMemo(
        () => badges.find((badge) => badge.name.toLowerCase() === filters.badge.toLowerCase()) ?? null,
        [badges, filters.badge],
    );

    const heroThemeClass =
        themePreset === 'natal'
            ? 'border-red-200/80 bg-gradient-to-br from-red-50 via-card to-emerald-50/70 dark:border-red-900/60 dark:from-red-950/40 dark:via-card dark:to-emerald-950/35'
            : themePreset === 'black_friday'
              ? 'border-amber-300/60 bg-gradient-to-br from-zinc-950 via-zinc-900 to-amber-950 text-white dark:border-amber-700/50'
              : 'border-border bg-card';

    const heroTitleClass = themePreset === 'black_friday' ? 'text-white' : 'text-foreground';
    const heroSubtitleClass = themePreset === 'black_friday' ? 'text-zinc-300' : 'text-muted-foreground';

    return (
        <StoreLayout>
            <Head title="LojaRust — Setup & Tecnologia" />

            <CommandDialog
                open={commandOpen}
                onOpenChange={setCommandOpen}
                title="Busca rápida no catálogo"
                description="Encontre produtos, categorias ou termos populares com atalho de teclado."
            >
                <Command>
                    <CommandInput placeholder="Buscar produto, categoria ou termo..." />
                    <CommandList>
                        <CommandEmpty>Nenhum item correspondente no catálogo carregado.</CommandEmpty>
                        <CommandGroup heading="Produtos">
                            {commandProducts.slice(0, 8).map((item) => (
                                <CommandItem
                                    key={`cmd-prod-${item.id}`}
                                    value={`${item.name} ${item.category} ${item.badge ?? ''}`}
                                    onSelect={() => {
                                        setCommandOpen(false);
                                        router.visit(`/products/${item.slug}`);
                                    }}
                                >
                                    <PackageSearchIcon className="text-muted-foreground" />
                                    <span className="truncate font-medium">{item.name}</span>
                                    <CommandShortcut>{formatBRL(item.price)}</CommandShortcut>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup heading="Categorias">
                            {categories.map((cat) => (
                                <CommandItem
                                    key={`cmd-cat-${cat.id}`}
                                    value={`${cat.name} ${cat.badge_label ?? ''}`}
                                    onSelect={() => {
                                        setCommandOpen(false);
                                        applyFilters({ category: cat.name });
                                    }}
                                >
                                    <LayersIcon className="text-muted-foreground" />
                                    <span>{cat.name}</span>
                                    <CommandShortcut>{cat.is_electronic ? 'Eletrônico' : 'Setup'}</CommandShortcut>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                        {topSearchTerms.length > 0 && (
                            <>
                                <CommandSeparator />
                                <CommandGroup heading="Mais buscados">
                                    {topSearchTerms.map((term) => (
                                        <CommandItem
                                            key={`cmd-term-${term.id}`}
                                            value={term.term}
                                            onSelect={() => {
                                                setCommandOpen(false);
                                                setSearch(term.term);
                                                applyFilters({ q: term.term });
                                            }}
                                        >
                                            <SearchIcon className="text-muted-foreground" />
                                            <span>{term.term}</span>
                                            <CommandShortcut>{term.hits_count}x</CommandShortcut>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </>
                        )}
                    </CommandList>
                </Command>
            </CommandDialog>

            <section className={`mb-8 rounded-3xl border p-6 shadow-xs transition sm:p-8 ${heroThemeClass}`}>
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div className="flex flex-col gap-3">
                        <div>
                            <Badge className="bg-brand/15 text-brand dark:bg-brand/25 dark:text-red-200">
                                {themePreset === 'natal' ? (
                                    <TreePineIcon data-icon="inline-start" />
                                ) : themePreset === 'black_friday' ? (
                                    <FlameIcon data-icon="inline-start" />
                                ) : (
                                    <SparklesIcon data-icon="inline-start" />
                                )}
                                <span>{storeSettings?.hero_badge ?? 'Especial de Natal · Tech 2026'}</span>
                                <span aria-hidden="true" className="opacity-60">
                                    ·
                                </span>
                                <span className="tabular-nums">
                                    {counts.total} {counts.total === 1 ? 'produto' : 'produtos'}
                                </span>
                            </Badge>
                        </div>

                        <h1 className={`text-3xl font-semibold tracking-tight sm:text-4xl ${heroTitleClass}`}>
                            {storeSettings?.hero_title ?? 'Hardware & Setup de Alta Performance'}
                        </h1>

                        <p className={`max-w-xl text-sm leading-relaxed ${heroSubtitleClass}`}>
                            {storeSettings?.hero_subtitle}{' '}
                            <span className="font-medium">
                                Frete grátis no PAC acima de {formatBRL(storeSettings?.free_shipping_threshold ?? 299)}.
                            </span>
                            {savedCep ? ` · CEP simulado: ${savedCep}` : ''}
                        </p>
                    </div>

                    <div className="flex w-full max-w-md flex-col gap-2">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilters({ q: search });
                            }}
                            className="flex w-full gap-2"
                        >
                            <InputGroup className="h-10 bg-background">
                                <InputGroupAddon align="inline-start">
                                    <SearchIcon />
                                </InputGroupAddon>
                                <InputGroupInput
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Buscar teclado, monitor, SSD, suporte..."
                                />
                                {search && (
                                    <InputGroupAddon align="inline-end">
                                        <InputGroupButton
                                            size="icon-xs"
                                            aria-label="Limpar termo de busca"
                                            onClick={() => {
                                                setSearch('');
                                                if (filters.q) applyFilters({ q: '' });
                                            }}
                                        >
                                            <XIcon />
                                        </InputGroupButton>
                                    </InputGroupAddon>
                                )}
                            </InputGroup>
                            <Button type="submit" size="lg">
                                Buscar
                            </Button>
                        </form>

                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
                            <button
                                type="button"
                                onClick={() => setCommandOpen(true)}
                                className={`inline-flex items-center gap-1.5 transition hover:underline ${
                                    themePreset === 'black_friday'
                                        ? 'text-zinc-300 hover:text-white'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <SearchIcon className="size-3.5" />
                                <span>Busca rápida</span>
                                <kbd className="rounded border bg-background/80 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                                    ⌘K
                                </kbd>
                            </button>

                            {topSearchTerms.length > 0 && (
                                <div
                                    className={`flex flex-wrap items-center gap-1.5 ${
                                        themePreset === 'black_friday' ? 'text-zinc-400' : 'text-muted-foreground'
                                    }`}
                                >
                                    <span>Em alta:</span>
                                    {topSearchTerms.slice(0, 3).map((item, idx) => (
                                        <span key={item.id} className="inline-flex items-center gap-1.5">
                                            {idx > 0 && <span aria-hidden="true">·</span>}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSearch(item.term);
                                                    applyFilters({ q: item.term });
                                                }}
                                                className={`underline-offset-4 transition hover:underline ${
                                                    themePreset === 'black_friday'
                                                        ? 'hover:text-white'
                                                        : 'hover:text-foreground'
                                                }`}
                                            >
                                                {item.term}
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <CouponBanners coupons={bannerCoupons} appliedCode={appliedCouponCode} themePreset={themePreset} />

            <div className="mb-8 flex flex-col gap-3">
                {categories.length > 0 && (
                    <nav
                        aria-label="Categorias do catálogo"
                        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1"
                    >
                        <Button
                            type="button"
                            size="sm"
                            variant={!filters.category ? 'default' : 'ghost'}
                            onClick={() => applyFilters({ category: '' })}
                            className="shrink-0 rounded-full"
                        >
                            Todas
                        </Button>
                        {categories.map((category) => {
                            const isSelected =
                                filters.category.toLowerCase() === category.name.toLowerCase() ||
                                filters.category.toLowerCase() === category.slug.toLowerCase();
                            return (
                                <Button
                                    key={`${category.id}-${category.slug}`}
                                    type="button"
                                    size="sm"
                                    variant={isSelected ? 'default' : 'ghost'}
                                    onClick={() => applyFilters({ category: isSelected ? '' : category.name })}
                                    className={
                                        isSelected
                                            ? 'shrink-0 rounded-full'
                                            : 'shrink-0 rounded-full text-muted-foreground hover:text-foreground'
                                    }
                                >
                                    <span>{category.icon}</span>
                                    <span>{category.name}</span>
                                </Button>
                            );
                        })}
                    </nav>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-y py-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <ToggleGroup
                            type="single"
                            variant="outline"
                            size="sm"
                            spacing={0}
                            value={filters.electronic || 'all'}
                            onValueChange={(value) => {
                                if (!value) return;
                                applyFilters({ electronic: value === 'all' ? '' : value });
                            }}
                            aria-label="Filtrar por tipo de produto"
                            className="bg-background"
                        >
                            <ToggleGroupItem
                                value="all"
                                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                            >
                                Todos
                            </ToggleGroupItem>
                            <ToggleGroupItem
                                value="electronic"
                                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                            >
                                <CpuIcon data-icon="inline-start" />
                                Eletrônicos
                            </ToggleGroupItem>
                            <ToggleGroupItem
                                value="non_electronic"
                                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                            >
                                <ArmchairIcon data-icon="inline-start" />
                                Não eletrônicos
                            </ToggleGroupItem>
                        </ToggleGroup>

                        {badges.length > 0 && (
                            <Select
                                value={selectedBadge ? selectedBadge.name : 'all'}
                                onValueChange={(value) => applyFilters({ badge: value === 'all' ? '' : value })}
                            >
                                <SelectTrigger className="w-52 bg-background" size="sm" aria-label="Filtrar por selo">
                                    <TagIcon className="size-3.5 text-muted-foreground" />
                                    <SelectValue placeholder={`Selo: Todos (${counts.total})`}>
                                        {selectedBadge
                                            ? formatBadgeLabel(selectedBadge)
                                            : `Selo: Todos (${counts.total})`}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">Todos os selos ({counts.total})</SelectItem>
                                        {badges.map((badge) => (
                                            <SelectItem key={badge.id} value={badge.name}>
                                                {formatBadgeLabel(badge)}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        )}

                        <Field orientation="horizontal" className="w-auto">
                            <Checkbox
                                id="filter-in-stock"
                                checked={filters.in_stock}
                                onCheckedChange={(checked) => applyFilters({ in_stock: Boolean(checked) })}
                            />
                            <FieldLabel htmlFor="filter-in-stock" className="text-xs font-medium">
                                Em estoque ({counts.in_stock})
                            </FieldLabel>
                        </Field>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {hasActiveFilter && (
                            <Button type="button" variant="ghost" size="sm" onClick={resetAllFilters}>
                                <XIcon data-icon="inline-start" />
                                Limpar filtros
                            </Button>
                        )}

                        <Select
                            value={filters.sort || 'relevance'}
                            onValueChange={(value) => applyFilters({ sort: value })}
                        >
                            <SelectTrigger className="w-44 bg-background" size="sm" aria-label="Ordenar catálogo">
                                <SlidersHorizontalIcon className="size-3.5 text-muted-foreground" />
                                <SelectValue placeholder="Ordenar catálogo">
                                    {SORT_LABELS[filters.sort || 'relevance']}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="relevance">Ordenar: Relevância</SelectItem>
                                    <SelectItem value="best_sellers">Mais vendidos</SelectItem>
                                    <SelectItem value="most_searched">Mais buscados</SelectItem>
                                    <SelectItem value="price_asc">Menor preço</SelectItem>
                                    <SelectItem value="price_desc">Maior preço</SelectItem>
                                    <SelectItem value="newest">Novidades</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {!hasActiveFilter && bestSellers.length > 0 && (
                <section className="mb-10">
                    <div className="mb-4 flex items-center justify-between gap-2">
                        <div>
                            <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                                <FlameIcon className="size-5 text-warning" />
                                Mais Vendidos da Loja
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Ranking calculado em tempo real pelos pedidos confirmados no MySQL.
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="link"
                            size="sm"
                            className="text-brand"
                            onClick={() => applyFilters({ sort: 'best_sellers' })}
                        >
                            Ordenar por mais vendidos
                            <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {bestSellers.slice(0, 3).map((product) => (
                            <ProductCard
                                key={`best-${product.id}`}
                                product={product}
                                wasAdded={justAddedId === product.id}
                                onAddToCart={addToCart}
                            />
                        ))}
                    </div>
                </section>
            )}

            <Tabs
                value={catalogTab}
                onValueChange={(value) => setCatalogTab(value as 'all' | 'best_sellers')}
                className="gap-4"
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">
                                {hasActiveFilter
                                    ? `Resultados (${products.length})`
                                    : `Catálogo Completo (${products.length})`}
                            </h2>
                            {selectedCategory && (selectedCategory.badge_label || selectedCategory.description) && (
                                <p className="text-xs text-muted-foreground">
                                    {selectedCategory.name}
                                    {selectedCategory.badge_label ? ` · ${selectedCategory.badge_label}` : ''}
                                    {selectedCategory.description ? ` — ${selectedCategory.description}` : ''}
                                </p>
                            )}
                        </div>
                        {!hasActiveFilter && bestSellers.length > 0 && (
                            <TabsList>
                                <TabsTrigger value="all">Todos ({products.length})</TabsTrigger>
                                <TabsTrigger value="best_sellers">
                                    <FlameIcon className="size-3.5 text-warning" />
                                    Top Vendas ({bestSellers.length})
                                </TabsTrigger>
                            </TabsList>
                        )}
                    </div>

                    {hasActiveFilter && (
                        <Button type="button" variant="link" size="sm" className="text-brand" onClick={resetAllFilters}>
                            Limpar todos os filtros
                        </Button>
                    )}
                </div>

                <TabsContent value="all">
                    {products.length === 0 ? (
                        <div className="flex flex-col gap-8">
                            <Empty className="border bg-card">
                                <EmptyHeader>
                                    <EmptyMedia variant="icon">
                                        <PackageSearchIcon />
                                    </EmptyMedia>
                                    <EmptyTitle>Nenhum produto encontrado</EmptyTitle>
                                    <EmptyDescription>
                                        Não encontramos itens para essa combinação de busca e filtros.
                                    </EmptyDescription>
                                </EmptyHeader>
                                <EmptyContent>
                                    <Button type="button" variant="outline" onClick={resetAllFilters}>
                                        Limpar filtros
                                    </Button>
                                </EmptyContent>
                            </Empty>

                            {suggestions.length > 0 && (
                                <section>
                                    <h3 className="mb-4 text-base font-semibold text-foreground">
                                        Sugestões que podem te interessar
                                    </h3>
                                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {suggestions.map((product) => (
                                            <ProductCard
                                                key={`sug-${product.id}`}
                                                product={product}
                                                wasAdded={justAddedId === product.id}
                                                onAddToCart={addToCart}
                                            />
                                        ))}
                                    </div>
                                </section>
                            )}
                        </div>
                    ) : (
                        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {products.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    wasAdded={justAddedId === product.id}
                                    onAddToCart={addToCart}
                                />
                            ))}
                        </section>
                    )}
                </TabsContent>

                <TabsContent value="best_sellers">
                    <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {bestSellers.map((product) => (
                            <ProductCard
                                key={`tab-best-${product.id}`}
                                product={product}
                                wasAdded={justAddedId === product.id}
                                onAddToCart={addToCart}
                            />
                        ))}
                    </section>
                </TabsContent>
            </Tabs>

            <Link href="/cart" className="sr-only">
                Ir para o carrinho
            </Link>
        </StoreLayout>
    );
}
