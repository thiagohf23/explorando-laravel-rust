import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

import AddressForm from '../../components/AddressForm';
import CouponBanners from '../../components/CouponBanners';
import StoreLayout from '../../layouts/StoreLayout';
import { formatBRL, formatWeight } from '../../lib/format';
import type {
    Address,
    AppliedCouponInfo,
    CartSummary,
    Coupon,
    SharedPageProps,
    ShippingQuote,
} from '../../types/store';

interface Props {
    summary: CartSummary;
    addresses: Address[];
    selectedAddressId: number | null;
    selectedCep: string | null;
    shippingQuotes: ShippingQuote[] | null;
    selectedShippingMethod: string;
    selectedPaymentMethod: string;
    appliedCoupon: AppliedCouponInfo | null;
    couponError: string | null;
    bannerCoupons: Coupon[];
    previewTotals: {
        subtotal: string;
        couponDiscount: string;
        discount: string;
        shippingCost: string;
        total: string;
    };
}

export default function Checkout({
    summary,
    addresses,
    selectedAddressId,
    selectedCep,
    shippingQuotes,
    selectedShippingMethod,
    selectedPaymentMethod,
    appliedCoupon,
    couponError,
    bannerCoupons,
    previewTotals,
}: Props) {
    const { storeSettings } = usePage<SharedPageProps>().props;
    const [showNewAddressForm, setShowNewAddressForm] = useState(addresses.length === 0);

    const checkoutForm = useForm({
        address_id: selectedAddressId ?? 0,
        shipping_method: selectedShippingMethod,
        payment_method: selectedPaymentMethod,
    });
    const couponForm = useForm({ code: '' });

    function refreshPreview(next: { address_id?: number; shipping_method?: string; payment_method?: string }) {
        const address_id = next.address_id ?? checkoutForm.data.address_id;
        const shipping_method = next.shipping_method ?? checkoutForm.data.shipping_method;
        const payment_method = next.payment_method ?? checkoutForm.data.payment_method;

        checkoutForm.setData({ address_id, shipping_method, payment_method });

        router.get(
            '/checkout',
            {
                address_id: address_id || undefined,
                shipping_method,
                payment_method,
            },
            {
                preserveScroll: true,
                replace: true,
            },
        );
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

    function submitOrder(event: React.FormEvent) {
        event.preventDefault();
        checkoutForm.post('/checkout');
    }

    if (summary.items.length === 0) {
        return (
            <StoreLayout>
                <Head title="Checkout — LojaRust" />
                <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <h1 className="text-xl font-semibold text-zinc-950 dark:text-white">Seu carrinho está vazio</h1>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                        Adicione itens ao carrinho antes de prosseguir para o checkout.
                    </p>
                    <Link
                        href="/"
                        className="mt-5 inline-block rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white dark:bg-[#F53003]"
                    >
                        Voltar à vitrine
                    </Link>
                </div>
            </StoreLayout>
        );
    }

    const canSubmit = summary.can_checkout && checkoutForm.data.address_id > 0 && Boolean(shippingQuotes?.length);
    const errorsMap = checkoutForm.errors as Record<string, string>;

    return (
        <StoreLayout>
            <Head title="Verificação e Checkout — LojaRust" />

            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                        Verificação & Checkout
                    </h1>
                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                        Confirme estoque, cupom promocional, endereço de entrega, frete calculado e pagamento.
                    </p>
                </div>
                <Link
                    href="/cart"
                    className="text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                    ← Editar carrinho
                </Link>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                                1. Verificação de Itens & Estoque
                            </h2>
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    summary.can_checkout
                                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                        : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                }`}
                            >
                                {summary.can_checkout ? 'Disponibilidade verificada' : 'Ajuste necessário no carrinho'}
                            </span>
                        </div>

                        <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                            {summary.items.map((item) => (
                                <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                                    <div>
                                        <p className="font-medium text-zinc-900 dark:text-zinc-100">
                                            {item.quantity}x {item.product_name}
                                        </p>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                            {formatBRL(item.unit_price)} cada · Estoque atual: {item.available_stock}
                                        </p>
                                        {item.issue && (
                                            <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                                                {item.issue}
                                            </p>
                                        )}
                                    </div>
                                    <span className="font-semibold text-zinc-950 dark:text-white">
                                        {formatBRL(item.line_total)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                                2. Endereço de Entrega
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowNewAddressForm((v) => !v)}
                                className="cursor-pointer text-xs font-semibold text-[#F53003] hover:underline"
                            >
                                {showNewAddressForm ? 'Ocultar formulário' : '+ Novo endereço'}
                            </button>
                        </div>

                        {addresses.length > 0 && (
                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {addresses.map((address) => {
                                    const active = checkoutForm.data.address_id === address.id;
                                    return (
                                        <label
                                            key={address.id}
                                            className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-sm transition ${
                                                active
                                                    ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900 dark:border-zinc-300 dark:bg-zinc-950 dark:ring-zinc-300'
                                                    : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700'
                                            }`}
                                        >
                                            <div className="flex items-start gap-2.5">
                                                <input
                                                    type="radio"
                                                    name="address_id"
                                                    checked={active}
                                                    onChange={() => refreshPreview({ address_id: address.id })}
                                                    className="mt-1"
                                                />
                                                <div>
                                                    <p className="font-semibold text-zinc-950 dark:text-white">
                                                        {address.label}{' '}
                                                        {address.is_default && (
                                                            <span className="ml-1 rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-medium dark:bg-zinc-800 dark:text-zinc-200">
                                                                Padrão
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                                                        {address.recipient_name}
                                                    </p>
                                                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                                                        {address.street}, {address.number}
                                                        {address.complement ? ` — ${address.complement}` : ''}
                                                    </p>
                                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                                        {address.neighborhood} · {address.city}/{address.state} · CEP{' '}
                                                        {address.cep}
                                                    </p>
                                                </div>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        )}

                        {checkoutForm.errors.address_id && (
                            <p className="mt-2 text-xs text-red-600 dark:text-red-400">
                                {checkoutForm.errors.address_id}
                            </p>
                        )}

                        {showNewAddressForm && (
                            <div className="mt-5 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                                <p className="mb-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                    Cadastrar novo endereço
                                </p>
                                <AddressForm
                                    submitLabel="Adicionar e usar endereço"
                                    onSaved={() => setShowNewAddressForm(false)}
                                />
                            </div>
                        )}
                    </section>

                    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                            3. Opções de Frete {selectedCep ? `(${selectedCep})` : ''}
                        </h2>
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                            Peso total do pacote: {formatWeight(summary.total_weight_grams)}
                        </p>

                        {!shippingQuotes ? (
                            <p className="mt-4 text-sm text-amber-700 dark:text-amber-400">
                                Cadastre e selecione um endereço acima para calcular as modalidades de frete.
                            </p>
                        ) : (
                            <div className="mt-4 space-y-3">
                                {shippingQuotes.map((quote) => {
                                    const active = checkoutForm.data.shipping_method === quote.method;
                                    return (
                                        <label
                                            key={quote.method}
                                            className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 text-sm transition ${
                                                active
                                                    ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900 dark:border-zinc-300 dark:bg-zinc-950 dark:ring-zinc-300'
                                                    : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700'
                                            }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <input
                                                    type="radio"
                                                    name="shipping_method"
                                                    checked={active}
                                                    onChange={() => refreshPreview({ shipping_method: quote.method })}
                                                    className="mt-1"
                                                />
                                                <div>
                                                    <p className="font-semibold text-zinc-950 dark:text-white">
                                                        {quote.label}
                                                    </p>
                                                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                                                        {quote.description}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                                        Prazo estimado: {quote.days} dia(s) útil(eis)
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="font-semibold text-zinc-950 dark:text-white">
                                                {Number(quote.cost) === 0 ? 'Grátis' : formatBRL(quote.cost)}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">4. Cupom & Pagamento</h2>

                        <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/70">
                            <p className="text-xs font-semibold text-zinc-700 uppercase dark:text-zinc-300">
                                Cupom de desconto
                            </p>
                            {appliedCoupon ? (
                                <div className="mt-2 flex items-center justify-between text-xs">
                                    <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                                        {appliedCoupon.code} — {appliedCoupon.title}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={removeCoupon}
                                        className="cursor-pointer font-semibold text-red-600 hover:underline dark:text-red-400"
                                    >
                                        Remover
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={applyCoupon} className="mt-2 flex gap-2">
                                    <input
                                        type="text"
                                        value={couponForm.data.code}
                                        onChange={(e) => couponForm.setData('code', e.target.value.toUpperCase())}
                                        placeholder="Ex.: NATAL15"
                                        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm uppercase focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                                    />
                                    <button
                                        type="submit"
                                        disabled={couponForm.processing}
                                        className="cursor-pointer rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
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

                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            {[
                                { value: 'pix', label: 'Pix', hint: '5% de desconto na hora' },
                                { value: 'credit_card', label: 'Cartão de Crédito', hint: 'Até 6x sem juros' },
                                { value: 'boleto', label: 'Boleto Bancário', hint: 'Compensação em 1 dia útil' },
                            ].map((option) => {
                                const active = checkoutForm.data.payment_method === option.value;
                                return (
                                    <label
                                        key={option.value}
                                        className={`cursor-pointer rounded-xl border p-4 text-sm transition ${
                                            active
                                                ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900 dark:border-zinc-300 dark:bg-zinc-950 dark:ring-zinc-300'
                                                : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                checked={active}
                                                onChange={() => refreshPreview({ payment_method: option.value })}
                                            />
                                            <span className="font-semibold text-zinc-950 dark:text-white">
                                                {option.label}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{option.hint}</p>
                                    </label>
                                );
                            })}
                        </div>
                    </section>

                    <CouponBanners
                        coupons={bannerCoupons}
                        appliedCode={appliedCoupon?.code}
                        themePreset={storeSettings?.theme_preset}
                        compact
                    />
                </div>

                <aside>
                    <form
                        onSubmit={submitOrder}
                        className="sticky top-24 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Resumo Verificado</h2>

                        <div className="mt-4 space-y-2.5 text-sm">
                            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                <span>Subtotal ({summary.total_units} itens)</span>
                                <span>{formatBRL(previewTotals.subtotal)}</span>
                            </div>
                            {Number(previewTotals.couponDiscount) > 0 && (
                                <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                                    <span>Cupom ({appliedCoupon?.code})</span>
                                    <span>- {formatBRL(previewTotals.couponDiscount)}</span>
                                </div>
                            )}
                            {Number(previewTotals.discount) > 0 && (
                                <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                                    <span>Desconto Pix (5%)</span>
                                    <span>- {formatBRL(previewTotals.discount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                <span>Frete</span>
                                <span>
                                    {Number(previewTotals.shippingCost) === 0
                                        ? 'Grátis'
                                        : formatBRL(previewTotals.shippingCost)}
                                </span>
                            </div>
                            <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-semibold text-zinc-950 dark:border-zinc-800 dark:text-white">
                                <span>Total</span>
                                <span>{formatBRL(previewTotals.total)}</span>
                            </div>
                        </div>

                        {(errorsMap.cart || errorsMap.coupon) && (
                            <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/60 dark:text-red-300">
                                {errorsMap.cart || errorsMap.coupon}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={!canSubmit || checkoutForm.processing}
                            className="mt-6 w-full cursor-pointer rounded-xl bg-[#F53003] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#d92a02] disabled:cursor-not-allowed disabled:bg-zinc-300 dark:disabled:bg-zinc-700"
                        >
                            {checkoutForm.processing ? 'Processando pedido...' : 'Confirmar Pedido'}
                        </button>
                    </form>
                </aside>
            </div>
        </StoreLayout>
    );
}
