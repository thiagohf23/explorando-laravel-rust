import { Head, Link } from '@inertiajs/react';

import StoreLayout from '../../layouts/StoreLayout';
import { formatBRL, orderStatusLabel, paymentMethodLabel } from '../../lib/format';
import type { Order } from '../../types/store';

interface Props {
    orders: Order[];
}

export default function Orders({ orders }: Props) {
    return (
        <StoreLayout>
            <Head title="Meus Pedidos — LojaRust" />

            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                        Meus Pedidos
                    </h1>
                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                        Acompanhe pedidos confirmados, rastreamento e detalhes de entrega.
                    </p>
                </div>
                <Link
                    href="/"
                    className="text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                    Voltar à vitrine
                </Link>
            </div>

            {orders.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <p className="text-base font-medium text-zinc-800 dark:text-zinc-100">
                        Nenhum pedido realizado ainda.
                    </p>
                    <Link
                        href="/"
                        className="mt-4 inline-block rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white dark:bg-[#F53003]"
                    >
                        Explorar produtos
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <div
                            key={order.id}
                            className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="text-base font-semibold text-zinc-950 dark:text-white">
                                        {order.order_number}
                                    </span>
                                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                        {orderStatusLabel(order.status)}
                                    </span>
                                    {order.coupon_code && (
                                        <span className="rounded bg-orange-50 px-2 py-0.5 font-mono text-xs font-semibold text-[#F53003] dark:bg-red-950/50 dark:text-red-300">
                                            Cupom {order.coupon_code}
                                        </span>
                                    )}
                                    {order.tracking_code && (
                                        <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                            {order.tracking_code}
                                        </span>
                                    )}
                                </div>
                                <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                                    {order.shipping_label} ({order.shipping_days}d úteis) ·{' '}
                                    {paymentMethodLabel(order.payment_method)} · CEP {order.shipping_cep}
                                </p>
                                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                    {order.items?.length ?? 0} item(ns) · Destinatário: {order.recipient_name}
                                </p>
                            </div>

                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                                <span className="text-lg font-semibold text-zinc-950 dark:text-white">
                                    {formatBRL(order.total)}
                                </span>
                                <Link
                                    href={`/orders/${order.id}`}
                                    className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
                                >
                                    Ver detalhes
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </StoreLayout>
    );
}
