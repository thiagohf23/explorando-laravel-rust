import { Head, Link } from '@inertiajs/react';

import StoreLayout from '../../layouts/StoreLayout';
import { formatBRL, formatWeight, orderStatusLabel, paymentMethodLabel } from '../../lib/format';
import type { Order } from '../../types/store';

interface Props {
    order: Order;
}

export default function OrderShow({ order }: Props) {
    return (
        <StoreLayout>
            <Head title={`Pedido ${order.order_number} — LojaRust`} />

            <div className="mb-6 flex items-center justify-between">
                <div>
                    <Link
                        href="/orders"
                        className="text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                    >
                        ← Meus Pedidos
                    </Link>
                    <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                        Pedido {order.order_number}
                    </h1>
                </div>

                <span className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {orderStatusLabel(order.status)}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
                    <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Itens do Pedido</h2>

                    <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                        {(order.items ?? []).map((item) => (
                            <div key={item.id} className="flex items-center justify-between py-3.5 text-sm">
                                <div>
                                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                                        {item.quantity}x {item.product_name}
                                    </p>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        {formatBRL(item.unit_price)} cada · {formatWeight(item.weight_grams)}
                                    </p>
                                </div>
                                <span className="font-semibold text-zinc-950 dark:text-white">
                                    {formatBRL(item.line_total)}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
                        <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                            <span>Subtotal</span>
                            <span>{formatBRL(order.subtotal)}</span>
                        </div>
                        {order.coupon_code && Number(order.coupon_discount) > 0 && (
                            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                                <span>Cupom ({order.coupon_code})</span>
                                <span>- {formatBRL(order.coupon_discount)}</span>
                            </div>
                        )}
                        {Number(order.discount) > 0 && (
                            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                                <span>Desconto Pix</span>
                                <span>- {formatBRL(order.discount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                            <span>Frete ({order.shipping_label})</span>
                            <span>{Number(order.shipping_cost) === 0 ? 'Grátis' : formatBRL(order.shipping_cost)}</span>
                        </div>
                        <div className="flex justify-between border-t border-zinc-100 pt-2 text-base font-semibold text-zinc-950 dark:border-zinc-800 dark:text-white">
                            <span>Total pago</span>
                            <span>{formatBRL(order.total)}</span>
                        </div>
                    </div>
                </section>

                <aside className="space-y-4">
                    <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                            Entrega & Rastreamento
                        </h2>
                        <p className="mt-3 font-medium text-zinc-900 dark:text-zinc-100">{order.recipient_name}</p>
                        <p className="text-zinc-600 dark:text-zinc-400">
                            {order.shipping_street}, {order.shipping_number}
                            {order.shipping_complement ? ` — ${order.shipping_complement}` : ''}
                        </p>
                        <p className="text-zinc-500 dark:text-zinc-400">
                            {order.shipping_neighborhood} · {order.shipping_city}/{order.shipping_state}
                        </p>
                        <p className="text-zinc-500 dark:text-zinc-400">CEP {order.shipping_cep}</p>

                        <div className="mt-4 rounded-xl bg-zinc-50 p-3 text-xs dark:bg-zinc-950/70">
                            <p className="text-zinc-500 dark:text-zinc-400">
                                Modalidade:{' '}
                                <strong className="text-zinc-900 dark:text-zinc-100">{order.shipping_label}</strong>
                            </p>
                            <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                                Prazo estimado:{' '}
                                <strong className="text-zinc-900 dark:text-zinc-100">
                                    {order.shipping_days} dia(s)
                                </strong>
                            </p>
                            {order.tracking_code && (
                                <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                                    Rastreio:{' '}
                                    <strong className="font-mono text-zinc-900 dark:text-zinc-100">
                                        {order.tracking_code}
                                    </strong>
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                            Pagamento & Verificação
                        </h2>
                        <p className="mt-2 text-zinc-700 dark:text-zinc-300">
                            {paymentMethodLabel(order.payment_method)}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                            Peso total: {formatWeight(order.total_weight_grams)}
                        </p>
                        {order.verified_at && (
                            <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                                Estoque, cupom e valores verificados transacionalmente no MySQL.
                            </p>
                        )}
                    </div>
                </aside>
            </div>
        </StoreLayout>
    );
}
