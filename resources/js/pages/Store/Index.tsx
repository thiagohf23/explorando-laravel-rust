import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import CouponBanners from '../../components/CouponBanners';
import ProductCard from '../../components/ProductCard';
import StoreLayout from '../../layouts/StoreLayout';
import { triggerFlyToCart } from '../../lib/flyToCart';
import { formatBRL, tokenBadgeClass } from '../../lib/format';
import type { Badge, Category, Coupon, Product, SearchTerm, SharedPageProps } from '../../types/store';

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
    badges: Badge[];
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

    const themePreset = storeSettings?.theme_preset ?? 'natal';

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
            ? 'border-red-200/80 bg-gradient-to-br from-red-50 via-white to-emerald-50/70 dark:border-red-900/60 dark:from-red-950/40 dark:via-zinc-900 dark:to-emerald-950/35'
            : themePreset === 'black_friday'
              ? 'border-amber-300/60 bg-gradient-to-br from-zinc-900 via-zinc-900 to-amber-950 text-white dark:border-amber-700/50'
              : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900';

    const heroTitleClass = themePreset === 'black_friday' ? 'text-white' : 'text-zinc-950 dark:text-white';
    const heroSubtitleClass = themePreset === 'black_friday' ? 'text-zinc-300' : 'text-zinc-600 dark:text-zinc-300';

    return (
        <StoreLayout>
            <Head title="LojaRust — Setup & Tecnologia" />

            <section className={`mb-8 rounded-3xl border p-6 shadow-xs transition sm:p-8 ${heroThemeClass}`}>
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100/90 px-3 py-1 text-xs font-semibold text-[#F53003] dark:bg-red-950/80 dark:text-red-300">
                            <span>{themePreset === 'natal' ? '🎅' : themePreset === 'black_friday' ? '🔥' : '✨'}</span>
                            <span>{storeSettings?.hero_badge ?? 'Especial de Natal · Tech 2026'}</span>
                        </span>
                        <h1 className={`mt-3 text-3xl font-semibold tracking-tight sm:text-4xl ${heroTitleClass}`}>
                            {storeSettings?.hero_title ?? 'Hardware & Setup de Alta Performance'}
                        </h1>
                        <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${heroSubtitleClass}`}>
                            {storeSettings?.hero_subtitle}{' '}
                            <span className="font-medium">
                                Frete grátis no PAC acima de {formatBRL(storeSettings?.free_shipping_threshold ?? 299)}.
                            </span>
                            {savedCep ? ` · CEP simulado: ${savedCep}` : ''}
                        </p>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters({ q: search });
                        }}
                        className="flex w-full max-w-md gap-2"
                    >
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar teclado, monitor, SSD, suporte..."
                            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
                        />
                        <button
                            type="submit"
                            className="min-h-11 cursor-pointer rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                        >
                            Buscar
                        </button>
                    </form>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                    {[
                        { value: '', label: `Todos (${counts.total})` },
                        { value: 'electronic', label: `🔌 Eletrônicos (${counts.electronic})` },
                        { value: 'non_electronic', label: `🪑 Não eletrônicos (${counts.non_electronic})` },
                    ].map((opt) => (
                        <button
                            key={opt.value || 'all-types'}
                            type="button"
                            onClick={() => applyFilters({ electronic: opt.value })}
                            className={`min-h-10 cursor-pointer touch-manipulation rounded-xl px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                                filters.electronic === opt.value
                                    ? 'bg-[#F53003] text-white shadow-xs'
                                    : 'bg-white/90 text-zinc-800 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900/90 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-zinc-800'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <div className="no-scrollbar -mx-1 mt-4 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                    <button
                        type="button"
                        onClick={() => applyFilters({ category: '' })}
                        className={`min-h-10 shrink-0 cursor-pointer touch-manipulation rounded-full px-4 py-1.5 text-xs font-medium transition active:scale-95 ${
                            !filters.category
                                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                                : 'bg-white/80 text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-800/80 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-700'
                        }`}
                    >
                        Todas as categorias
                    </button>
                    {categories.map((category) => {
                        const isSelected =
                            filters.category.toLowerCase() === category.name.toLowerCase() ||
                            filters.category.toLowerCase() === category.slug.toLowerCase();
                        return (
                            <button
                                key={`${category.id}-${category.slug}`}
                                type="button"
                                onClick={() => applyFilters({ category: category.name })}
                                className={`inline-flex min-h-10 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-95 ${
                                    isSelected
                                        ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                                        : 'bg-white/85 text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-800/85 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-zinc-700'
                                }`}
                            >
                                <span>{category.icon}</span>
                                <span>{category.name}</span>
                                {typeof category.active_products_count === 'number' && (
                                    <span className="opacity-70">({category.active_products_count})</span>
                                )}
                                {category.badge_label && (
                                    <span
                                        className={`hidden rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline ${tokenBadgeClass(category.color_token)}`}
                                    >
                                        {category.badge_label}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </section>

            <CouponBanners coupons={bannerCoupons} appliedCode={appliedCouponCode} themePreset={themePreset} />

            <section className="mb-8 space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                            🔍 Mais buscados:
                        </span>
                        {topSearchTerms.length === 0 ? (
                            <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                Faça uma busca acima para destacar termos populares
                            </span>
                        ) : (
                            topSearchTerms.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        setSearch(item.term);
                                        applyFilters({ q: item.term });
                                    }}
                                    className="cursor-pointer rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-800 transition hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                >
                                    {item.term} <span className="text-zinc-400">({item.hits_count})</span>
                                </button>
                            ))
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            <input
                                type="checkbox"
                                checked={filters.in_stock}
                                onChange={(e) => applyFilters({ in_stock: e.target.checked })}
                            />
                            Em estoque ({counts.in_stock})
                        </label>

                        <select
                            aria-label="Ordenar catálogo"
                            value={filters.sort || 'relevance'}
                            onChange={(e) => applyFilters({ sort: e.target.value })}
                            className="rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        >
                            <option value="relevance">Ordenar: Relevância</option>
                            <option value="best_sellers">Mais vendidos</option>
                            <option value="most_searched">Mais buscados</option>
                            <option value="price_asc">Menor preço</option>
                            <option value="price_desc">Maior preço</option>
                            <option value="newest">Novidades</option>
                        </select>
                    </div>
                </div>

                {badges.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                        <span className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                            🏷️ Badges:
                        </span>
                        <button
                            type="button"
                            onClick={() => applyFilters({ badge: '' })}
                            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium ${
                                !filters.badge
                                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                                    : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                        >
                            Todos
                        </button>
                        {badges.map((badge) => {
                            const selected = filters.badge.toLowerCase() === badge.name.toLowerCase();
                            return (
                                <button
                                    key={badge.id}
                                    type="button"
                                    onClick={() => applyFilters({ badge: selected ? '' : badge.name })}
                                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                                        selected
                                            ? 'ring-2 ring-zinc-900 dark:ring-white'
                                            : 'opacity-85 hover:opacity-100'
                                    } ${tokenBadgeClass(badge.color_token)}`}
                                >
                                    {badge.icon && <span>{badge.icon}</span>}
                                    <span>{badge.name}</span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </section>

            {!hasActiveFilter && bestSellers.length > 0 && (
                <section className="mb-10">
                    <div className="mb-4 flex items-center justify-between gap-2">
                        <div>
                            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
                                🔥 Mais Vendidos da Loja
                            </h2>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                Ranking calculado em tempo real pelos pedidos confirmados no MySQL.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => applyFilters({ sort: 'best_sellers' })}
                            className="cursor-pointer text-xs font-semibold text-[#F53003] hover:underline"
                        >
                            Ordenar por mais vendidos →
                        </button>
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

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
                    {hasActiveFilter ? `Resultados (${products.length})` : `Catálogo Completo (${products.length})`}
                </h2>
                {hasActiveFilter && (
                    <button
                        type="button"
                        onClick={() => {
                            setSearch('');
                            applyFilters({
                                q: '',
                                category: '',
                                electronic: '',
                                badge: '',
                                sort: 'relevance',
                                in_stock: false,
                            });
                        }}
                        className="cursor-pointer text-xs font-semibold text-[#F53003] hover:underline"
                    >
                        Limpar todos os filtros
                    </button>
                )}
            </div>

            {products.length === 0 ? (
                <div className="space-y-8">
                    <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            Nenhum produto encontrado para essa combinação de busca e filtros.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setSearch('');
                                applyFilters({
                                    q: '',
                                    category: '',
                                    electronic: '',
                                    badge: '',
                                    sort: 'relevance',
                                    in_stock: false,
                                });
                            }}
                            className="mt-4 cursor-pointer rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                            Limpar filtros
                        </button>
                    </div>

                    {suggestions.length > 0 && (
                        <section>
                            <h3 className="mb-4 text-base font-semibold text-zinc-950 dark:text-white">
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
        </StoreLayout>
    );
}
