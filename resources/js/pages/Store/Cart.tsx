import { Head, Link, router, useForm, usePage } from '@inertiajs/react';

import CouponBanners from '../../components/CouponBanners';
import StoreLayout from '../../layouts/StoreLayout';
import { formatBRL, formatWeight } from '../../lib/format';
import type { AppliedCouponInfo, CartSummary, Coupon, SharedPageProps, ShippingQuote } from '../../types/store';

interface Props {
    summary: CartSummary;
    cep: string | null;
    shippingQuotes: ShippingQuote[] | null;
    freeShippingThreshold: string;
    appliedCoupon: AppliedCouponInfo | null;
    couponError: string | null;
    bannerCoupons: Coupon[];
}

export default function Cart({
    summary,
    cep,
    shippingQuotes,
    freeShippingThreshold,
    appliedCoupon,
    couponError,
    bannerCoupons,
}: Props) {
    const { auth, storeSettings } = usePage<SharedPageProps>().props;
    const cepForm = useForm({ cep: cep ?? '' });
    const couponForm = useForm({ code: '' });

    function updateQty(itemId: number, quantity: number) {
        router.patch(`/cart/items/${itemId}`, { quantity }, { preserveScroll: true });
    }

    function removeItem(itemId: number) {
        router.delete(`/cart/items/${itemId}`, { preserveScroll: true });
    }

    function calculateShipping(event: React.FormEvent) {
        event.preventDefault();
        cepForm.post('/cart/shipping', { preserveScroll: true });
    }

    function applyCoupon(event: React.FormEvent) {
        event.preventDefault();
        couponForm.post('/cart/coupon', {
            preserveScroll: true,
            onSuccess: () => couponForm.reset(),
        });
    }

    function removeCoupon() {
        router.delete('/cart/coupon', { preserveScroll: true });
    }

    const subtotalAfterCoupon = appliedCoupon
        ? Math.max(0, Number(summary.subtotal) - Number(appliedCoupon.discount_amount))
        : Number(summary.subtotal);

    return (
        <StoreLayout>
            <Head title="Carrinho — LojaRust" />

            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                        Seu Carrinho
                    </h1>
                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                        {summary.total_units} unidade(s) · Peso total: {formatWeight(summary.total_weight_grams)}
                    </p>
                </div>
                <Link
                    href="/"
                    className="text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                    Continuar comprando
                </Link>
            </div>

            {summary.has_issues && (
                <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                    <p className="font-semibold">Atenção na verificação do carrinho:</p>
                    <ul className="mt-1.5 list-disc pl-5">
                        {summary.issues.map((issue) => (
                            <li key={issue}>{issue}</li>
                        ))}
                    </ul>
                </div>
            )}

            {summary.items.length === 0 ? (
                <div className="space-y-8">
                    <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                        <p className="text-base font-medium text-zinc-800 dark:text-zinc-100">
                            Seu carrinho está vazio.
                        </p>
                        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                            Explore o catálogo e adicione produtos para simular o frete, aplicar cupons e fechar o
                            pedido.
                        </p>
                        <Link
                            href="/"
                            className="mt-5 inline-block rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                        >
                            Ir para a vitrine
                        </Link>
                    </div>

                    <CouponBanners coupons={bannerCoupons} themePreset={storeSettings?.theme_preset} />
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <div className="space-y-4 lg:col-span-2">
                        {summary.items.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div>
                                    <span className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-400">
                                        {item.category}
                                    </span>
                                    <Link
                                        href={`/products/${item.product_slug}`}
                                        className="mt-0.5 block text-base font-semibold text-zinc-950 hover:text-[#F53003] dark:text-white"
                                    >
                                        {item.product_name}
                                    </Link>
                                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                        {formatBRL(item.unit_price)} cada · {formatWeight(item.weight_grams)} · Estoque:{' '}
                                        {item.available_stock}
                                    </p>
                                    {item.issue && (
                                        <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                                            {item.issue}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between gap-4 sm:justify-end">
                                    <div className="flex items-center rounded-lg border border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950">
                                        <button
                                            type="button"
                                            onClick={() => updateQty(item.id, item.quantity - 1)}
                                            className="cursor-pointer px-3 py-1.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-200 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                        >
                                            -
                                        </button>
                                        <span className="min-w-8 text-center text-sm font-medium">{item.quantity}</span>
                                        <button
                                            type="button"
                                            disabled={item.quantity >= item.available_stock}
                                            onClick={() => updateQty(item.id, item.quantity + 1)}
                                            className="cursor-pointer px-3 py-1.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                        >
                                            +
                                        </button>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                                            {formatBRL(item.line_total)}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => removeItem(item.id)}
                                            className="mt-1 cursor-pointer text-xs text-red-600 hover:underline dark:text-red-400"
                                        >
                                            Remover
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="pt-2">
                            <CouponBanners
                                coupons={bannerCoupons}
                                appliedCode={appliedCoupon?.code}
                                themePreset={storeSettings?.theme_preset}
                                compact
                            />
                        </div>
                    </div>

                    <aside className="space-y-6">
                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Cupom de Desconto</h2>

                            {appliedCoupon ? (
                                <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs dark:border-emerald-800 dark:bg-emerald-950/50">
                                    <div>
                                        <p className="font-mono font-bold text-emerald-800 dark:text-emerald-300">
                                            {appliedCoupon.code}
                                        </p>
                                        <p className="text-emerald-700 dark:text-emerald-400">{appliedCoupon.title}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={removeCoupon}
                                        className="cursor-pointer font-semibold text-red-600 hover:underline dark:text-red-400"
                                    >
                                        Remover
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={applyCoupon} className="mt-3 flex gap-2">
                                    <input
                                        type="text"
                                        value={couponForm.data.code}
                                        onChange={(e) => couponForm.setData('code', e.target.value.toUpperCase())}
                                        placeholder="Ex.: NATAL15"
                                        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm uppercase focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                                    />
                                    <button
                                        type="submit"
                                        disabled={couponForm.processing}
                                        className="cursor-pointer rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                                    >
                                        Aplicar
                                    </button>
                                </form>
                            )}

                            {couponForm.errors.code && (
                                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                                    {couponForm.errors.code}
                                </p>
                            )}
                            {couponError && (
                                <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-400">{couponError}</p>
                            )}
                        </div>

                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Calcular Frete</h2>
                            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                Frete grátis no Econômico (PAC) a partir de {formatBRL(freeShippingThreshold)}.
                            </p>

                            <form onSubmit={calculateShipping} className="mt-4 flex gap-2">
                                <input
                                    type="text"
                                    value={cepForm.data.cep}
                                    onChange={(e) => cepForm.setData('cep', e.target.value)}
                                    placeholder="01310-100"
                                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                                />
                                <button
                                    type="submit"
                                    disabled={cepForm.processing}
                                    className="cursor-pointer rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                                >
                                    Calcular
                                </button>
                            </form>
                            {cepForm.errors.cep && (
                                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{cepForm.errors.cep}</p>
                            )}

                            {shippingQuotes && (
                                <div className="mt-4 space-y-2.5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                                    {shippingQuotes.map((quote) => (
                                        <div
                                            key={quote.method}
                                            className="flex items-start justify-between gap-2 rounded-lg bg-zinc-50 p-3 text-xs dark:bg-zinc-950/80"
                                        >
                                            <div>
                                                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                                    {quote.label}
                                                </p>
                                                <p className="text-zinc-500 dark:text-zinc-400">
                                                    {quote.days} dia(s) útil(eis) · {quote.region_name}
                                                </p>
                                            </div>
                                            <span className="font-semibold text-zinc-950 dark:text-white">
                                                {Number(quote.cost) === 0 ? 'Grátis' : formatBRL(quote.cost)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Resumo</h2>
                            <div className="mt-4 space-y-2 text-sm">
                                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                    <span>Subtotal dos produtos</span>
                                    <span className="font-medium text-zinc-950 dark:text-white">
                                        {formatBRL(summary.subtotal)}
                                    </span>
                                </div>
                                {appliedCoupon && Number(appliedCoupon.discount_amount) > 0 && (
                                    <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                                        <span>Cupom ({appliedCoupon.code})</span>
                                        <span>- {formatBRL(appliedCoupon.discount_amount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                    <span>Peso total</span>
                                    <span>{formatWeight(summary.total_weight_grams)}</span>
                                </div>
                                <div className="flex justify-between border-t border-zinc-100 pt-2 font-semibold text-zinc-950 dark:border-zinc-800 dark:text-white">
                                    <span>Total estimado</span>
                                    <span>{formatBRL(subtotalAfterCoupon)}</span>
                                </div>
                            </div>

                            <Link
                                href="/checkout"
                                className={`mt-6 block w-full rounded-xl px-4 py-3 text-center text-sm font-medium text-white transition ${
                                    summary.can_checkout
                                        ? 'bg-[#F53003] hover:bg-[#d92a02]'
                                        : 'pointer-events-none bg-zinc-300 dark:bg-zinc-700'
                                }`}
                            >
                                Ir para Verificação e Checkout
                            </Link>
                            {!auth?.user && summary.can_checkout && (
                                <p className="mt-2.5 text-center text-xs text-zinc-500 dark:text-zinc-400">
                                    Na próxima etapa, entre ou crie sua conta mantendo este carrinho e cupons salvos.
                                </p>
                            )}
                        </div>
                    </aside>
                </div>
            )}
        </StoreLayout>
    );
}
