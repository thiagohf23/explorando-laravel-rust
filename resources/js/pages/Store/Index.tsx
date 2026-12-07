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
import { Card, CardContent } from '@/components/ui/card';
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
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import StoreLayout from '@/layouts/StoreLayout';
import { triggerFlyToCart } from '@/lib/flyToCart';
import { formatBRL, tokenBadgeClass } from '@/lib/format';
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
                                {storeSettings?.hero_badge ?? 'Especial de Natal · Tech 2026'}
                            </Badge>
                        </div>

                        <h1 className={`text-3xl font-semibold tracking-tight sm:text-4xl ${heroTitleClass}`}>
                            {storeSettings?.hero_title ?? 'Hardware & Setup de Alta Performance'}
                        </h1>

                        <p className={`max-w-2xl text-sm leading-relaxed ${heroSubtitleClass}`}>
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

                        <div className="flex items-center justify-between text-xs">
                            <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                className={
                                    themePreset === 'black_friday'
                                        ? 'text-zinc-300 hover:text-white'
                                        : 'text-muted-foreground'
                                }
                                onClick={() => setCommandOpen(true)}
                            >
                                <SearchIcon data-icon="inline-start" />
                                Busca rápida no catálogo (⌘K)
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                    <ToggleGroup
                        type="single"
                        variant="outline"
                        spacing={2}
                        value={filters.electronic || 'all'}
                        onValueChange={(value) => {
                            if (!value) return;
                            applyFilters({ electronic: value === 'all' ? '' : value });
                        }}
                        aria-label="Filtrar por tipo de produto"
                    >
                        <ToggleGroupItem
                            value="all"
                            className="bg-background/90 data-[state=on]:border-brand data-[state=on]:bg-brand data-[state=on]:text-brand-foreground"
                        >
                            Todos ({counts.total})
                        </ToggleGroupItem>
                        <ToggleGroupItem
                            value="electronic"
                            className="bg-background/90 data-[state=on]:border-brand data-[state=on]:bg-brand data-[state=on]:text-brand-foreground"
                        >
                            <CpuIcon data-icon="inline-start" />
                            Eletrônicos ({counts.electronic})
                        </ToggleGroupItem>
                        <ToggleGroupItem
                            value="non_electronic"
                            className="bg-background/90 data-[state=on]:border-brand data-[state=on]:bg-brand data-[state=on]:text-brand-foreground"
                        >
                            <ArmchairIcon data-icon="inline-start" />
                            Não eletrônicos ({counts.non_electronic})
                        </ToggleGroupItem>
                    </ToggleGroup>
                </div>

                <div className="no-scrollbar -mx-1 mt-4 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                    <Button
                        type="button"
                        size="sm"
                        variant={!filters.category ? 'default' : 'outline'}
                        onClick={() => applyFilters({ category: '' })}
                        className="shrink-0 rounded-full"
                    >
                        Todas as categorias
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
                                variant={isSelected ? 'default' : 'outline'}
                                onClick={() => applyFilters({ category: category.name })}
                                className="shrink-0 rounded-full"
                            >
                                <span>{category.icon}</span>
                                <span>{category.name}</span>
                                {typeof category.active_products_count === 'number' && (
                                    <span className="opacity-75">({category.active_products_count})</span>
                                )}
                                {category.badge_label && (
                                    <Badge className={`hidden sm:inline-flex ${tokenBadgeClass(category.color_token)}`}>
                                        {category.badge_label}
                                    </Badge>
                                )}
                            </Button>
                        );
                    })}
                </div>
            </section>

            <CouponBanners coupons={bannerCoupons} appliedCode={appliedCouponCode} themePreset={themePreset} />

            <Card className="mb-8 shadow-xs" size="sm">
                <CardContent className="flex flex-col gap-3">
                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                <SearchIcon className="size-3.5" />
                                Mais buscados:
                            </span>
                            {topSearchTerms.length === 0 ? (
                                <span className="text-xs text-muted-foreground">
                                    Faça uma busca acima para destacar termos populares
                                </span>
                            ) : (
                                topSearchTerms.map((item) => (
                                    <Button
                                        key={item.id}
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="rounded-full"
                                        onClick={() => {
                                            setSearch(item.term);
                                            applyFilters({ q: item.term });
                                        }}
                                    >
                                        <span>{item.term}</span>
                                        <span className="text-muted-foreground">({item.hits_count})</span>
                                    </Button>
                                ))
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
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

                            <Select
                                value={filters.sort || 'relevance'}
                                onValueChange={(value) => applyFilters({ sort: value })}
                            >
                                <SelectTrigger className="w-48" size="sm" aria-label="Ordenar catálogo">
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

                    {badges.length > 0 && (
                        <>
                            <Separator />
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                    <TagIcon className="size-3.5" />
                                    Badges:
                                </span>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant={!filters.badge ? 'default' : 'secondary'}
                                    className="rounded-full"
                                    onClick={() => applyFilters({ badge: '' })}
                                >
                                    Todos
                                </Button>
                                {badges.map((badge) => {
                                    const selected = filters.badge.toLowerCase() === badge.name.toLowerCase();
                                    return (
                                        <button
                                            key={badge.id}
                                            type="button"
                                            onClick={() => applyFilters({ badge: selected ? '' : badge.name })}
                                            className="cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                        >
                                            <Badge
                                                className={`${tokenBadgeClass(badge.color_token)} ${
                                                    selected ? 'ring-2 ring-foreground' : 'opacity-85 hover:opacity-100'
                                                }`}
                                            >
                                                {badge.icon && <span>{badge.icon}</span>}
                                                <span>{badge.name}</span>
                                            </Badge>
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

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
                        <h2 className="text-lg font-semibold text-foreground">
                            {hasActiveFilter
                                ? `Resultados (${products.length})`
                                : `Catálogo Completo (${products.length})`}
                        </h2>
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
