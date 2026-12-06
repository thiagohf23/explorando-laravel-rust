import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import CouponBanners from '../../components/CouponBanners';
import StoreLayout from '../../layouts/StoreLayout';
import { triggerFlyToCart } from '../../lib/flyToCart';
import { formatBRL, formatWeight } from '../../lib/format';
import type { Coupon, Product, SharedPageProps } from '../../types/store';

interface Props {
    product: Product;
    related: Product[];
    bannerCoupons: Coupon[];
}

export default function ProductPage({ product, related, bannerCoupons }: Props) {
    const { storeSettings } = usePage<SharedPageProps>().props;
    const [quantity, setQuantity] = useState(1);
    const [justAdded, setJustAdded] = useState(false);

    function submitCart(buyNow: boolean, sourceEl?: HTMLElement) {
        if (!buyNow && sourceEl) {
            triggerFlyToCart(sourceEl, '🛍️');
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

            <div className="mb-6">
                <Link
                    href="/"
                    className="text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                    ← Voltar para a vitrine
                </Link>
            </div>

            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
                    <div className="lg:col-span-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                {product.category}
                            </span>
                            {product.badge && (
                                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-[#F53003] dark:bg-red-950/60 dark:text-red-300">
                                    {product.badge}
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
                                Frete grátis no PAC a partir de{' '}
                                {formatBRL(storeSettings?.free_shipping_threshold ?? 299)}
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

            {related.length > 0 && (
                <section className="mt-10">
                    <h2 className="mb-4 text-lg font-semibold text-zinc-950 dark:text-white">Relacionados</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {related.map((item) => (
                            <Link
                                key={item.id}
                                href={`/products/${item.slug}`}
                                className="rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                            >
                                <p className="text-sm font-semibold text-zinc-900 dark:text-white">{item.name}</p>
                                <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    {formatBRL(item.price)}
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </StoreLayout>
    );
}
