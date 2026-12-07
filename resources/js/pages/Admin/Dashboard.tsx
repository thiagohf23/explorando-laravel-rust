import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangleIcon,
    ArrowRightIcon,
    FlameIcon,
    FolderTreeIcon,
    PackageIcon,
    SearchIcon,
    ShoppingBagIcon,
    SnowflakeIcon,
    SparklesIcon,
} from 'lucide-react';

import AdminNav from '@/components/AdminNav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import StoreLayout from '@/layouts/StoreLayout';
import { formatBRL, orderStatusLabel } from '@/lib/format';
import type { Order, Product, SearchTerm, StoreSetting } from '@/types/store';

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
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Painel Administrativo</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Telemetria real de vendas e buscas, gestão de categorias, badges, pedidos e campanha da vitrine.
                </p>
            </div>

            <AdminNav />

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Link href="/admin/products" className="group block">
                    <Card className="h-full shadow-xs transition group-hover:ring-foreground/25">
                        <CardHeader>
                            <CardDescription className="text-xs font-medium tracking-wider uppercase">
                                Produtos ativos
                            </CardDescription>
                            <CardAction>
                                <PackageIcon className="size-4 text-muted-foreground" />
                            </CardAction>
                            <CardTitle className="text-3xl font-semibold tabular-nums">
                                {stats.activeProductsCount}
                                <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                                    / {stats.productsCount}
                                </span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-warning">{stats.lowStockCount} com estoque baixo (≤ 5)</p>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/admin/categories" className="group block">
                    <Card className="h-full shadow-xs transition group-hover:ring-foreground/25">
                        <CardHeader>
                            <CardDescription className="text-xs font-medium tracking-wider uppercase">
                                Categorias & Badges
                            </CardDescription>
                            <CardAction>
                                <FolderTreeIcon className="size-4 text-muted-foreground" />
                            </CardAction>
                            <CardTitle className="text-3xl font-semibold tabular-nums">
                                {stats.categoriesCount}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-muted-foreground">
                                {stats.electronicCategoriesCount} eletrônicas · {stats.badgesCount} badges
                            </p>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/admin/orders" className="group block">
                    <Card className="h-full shadow-xs transition group-hover:ring-foreground/25">
                        <CardHeader>
                            <CardDescription className="text-xs font-medium tracking-wider uppercase">
                                Pedidos & Receita
                            </CardDescription>
                            <CardAction>
                                <ShoppingBagIcon className="size-4 text-muted-foreground" />
                            </CardAction>
                            <CardTitle className="text-2xl font-semibold tabular-nums">
                                {formatBRL(stats.totalRevenue)}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="inline-flex items-center gap-1 text-xs text-success">
                                <span>{stats.ordersCount} pedido(s) · gerenciar envio</span>
                                <ArrowRightIcon className="size-3" />
                            </p>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/admin/appearance" className="group block">
                    <Card className="h-full shadow-xs transition group-hover:ring-foreground/25">
                        <CardHeader>
                            <CardDescription className="text-xs font-medium tracking-wider uppercase">
                                Campanha ({stats.couponsCount} cupons)
                            </CardDescription>
                            <CardAction>
                                <SparklesIcon className="size-4 text-muted-foreground" />
                            </CardAction>
                            <CardTitle className="text-xl font-semibold capitalize">
                                {settings.theme_preset === 'natal'
                                    ? 'Especial de Natal'
                                    : settings.theme_preset === 'black_friday'
                                      ? 'Black Friday'
                                      : 'Padrão Clean'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <SnowflakeIcon className="size-3.5" />
                                Neve: {settings.snow_enabled ? 'Ativada' : 'Desativada'} · Frete ≥{' '}
                                {formatBRL(settings.free_shipping_threshold)}
                            </p>
                        </CardContent>
                    </Card>
                </Link>
            </section>

            <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card className="shadow-xs">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <FlameIcon className="size-4 text-warning" />
                            Produtos Mais Vendidos (Real)
                        </CardTitle>
                        <CardAction>
                            <Button variant="link" size="xs" className="text-brand" asChild>
                                <Link href="/admin/orders">
                                    Ver pedidos
                                    <ArrowRightIcon data-icon="inline-end" />
                                </Link>
                            </Button>
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        {bestSellers.length === 0 ? (
                            <p className="text-sm text-muted-foreground">Nenhuma venda confirmada registrada ainda.</p>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Produto</TableHead>
                                        <TableHead>Categoria</TableHead>
                                        <TableHead className="text-right">Vendas</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {bestSellers.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="whitespace-normal font-medium text-foreground">
                                                {item.name}
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground">
                                                {item.category_icon} {item.category}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Badge className="bg-warning/15 font-semibold text-warning tabular-nums">
                                                    {item.units_sold ?? 0} un.
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>

                <Card className="shadow-xs">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <SearchIcon className="size-4 text-muted-foreground" />
                            Termos Mais Buscados pelos Clientes
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {topSearches.length === 0 ? (
                            <p className="text-sm text-muted-foreground">Nenhuma busca registrada ainda.</p>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Termo</TableHead>
                                        <TableHead className="text-right">Buscas</TableHead>
                                        <TableHead className="text-right">Resultados</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {topSearches.map((term) => (
                                        <TableRow key={term.id}>
                                            <TableCell className="font-mono font-semibold text-foreground">
                                                <span className="flex items-center gap-2">
                                                    <span>“{term.term}”</span>
                                                    {term.last_results_count === 0 && (
                                                        <Badge variant="destructive" className="text-[10px]">
                                                            Sem resultado
                                                        </Badge>
                                                    )}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right text-xs text-muted-foreground tabular-nums">
                                                {term.hits_count}x
                                            </TableCell>
                                            <TableCell className="text-right text-xs text-muted-foreground tabular-nums">
                                                {term.last_results_count} item(ns)
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </section>

            <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card className="shadow-xs">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <AlertTriangleIcon className="size-4 text-warning" />
                            Estoque Crítico (≤ 5 unidades)
                        </CardTitle>
                        <CardAction>
                            <Button variant="link" size="xs" className="text-brand" asChild>
                                <Link href="/admin/products">
                                    Repor estoque
                                    <ArrowRightIcon data-icon="inline-end" />
                                </Link>
                            </Button>
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        {lowStockProducts.length === 0 ? (
                            <p className="text-sm text-success">
                                Todos os produtos ativos estão com estoque confortável.
                            </p>
                        ) : (
                            <Table>
                                <TableBody>
                                    {lowStockProducts.map((product) => (
                                        <TableRow key={product.id}>
                                            <TableCell className="whitespace-normal font-medium text-foreground">
                                                {product.name}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Badge
                                                    variant={product.stock === 0 ? 'destructive' : 'secondary'}
                                                    className={
                                                        product.stock > 0
                                                            ? 'bg-warning/15 font-semibold text-warning'
                                                            : undefined
                                                    }
                                                >
                                                    {product.stock} restante(s)
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>

                <Card className="shadow-xs">
                    <CardHeader>
                        <CardTitle className="text-base">Pedidos Recentes</CardTitle>
                        <CardAction>
                            <Button variant="link" size="xs" className="text-brand" asChild>
                                <Link href="/admin/orders">
                                    Gerenciar todos
                                    <ArrowRightIcon data-icon="inline-end" />
                                </Link>
                            </Button>
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        {recentOrders.length === 0 ? (
                            <p className="text-sm text-muted-foreground">Nenhum pedido registrado ainda.</p>
                        ) : (
                            <Table>
                                <TableBody>
                                    {recentOrders.map((order) => (
                                        <TableRow key={order.id}>
                                            <TableCell>
                                                <span className="font-mono font-semibold text-foreground">
                                                    {order.order_number}
                                                </span>
                                                <span className="ml-2 text-xs text-muted-foreground">
                                                    {order.recipient_name} · {orderStatusLabel(order.status)}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right font-semibold text-foreground tabular-nums">
                                                {formatBRL(order.total)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </section>
        </StoreLayout>
    );
}
