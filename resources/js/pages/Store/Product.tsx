import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import CouponBanners from '../../components/CouponBanners';
import ProductCard from '../../components/ProductCard';
import StoreLayout from '../../layouts/StoreLayout';
import { triggerFlyToCart } from '../../lib/flyToCart';
import { formatBRL, formatWeight, tokenBadgeClass } from '../../lib/format';
import type { Coupon, Product, SearchTerm, SharedPageProps, ShippingQuote } from '../../types/store';

interface Props {
    product: Product;
    related: Product[];
    bannerCoupons: Coupon[];
    topSearchTerms: SearchTerm[];
    shippingPreview: ShippingQuote[] | null;
    previewCep: string;
}

export default function ProductPage({
    product,
    related,
    bannerCoupons,
    topSearchTerms,
    shippingPreview,
    previewCep,
}: Props) {
    const { storeSettings } = usePage<SharedPageProps>().props;
    const [quantity, setQuantity] = useState(1);
    const [justAdded, setJustAdded] = useState(false);

    const isElectronic = product.is_electronic ?? true;

    function submitCart(buyNow: boolean, sourceEl?: HTMLElement) {
        if (!buyNow && sourceEl) {
            triggerFlyToCart(sourceEl, product.category_icon ?? '🛍️');
            setJustAdded(true);
        }

        router.post(
            '/cart/items',
            {
                product_id: product.id,
                quantity,
                buy_now: buyNow,
            },
            {
                preserveScroll: !buyNow,
                onFinish: () => {
                    if (!buyNow) {
                        window.setTimeout(() => setJustAdded(false), 1200);
                    }
                },
            },
        );
    }

    return (
        <StoreLayout>
            <Head title={`${product.name} — LojaRust`} />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <Link
                    href="/"
                    className="text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                    ← Voltar para a vitrine
                </Link>
                <Link
                    href={`/?category=${encodeURIComponent(product.category)}`}
                    className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                >
                    Ver tudo em {product.category} →
                </Link>
            </div>

            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
                    <div className="lg:col-span-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-zinc-600 uppercase dark:text-zinc-300">
                                <span>{product.category_icon ?? '📦'}</span>
                                <span>{product.category}</span>
                            </span>
                            <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                    isElectronic
                                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-200'
                                        : 'bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200'
                                }`}
                            >
                                {isElectronic ? 'Eletrônico' : 'Não eletrônico'}
                            </span>
                            {product.category_badge && (
                                <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                    {product.category_badge}
                                </span>
                            )}
                            {product.badge && (
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tokenBadgeClass(product.badge_color)}`}
                                >
                                    {product.badge_icon && <span>{product.badge_icon}</span>}
                                    <span>{product.badge}</span>
                                </span>
                            )}
                            {product.is_best_seller && (
                                <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-bold text-white">
                                    🔥 Mais vendido ({product.units_sold})
                                </span>
                            )}
                        </div>

                        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                            {product.name}
                        </h1>
                        <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
                            {product.description}
                        </p>

                        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-zinc-50 p-4 text-sm sm:grid-cols-3 dark:bg-zinc-950/70">
                            <div>
                                <dt className="text-zinc-500 dark:text-zinc-400">Peso para frete</dt>
                                <dd className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
                                    {formatWeight(product.weight_grams)}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-zinc-500 dark:text-zinc-400">Disponibilidade</dt>
                                <dd className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
                                    {product.stock > 0 ? `${product.stock} unidade(s)` : 'Esgotado'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-zinc-500 dark:text-zinc-400">Desconto Pix</dt>
                                <dd className="mt-1 font-semibold text-emerald-700 dark:text-emerald-400">
                                    5% off no checkout
                                </dd>
                            </div>
                        </dl>

                        {shippingPreview && shippingPreview.length > 0 && (
                            <div className="mt-5 rounded-xl border border-zinc-200 p-4 text-xs dark:border-zinc-800">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                                        🚚 Estimativa de entrega (CEP {previewCep})
                                    </span>
                                    <Link href="/cart" className="text-[#F53003] hover:underline">
                                        Alterar CEP no carrinho
                                    </Link>
                                </div>
                                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                                    {shippingPreview.map((quote) => (
                                        <div
                                            key={quote.method}
                                            className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-950/70"
                                        >
                                            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                                {quote.label}
                                            </p>
                                            <p className="text-zinc-500 dark:text-zinc-400">
                                                {quote.days} dia(s) ·{' '}
                                                {Number(quote.cost) === 0 ? 'Grátis' : formatBRL(quote.cost)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-6 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-950/80">
                        <div>
                            <span className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-400">
                                Preço unitário
                            </span>
                            <p className="mt-1 text-3xl font-semibold text-zinc-950 dark:text-white">
                                {formatBRL(product.price)}
                            </p>
                            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                                {product.qualifies_free_shipping
                                    ? '✓ Este item já garante frete grátis no PAC!'
                                    : `Frete grátis no PAC a partir de ${formatBRL(storeSettings?.free_shipping_threshold ?? 299)}`}
                            </p>

                            <div className="mt-6">
                                <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                                    Quantidade
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    max={Math.max(1, product.stock)}
                                    value={quantity}
                                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                                    className="w-28 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col gap-2.5">
                            <button
                                type="button"
                                disabled={product.stock <= 0}
                                onClick={(e) => submitCart(false, e.currentTarget)}
                                className={`min-h-12 cursor-pointer touch-manipulation rounded-xl px-4 py-3 text-sm font-medium text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-zinc-300 dark:disabled:bg-zinc-700 ${
                                    justAdded
                                        ? 'bg-emerald-600'
                                        : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-[#F53003] dark:hover:bg-[#d92a02]'
                                }`}
                            >
                                {product.stock <= 0
                                    ? 'Esgotado'
                                    : justAdded
                                      ? '✓ Adicionado ao carrinho!'
                                      : 'Adicionar ao carrinho'}
                            </button>
                            <button
                                type="button"
                                disabled={product.stock <= 0}
                                onClick={() => submitCart(true)}
                                className="min-h-12 cursor-pointer touch-manipulation rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                            >
                                Comprar agora
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mt-8">
                <CouponBanners coupons={bannerCoupons} themePreset={storeSettings?.theme_preset} />
            </div>

            {topSearchTerms.length > 0 && (
                <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                        🔍 Buscas populares para continuar explorando
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {topSearchTerms.map((item) => (
                            <Link
                                key={item.id}
                                href={`/?q=${encodeURIComponent(item.term)}`}
                                className="rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                {item.term} <span className="text-zinc-400">({item.hits_count})</span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {related.length > 0 && (
                <section className="mt-10">
                    <h2 className="mb-4 text-lg font-semibold text-zinc-950 dark:text-white">Produtos Relacionados</h2>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {related.map((item) => (
                            <ProductCard key={item.id} product={item} />
                        ))}
                    </div>
                </section>
            )}
        </StoreLayout>
    );
}
