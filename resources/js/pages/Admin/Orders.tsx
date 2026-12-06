import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

import AdminNav from '../../components/AdminNav';
import StoreLayout from '../../layouts/StoreLayout';
import { formatBRL, orderStatusLabel, paymentMethodLabel } from '../../lib/format';
import type { Order } from '../../types/store';

interface Props {
    orders: Order[];
    statusFilter: string;
}

export default function AdminOrders({ orders, statusFilter }: Props) {
    const [drafts, setDrafts] = useState<Record<number, { status: string; tracking_code: string }>>(() => {
        const init: Record<number, { status: string; tracking_code: string }> = {};
        for (const o of orders) {
            init[o.id] = { status: o.status, tracking_code: o.tracking_code ?? '' };
        }
        return init;
    });

    function filterStatus(nextStatus: string) {
        router.get('/admin/orders', { status: nextStatus || undefined }, { preserveState: false, replace: true });
    }

    function updateDraft(orderId: number, patch: Partial<{ status: string; tracking_code: string }>) {
        setDrafts((curr) => ({
            ...curr,
            [orderId]: {
                status: patch.status ?? curr[orderId]?.status ?? 'confirmed',
                tracking_code: patch.tracking_code ?? curr[orderId]?.tracking_code ?? '',
            },
        }));
    }

    function saveOrder(order: Order) {
        const draft = drafts[order.id] ?? { status: order.status, tracking_code: order.tracking_code ?? '' };
        router.patch(
            `/admin/orders/${order.id}`,
            {
                status: draft.status,
                tracking_code: draft.tracking_code,
            },
            { preserveScroll: true },
        );
    }

    const inputClass =
        'rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

    return (
        <StoreLayout>
            <Head title="Pedidos Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    Gestão de Pedidos & Despacho
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Atualize o status operacional dos pedidos e defina códigos de rastreamento reais.
                </p>
            </div>

            <AdminNav />

            <div className="mb-6 flex flex-wrap gap-2">
                {[
                    { value: '', label: 'Todos' },
                    { value: 'pending', label: 'Pendente' },
                    { value: 'confirmed', label: 'Confirmado' },
                    { value: 'shipped', label: 'Enviado' },
                ].map((opt) => (
                    <button
                        key={opt.value || 'all'}
                        type="button"
                        onClick={() => filterStatus(opt.value)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                            statusFilter === opt.value
                                ? 'bg-zinc-900 text-white dark:bg-[#F53003]'
                                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>

            {orders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                    Nenhum pedido encontrado com esse filtro.
                </div>
            ) : (
                <section className="space-y-4">
                    {orders.map((order) => {
                        const draft = drafts[order.id] ?? {
                            status: order.status,
                            tracking_code: order.tracking_code ?? '',
                        };
                        return (
                            <div
                                key={order.id}
                                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div className="flex flex-col justify-between gap-4 border-b border-zinc-100 pb-4 lg:flex-row lg:items-center dark:border-zinc-800">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-mono text-base font-bold text-zinc-950 dark:text-white">
                                                {order.order_number}
                                            </span>
                                            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                                                {orderStatusLabel(order.status)}
                                            </span>
                                            {order.coupon_code && (
                                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                    Cupom {order.coupon_code}
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                            {order.recipient_name} · {order.shipping_city}/{order.shipping_state} (
                                            {order.shipping_cep}) · {order.shipping_label} ·{' '}
                                            {paymentMethodLabel(order.payment_method)}
                                        </p>
                                    </div>

                                    <div className="text-left lg:text-right">
                                        <p className="text-lg font-bold text-zinc-950 dark:text-white">
                                            {formatBRL(order.total)}
                                        </p>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                            {order.items?.length ?? 0} item(ns) · Frete {formatBRL(order.shipping_cost)}
                                        </p>
                                    </div>
                                </div>

                                {order.items && order.items.length > 0 && (
                                    <ul className="mt-3 space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
                                        {order.items.map((item) => (
                                            <li key={item.id} className="flex justify-between gap-2">
                                                <span>
                                                    {item.quantity}x {item.product_name}
                                                </span>
                                                <span className="font-medium">{formatBRL(item.line_total)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                                    <div className="flex flex-wrap gap-3">
                                        <div>
                                            <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                                                Status
                                            </label>
                                            <select
                                                value={draft.status}
                                                onChange={(e) => updateDraft(order.id, { status: e.target.value })}
                                                className={inputClass}
                                            >
                                                <option value="pending">Pendente</option>
                                                <option value="confirmed">Confirmado</option>
                                                <option value="shipped">Enviado</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-[11px] font-medium text-zinc-500">
                                                Código de rastreio
                                            </label>
                                            <input
                                                type="text"
                                                value={draft.tracking_code}
                                                onChange={(e) =>
                                                    updateDraft(order.id, {
                                                        tracking_code: e.target.value.toUpperCase(),
                                                    })
                                                }
                                                placeholder="LR123456BR"
                                                className={`${inputClass} w-44 font-mono uppercase`}
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => saveOrder(order)}
                                        className="cursor-pointer rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                                    >
                                        Atualizar despacho
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </section>
            )}
        </StoreLayout>
    );
}
