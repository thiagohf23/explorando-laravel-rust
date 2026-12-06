import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import CouponBanners from '../../components/CouponBanners';
import StoreLayout from '../../layouts/StoreLayout';
import { triggerFlyToCart } from '../../lib/flyToCart';
import { formatBRL, formatWeight } from '../../lib/format';
import type { Coupon, Product, SharedPageProps } from '../../types/store';

interface Props {
    products: Product[];
    categories: string[];
    bannerCoupons: Coupon[];
    filters: {
        q: string;
        category: string;
    };
    savedCep: string | null;
    appliedCouponCode: string | null;
}

const CATEGORY_ACCENT: Record<string, { icon: string; gradient: string }> = {
    Teclados: { icon: '⌨️', gradient: 'from-rose-500/15 via-orange-500/10 to-transparent' },
    Mouses: { icon: '🖱️', gradient: 'from-emerald-500/15 via-teal-500/10 to-transparent' },
    Monitores: { icon: '🖥️', gradient: 'from-sky-500/15 via-indigo-500/10 to-transparent' },
    Armazenamento: { icon: '⚡', gradient: 'from-amber-500/15 via-orange-500/10 to-transparent' },
    Acessórios: { icon: '🔌', gradient: 'from-violet-500/15 via-fuchsia-500/10 to-transparent' },
};

export default function Index({ products, categories, bannerCoupons, filters, savedCep, appliedCouponCode }: Props) {
    const { storeSettings } = usePage<SharedPageProps>().props;
    const [search, setSearch] = useState(filters.q ?? '');
    const [justAddedId, setJustAddedId] = useState<number | null>(null);

    const themePreset = storeSettings?.theme_preset ?? 'natal';

    function applyFilters(nextQuery: string, nextCategory: string) {
        router.get(
            '/',
            {
                q: nextQuery || undefined,
                category: nextCategory || undefined,
            },
            { preserveState: true, replace: true },
        );
    }

    function addToCart(productId: number, emoji: string, sourceEl: HTMLElement) {
        triggerFlyToCart(sourceEl, emoji);
        setJustAddedId(productId);
        router.post(
            '/cart/items',
            { product_id: productId, quantity: 1 },
            {
                preserveScroll: true,
                onFinish: () => {
                    window.setTimeout(() => setJustAddedId((curr) => (curr === productId ? null : curr)), 1200);
                },
            },
        );
    }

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
                            applyFilters(search, filters.category);
                        }}
                        className="flex w-full max-w-md gap-2"
                    >
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar teclado, monitor, SSD..."
                            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
                        />
                        <button
                            type="submit"
                            className="cursor-pointer rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                        >
                            Buscar
                        </button>
                    </form>
                </div>

                <div className="no-scrollbar -mx-1 mt-6 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                    <button
                        type="button"
                        onClick={() => applyFilters(search, '')}
                        className={`min-h-10 shrink-0 cursor-pointer touch-manipulation rounded-full px-4 py-1.5 text-xs font-medium transition active:scale-95 ${
                            !filters.category
                                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                                : 'bg-white/80 text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-800/80 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-700'
                        }`}
                    >
                        Todas
                    </button>
                    {categories.map((category) => (
                        <button
                            key={category}
                            type="button"
                            onClick={() => applyFilters(search, category)}
                            className={`min-h-10 shrink-0 cursor-pointer touch-manipulation rounded-full px-4 py-1.5 text-xs font-medium transition active:scale-95 ${
                                filters.category === category
                                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                                    : 'bg-white/80 text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-800/80 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-700'
                            }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </section>

            <CouponBanners coupons={bannerCoupons} appliedCode={appliedCouponCode} themePreset={themePreset} />

            {products.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        Nenhum produto encontrado para essa busca.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setSearch('');
                            applyFilters('', '');
                        }}
                        className="mt-4 cursor-pointer rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                        Limpar filtros
                    </button>
                </div>
            ) : (
                <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {products.map((product) => {
                        const style = CATEGORY_ACCENT[product.category] ?? {
                            icon: '📦',
                            gradient: 'from-zinc-500/10 via-transparent to-transparent',
                        };
                        const lowStock = product.stock > 0 && product.stock <= 5;
                        const wasAdded = justAddedId === product.id;

                        return (
                            <article
                                key={product.id}
                                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                            >
                                <div>
                                    <div className={`bg-gradient-to-r px-6 pt-5 pb-3 ${style.gradient}`}>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-600 uppercase dark:text-zinc-300">
                                                <span>{style.icon}</span>
                                                <span>{product.category}</span>
                                            </span>
                                            {product.badge && (
                                                <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-100">
                                                    {product.badge}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="px-6 pt-2">
                                        <Link
                                            href={`/products/${product.slug}`}
                                            className="block text-lg font-semibold text-zinc-950 transition group-hover:text-[#F53003] dark:text-zinc-50"
                                        >
                                            {product.name}
                                        </Link>

                                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                                            {product.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6 border-t border-zinc-100 px-6 pt-4 pb-6 dark:border-zinc-800">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <span className="text-2xl font-semibold text-zinc-950 dark:text-white">
                                            {formatBRL(product.price)}
                                        </span>
                                        <span
                                            className={`text-xs font-medium ${
                                                product.stock === 0
                                                    ? 'text-red-600 dark:text-red-400'
                                                    : lowStock
                                                      ? 'text-amber-600 dark:text-amber-400'
                                                      : 'text-zinc-500 dark:text-zinc-400'
                                            }`}
                                        >
                                            {formatWeight(product.weight_grams)} ·{' '}
                                            {product.stock > 0
                                                ? lowStock
                                                    ? `Só ${product.stock} restando!`
                                                    : `${product.stock} em estoque`
                                                : 'Esgotado'}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex gap-2">
                                        <button
                                            type="button"
                                            disabled={product.stock <= 0}
                                            onClick={(e) => addToCart(product.id, style.icon, e.currentTarget)}
                                            className={`min-h-11 flex-1 cursor-pointer touch-manipulation rounded-xl px-4 py-2.5 text-sm font-medium text-white transition active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:disabled:bg-zinc-700 ${
                                                wasAdded
                                                    ? 'bg-emerald-600'
                                                    : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-[#F53003] dark:hover:bg-[#d92a02]'
                                            }`}
                                        >
                                            {product.stock <= 0
                                                ? 'Indisponível'
                                                : wasAdded
                                                  ? '✓ Adicionado!'
                                                  : 'Adicionar ao carrinho'}
                                        </button>
                                        <Link
                                            href={`/products/${product.slug}`}
                                            className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                        >
                                            Detalhes
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </section>
            )}
        </StoreLayout>
    );
}
