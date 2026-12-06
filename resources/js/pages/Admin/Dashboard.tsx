import { Head, Link } from '@inertiajs/react';

import AdminNav from '../../components/AdminNav';
import StoreLayout from '../../layouts/StoreLayout';
import { formatBRL, orderStatusLabel } from '../../lib/format';
import type { Order, StoreSetting } from '../../types/store';

interface Props {
    stats: {
        productsCount: number;
        activeProductsCount: number;
        lowStockCount: number;
        couponsCount: number;
        ordersCount: number;
    };
    recentOrders: Order[];
    settings: StoreSetting;
}

export default function Dashboard({ stats, recentOrders, settings }: Props) {
    return (
        <StoreLayout>
            <Head title="Painel Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    Painel Administrativo
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Gerencie produtos, cupons promocionais e a campanha visual da vitrine.
                </p>
            </div>

            <AdminNav />

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Link
                    href="/admin/products"
                    className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                    <p className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-400">Produtos ativos</p>
                    <p className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-white">
                        {stats.activeProductsCount}
                        <span className="ml-1.5 text-sm font-normal text-zinc-500">/ {stats.productsCount}</span>
                    </p>
                    <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                        {stats.lowStockCount} com estoque baixo (≤ 5)
                    </p>
                </Link>

                <Link
                    href="/admin/coupons"
                    className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                    <p className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-400">Cupons ativos</p>
                    <p className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-white">{stats.couponsCount}</p>
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">Editar banners e regras</p>
                </Link>

                <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <p className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-400">Pedidos realizados</p>
                    <p className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-white">{stats.ordersCount}</p>
                    <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">Checkout transacional MySQL</p>
                </div>

                <Link
                    href="/admin/appearance"
                    className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                    <p className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-400">Tema da Vitrine</p>
                    <p className="mt-2 text-xl font-semibold text-zinc-950 capitalize dark:text-white">
                        {settings.theme_preset === 'natal' ? '🎄 Natal' : settings.theme_preset}
                    </p>
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                        Neve: {settings.snow_enabled ? 'Ativada' : 'Desativada'}
                    </p>
                </Link>
            </section>

            <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Pedidos Recentes</h2>
                {recentOrders.length === 0 ? (
                    <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">Nenhum pedido registrado ainda.</p>
                ) : (
                    <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                        {recentOrders.map((order) => (
                            <div key={order.id} className="flex items-center justify-between py-3 text-sm">
                                <div>
                                    <span className="font-semibold text-zinc-950 dark:text-white">
                                        {order.order_number}
                                    </span>
                                    <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                                        {order.recipient_name} · {orderStatusLabel(order.status)}
                                    </span>
                                </div>
                                <span className="font-semibold text-zinc-950 dark:text-white">
                                    {formatBRL(order.total)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </StoreLayout>
    );
}
