import { Head, Link } from '@inertiajs/react';

import AdminNav from '../../components/AdminNav';
import StoreLayout from '../../layouts/StoreLayout';
import { formatBRL, orderStatusLabel } from '../../lib/format';
import type { Order, Product, SearchTerm, StoreSetting } from '../../types/store';

interface Props {
    stats: {
        productsCount: number;
        activeProductsCount: number;
        lowStockCount: number;
        categoriesCount: number;
        electronicCategoriesCount: number;
        badgesCount: number;
        couponsCount: number;
        ordersCount: number;
        totalRevenue: string;
    };
    lowStockProducts: Product[];
    bestSellers: Product[];
    topSearches: SearchTerm[];
    recentOrders: Order[];
    settings: StoreSetting;
}

export default function Dashboard({
    stats,
    lowStockProducts,
    bestSellers,
    topSearches,
    recentOrders,
    settings,
}: Props) {
    return (
        <StoreLayout>
            <Head title="Painel Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    Painel Administrativo
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Telemetria real de vendas e buscas, gestão de categorias, badges, pedidos e campanha da vitrine.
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
                    href="/admin/categories"
                    className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                    <p className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-400">
                        Categorias & Badges
                    </p>
                    <p className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-white">{stats.categoriesCount}</p>
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                        {stats.electronicCategoriesCount} eletrônicas · {stats.badgesCount} badges
                    </p>
                </Link>

                <Link
                    href="/admin/orders"
                    className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                    <p className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-400">Pedidos & Receita</p>
                    <p className="mt-2 text-2xl font-semibold text-zinc-950 dark:text-white">
                        {formatBRL(stats.totalRevenue)}
                    </p>
                    <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
                        {stats.ordersCount} pedido(s) · gerenciar envio →
                    </p>
                </Link>

                <Link
                    href="/admin/appearance"
                    className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                >
                    <p className="text-xs font-medium text-zinc-500 uppercase dark:text-zinc-400">
                        Campanha ({stats.couponsCount} cupons)
                    </p>
                    <p className="mt-2 text-xl font-semibold text-zinc-950 capitalize dark:text-white">
                        {settings.theme_preset === 'natal' ? '🎄 Natal' : settings.theme_preset}
                    </p>
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                        Neve: {settings.snow_enabled ? 'Ativada' : 'Desativada'} · Frete ≥{' '}
                        {formatBRL(settings.free_shipping_threshold)}
                    </p>
                </Link>
            </section>

            <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                            🔥 Produtos Mais Vendidos (Real)
                        </h2>
                        <Link href="/admin/orders" className="text-xs font-medium text-[#F53003] hover:underline">
                            Ver pedidos →
                        </Link>
                    </div>
                    {bestSellers.length === 0 ? (
                        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
                            Nenhuma venda confirmada registrada ainda.
                        </p>
                    ) : (
                        <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                            {bestSellers.map((item) => (
                                <li key={item.id} className="flex items-center justify-between py-2.5 text-sm">
                                    <div>
                                        <span className="font-medium text-zinc-950 dark:text-white">{item.name}</span>
                                        <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                                            {item.category_icon} {item.category}
                                        </span>
                                    </div>
                                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/70 dark:text-amber-200">
                                        {item.units_sold ?? 0} un.
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                        🔍 Termos Mais Buscados pelos Clientes
                    </h2>
                    {topSearches.length === 0 ? (
                        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">Nenhuma busca registrada ainda.</p>
                    ) : (
                        <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                            {topSearches.map((term) => (
                                <li key={term.id} className="flex items-center justify-between py-2.5 text-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                                            “{term.term}”
                                        </span>
                                        {term.last_results_count === 0 && (
                                            <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                                                Sem resultado
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                        {term.hits_count} busca(s) · {term.last_results_count} item(ns)
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>

            <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
                            ⚠️ Estoque Crítico (≤ 5 unidades)
                        </h2>
                        <Link href="/admin/products" className="text-xs font-medium text-[#F53003] hover:underline">
                            Repor estoque →
                        </Link>
                    </div>
                    {lowStockProducts.length === 0 ? (
                        <p className="mt-3 text-sm text-emerald-700 dark:text-emerald-400">
                            Todos os produtos ativos estão com estoque confortável.
                        </p>
                    ) : (
                        <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                            {lowStockProducts.map((product) => (
                                <li key={product.id} className="flex items-center justify-between py-2.5 text-sm">
                                    <span className="font-medium text-zinc-950 dark:text-white">{product.name}</span>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                            product.stock === 0
                                                ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                                        }`}
                                    >
                                        {product.stock} restante(s)
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Pedidos Recentes</h2>
                        <Link href="/admin/orders" className="text-xs font-medium text-[#F53003] hover:underline">
                            Gerenciar todos →
                        </Link>
                    </div>
                    {recentOrders.length === 0 ? (
                        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">Nenhum pedido registrado ainda.</p>
                    ) : (
                        <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                            {recentOrders.map((order) => (
                                <div key={order.id} className="flex items-center justify-between py-2.5 text-sm">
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
                </div>
            </section>
        </StoreLayout>
    );
}
