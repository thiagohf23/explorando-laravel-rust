import { Head, Link } from '@inertiajs/react';
import { ArrowLeftIcon, ArrowRightIcon, PackageIcon, TagIcon, TruckIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import StoreLayout from '@/layouts/StoreLayout';
import { formatBRL, orderStatusLabel, paymentMethodLabel } from '@/lib/format';
import type { Order } from '@/types/store';

interface Props {
    orders: Order[];
}

export default function Orders({ orders }: Props) {
    return (
        <StoreLayout>
            <Head title="Meus Pedidos — LojaRust" />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Meus Pedidos</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Acompanhe pedidos confirmados, rastreamento e detalhes de entrega.
                    </p>
                </div>
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/">
                        <ArrowLeftIcon data-icon="inline-start" />
                        Voltar à vitrine
                    </Link>
                </Button>
            </div>

            {orders.length === 0 ? (
                <Empty className="border bg-card py-12 shadow-xs">
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <PackageIcon />
                        </EmptyMedia>
                        <EmptyTitle>Nenhum pedido realizado ainda</EmptyTitle>
                        <EmptyDescription>
                            Quando você finalizar sua compra, o acompanhamento aparecerá aqui.
                        </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Button asChild size="lg" className="bg-brand text-brand-foreground hover:bg-brand/90">
                            <Link href="/">Explorar produtos</Link>
                        </Button>
                    </EmptyContent>
                </Empty>
            ) : (
                <div className="flex flex-col gap-4">
                    {orders.map((order) => (
                        <Card key={order.id} className="shadow-xs">
                            <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-base font-semibold text-foreground">
                                            {order.order_number}
                                        </span>
                                        <Badge className="bg-success/15 text-success">
                                            {orderStatusLabel(order.status)}
                                        </Badge>
                                        {order.coupon_code && (
                                            <Badge variant="outline" className="border-brand/30 font-mono text-brand">
                                                <TagIcon data-icon="inline-start" />
                                                Cupom {order.coupon_code}
                                            </Badge>
                                        )}
                                        {order.tracking_code && (
                                            <Badge variant="secondary" className="font-mono">
                                                <TruckIcon data-icon="inline-start" />
                                                {order.tracking_code}
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {order.shipping_label} ({order.shipping_days}d úteis) ·{' '}
                                        {paymentMethodLabel(order.payment_method)} · CEP {order.shipping_cep}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {order.items?.length ?? 0} item(ns) · Destinatário: {order.recipient_name}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between gap-4 sm:justify-end">
                                    <span className="text-lg font-semibold text-foreground tabular-nums">
                                        {formatBRL(order.total)}
                                    </span>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={`/orders/${order.id}`}>
                                            Ver detalhes
                                            <ArrowRightIcon data-icon="inline-end" />
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </StoreLayout>
    );
}
