import { Head, router } from '@inertiajs/react';
import { PackageIcon, TagIcon, TruckIcon } from 'lucide-react';
import { useState } from 'react';

import AdminNav from '@/components/AdminNav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StoreLayout from '@/layouts/StoreLayout';
import { formatBRL, orderStatusLabel, paymentMethodLabel } from '@/lib/format';
import type { Order } from '@/types/store';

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

    return (
        <StoreLayout>
            <Head title="Pedidos Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Gestão de Pedidos & Despacho</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Atualize o status operacional dos pedidos e defina códigos de rastreamento reais.
                </p>
            </div>

            <AdminNav />

            <div className="mb-6">
                <Tabs
                    value={statusFilter || 'all'}
                    onValueChange={(value) => filterStatus(value === 'all' ? '' : value)}
                >
                    <TabsList>
                        <TabsTrigger value="all">Todos</TabsTrigger>
                        <TabsTrigger value="pending">Pendente</TabsTrigger>
                        <TabsTrigger value="confirmed">Confirmado</TabsTrigger>
                        <TabsTrigger value="shipped">Enviado</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {orders.length === 0 ? (
                <Empty className="border bg-card py-12 shadow-xs">
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <PackageIcon />
                        </EmptyMedia>
                        <EmptyTitle>Nenhum pedido encontrado</EmptyTitle>
                        <EmptyDescription>Nenhum pedido corresponde ao filtro selecionado.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            ) : (
                <section className="flex flex-col gap-4">
                    {orders.map((order) => {
                        const draft = drafts[order.id] ?? {
                            status: order.status,
                            tracking_code: order.tracking_code ?? '',
                        };
                        return (
                            <Card key={order.id} className="shadow-xs">
                                <CardHeader className="flex flex-col justify-between gap-4 border-b lg:flex-row lg:items-center">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <CardTitle className="font-mono text-base font-bold">
                                                {order.order_number}
                                            </CardTitle>
                                            <Badge variant="secondary">{orderStatusLabel(order.status)}</Badge>
                                            {order.coupon_code && (
                                                <Badge className="bg-success/15 font-mono text-success">
                                                    <TagIcon data-icon="inline-start" />
                                                    Cupom {order.coupon_code}
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {order.recipient_name} · {order.shipping_city}/{order.shipping_state} (
                                            {order.shipping_cep}) · {order.shipping_label} ·{' '}
                                            {paymentMethodLabel(order.payment_method)}
                                        </p>
                                    </div>

                                    <div className="text-left lg:text-right">
                                        <p className="text-lg font-bold text-foreground tabular-nums">
                                            {formatBRL(order.total)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {order.items?.length ?? 0} item(ns) · Frete {formatBRL(order.shipping_cost)}
                                        </p>
                                    </div>
                                </CardHeader>

                                {order.items && order.items.length > 0 && (
                                    <CardContent className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                                        {order.items.map((item) => (
                                            <div key={item.id} className="flex justify-between gap-2">
                                                <span className="text-foreground">
                                                    {item.quantity}x {item.product_name}
                                                </span>
                                                <span className="font-medium tabular-nums">
                                                    {formatBRL(item.line_total)}
                                                </span>
                                            </div>
                                        ))}
                                    </CardContent>
                                )}

                                <Separator />

                                <CardFooter className="flex flex-wrap items-end justify-between gap-3 bg-transparent">
                                    <div className="flex flex-wrap gap-3">
                                        <Field className="w-40">
                                            <FieldLabel htmlFor={`order-status-${order.id}`} className="text-xs">
                                                Status
                                            </FieldLabel>
                                            <Select
                                                value={draft.status}
                                                onValueChange={(value) => updateDraft(order.id, { status: value })}
                                            >
                                                <SelectTrigger
                                                    id={`order-status-${order.id}`}
                                                    size="sm"
                                                    className="w-full"
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectItem value="pending">Pendente</SelectItem>
                                                        <SelectItem value="confirmed">Confirmado</SelectItem>
                                                        <SelectItem value="shipped">Enviado</SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </Field>

                                        <Field className="w-48">
                                            <FieldLabel htmlFor={`order-tracking-${order.id}`} className="text-xs">
                                                Código de rastreio
                                            </FieldLabel>
                                            <Input
                                                id={`order-tracking-${order.id}`}
                                                type="text"
                                                value={draft.tracking_code}
                                                onChange={(e) =>
                                                    updateDraft(order.id, {
                                                        tracking_code: e.target.value.toUpperCase(),
                                                    })
                                                }
                                                placeholder="LR123456BR"
                                                className="h-7 font-mono text-xs uppercase"
                                            />
                                        </Field>
                                    </div>

                                    <Button
                                        type="button"
                                        size="sm"
                                        className="bg-brand text-brand-foreground hover:bg-brand/90"
                                        onClick={() => saveOrder(order)}
                                    >
                                        <TruckIcon data-icon="inline-start" />
                                        Atualizar despacho
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </section>
            )}
        </StoreLayout>
    );
}
