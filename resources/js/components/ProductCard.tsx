import { Link } from '@inertiajs/react';

import { formatBRL, formatWeight, tokenBadgeClass, tokenGradientClass } from '../lib/format';
import type { Product } from '../types/store';

export default function ProductCard({
    product,
    wasAdded = false,
    onAddToCart,
}: {
    product: Product;
    wasAdded?: boolean;
    onAddToCart?: (product: Product, sourceEl: HTMLElement) => void;
}) {
    const icon = product.category_icon ?? '📦';
    const gradient = tokenGradientClass(product.category_color);
    const lowStock = product.stock > 0 && product.stock <= 5;
    const isElectronic = product.is_electronic ?? true;

    return (
        <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
            <div>
                <div className={`bg-gradient-to-r px-5 pt-4 pb-3 ${gradient}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-700 uppercase dark:text-zinc-200">
                            <span>{icon}</span>
                            <span>{product.category}</span>
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                    isElectronic
                                        ? 'bg-sky-100/90 text-sky-800 dark:bg-sky-950/70 dark:text-sky-200'
                                        : 'bg-stone-200/90 text-stone-800 dark:bg-stone-800 dark:text-stone-200'
                                }`}
                            >
                                {isElectronic ? 'Eletrônico' : 'Não eletrônico'}
                            </span>

                            {product.badge && (
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-2xs ${tokenBadgeClass(product.badge_color)}`}
                                >
                                    {product.badge_icon && <span>{product.badge_icon}</span>}
                                    <span>{product.badge}</span>
                                </span>
                            )}
                        </div>
                    </div>

                    {(product.category_badge || product.is_best_seller || product.qualifies_free_shipping) && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {product.category_badge && (
                                <span className="rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300">
                                    {product.category_badge}
                                </span>
                            )}
                            {product.is_best_seller && (
                                <span className="rounded-md bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-white">
                                    🔥 Mais vendido ({product.units_sold})
                                </span>
                            )}
                            {product.qualifies_free_shipping && (
                                <span className="rounded-md bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold text-white">
                                    🚚 Frete grátis
                                </span>
                            )}
                        </div>
                    )}
                </div>

                <div className="px-5 pt-2.5">
                    <Link
                        href={`/products/${product.slug}`}
                        className="block text-lg font-semibold text-zinc-950 transition group-hover:text-[#F53003] dark:text-zinc-50"
                    >
                        {product.name}
                    </Link>

                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {product.description}
                    </p>
                </div>
            </div>

            <div className="mt-5 border-t border-zinc-100 px-5 pt-4 pb-5 dark:border-zinc-800">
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

                {onAddToCart ? (
                    <div className="mt-4 flex gap-2">
                        <button
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={(e) => onAddToCart(product, e.currentTarget)}
                            className={`min-h-11 flex-1 cursor-pointer touch-manipulation rounded-xl px-4 py-2.5 text-sm font-medium text-white transition active:scale-95 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:disabled:bg-zinc-700 ${
                                wasAdded
                                    ? 'bg-emerald-600'
                                    : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-[#F53003] dark:hover:bg-[#d92a02]'
                            }`}
                        >
                            {product.stock <= 0 ? 'Indisponível' : wasAdded ? '✓ Adicionado!' : 'Adicionar ao carrinho'}
                        </button>
                        <Link
                            href={`/products/${product.slug}`}
                            className="inline-flex min-h-11 items-center rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                            Detalhes
                        </Link>
                    </div>
                ) : (
                    <div className="mt-4">
                        <Link
                            href={`/products/${product.slug}`}
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
                        >
                            Ver produto →
                        </Link>
                    </div>
                )}
            </div>
        </article>
    );
}
