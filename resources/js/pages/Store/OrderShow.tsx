import { Head, Link } from '@inertiajs/react';
import { ArrowLeftIcon, CreditCardIcon, MapPinIcon, ShieldCheckIcon, TruckIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import StoreLayout from '@/layouts/StoreLayout';
import { formatBRL, formatWeight, orderStatusLabel, paymentMethodLabel } from '@/lib/format';
import type { Order } from '@/types/store';

interface Props {
    order: Order;
}

export default function OrderShow({ order }: Props) {
    return (
        <StoreLayout>
            <Head title={`Pedido ${order.order_number} — LojaRust`} />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-2">
                    <div>
                        <Button variant="ghost" size="sm" asChild className="-ml-2">
                            <Link href="/orders">
                                <ArrowLeftIcon data-icon="inline-start" />
                                Meus Pedidos
                            </Link>
                        </Button>
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Pedido {order.order_number}
                    </h1>
                </div>

                <Badge className="bg-success/15 px-3 py-1 text-xs font-semibold text-success">
                    {orderStatusLabel(order.status)}
                </Badge>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card className="shadow-xs lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="text-base">Itens do Pedido</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-5">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Produto</TableHead>
                                    <TableHead className="text-right">Unitário</TableHead>
                                    <TableHead className="text-right">Peso</TableHead>
                                    <TableHead className="text-right">Subtotal</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {(order.items ?? []).map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="whitespace-normal font-medium text-foreground">
                                            {item.quantity}x {item.product_name}
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground tabular-nums">
                                            {formatBRL(item.unit_price)}
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground tabular-nums">
                                            {formatWeight(item.weight_grams)}
                                        </TableCell>
                                        <TableCell className="text-right font-semibold text-foreground tabular-nums">
                                            {formatBRL(item.line_total)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        <Separator />

                        <div className="flex flex-col gap-2 text-sm">
                            <div className="flex justify-between text-muted-foreground">
                                <span>Subtotal</span>
                                <span className="tabular-nums">{formatBRL(order.subtotal)}</span>
                            </div>
                            {order.coupon_code && Number(order.coupon_discount) > 0 && (
                                <div className="flex justify-between text-success">
                                    <span>Cupom ({order.coupon_code})</span>
                                    <span className="tabular-nums">- {formatBRL(order.coupon_discount)}</span>
                                </div>
                            )}
                            {Number(order.discount) > 0 && (
                                <div className="flex justify-between text-success">
                                    <span>Desconto Pix</span>
                                    <span className="tabular-nums">- {formatBRL(order.discount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-muted-foreground">
                                <span>Frete ({order.shipping_label})</span>
                                <span className="tabular-nums">
                                    {Number(order.shipping_cost) === 0 ? 'Grátis' : formatBRL(order.shipping_cost)}
                                </span>
                            </div>
                            <Separator />
                            <div className="flex justify-between text-base font-semibold text-foreground">
                                <span>Total pago</span>
                                <span className="tabular-nums">{formatBRL(order.total)}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <aside className="flex flex-col gap-4">
                    <Card className="shadow-xs">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <MapPinIcon className="size-4 text-muted-foreground" />
                                Entrega & Rastreamento
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 text-sm">
                            <p className="font-medium text-foreground">{order.recipient_name}</p>
                            <p className="text-muted-foreground">
                                {order.shipping_street}, {order.shipping_number}
                                {order.shipping_complement ? ` — ${order.shipping_complement}` : ''}
                            </p>
                            <p className="text-muted-foreground">
                                {order.shipping_neighborhood} · {order.shipping_city}/{order.shipping_state}
                            </p>
                            <p className="text-muted-foreground">CEP {order.shipping_cep}</p>

                            <div className="mt-3 flex flex-col gap-1 rounded-xl border bg-muted/40 p-3 text-xs">
                                <p className="flex items-center gap-1.5 text-muted-foreground">
                                    <TruckIcon className="size-3.5" />
                                    Modalidade: <strong className="text-foreground">{order.shipping_label}</strong>
                                </p>
                                <p className="text-muted-foreground">
                                    Prazo estimado:{' '}
                                    <strong className="text-foreground">{order.shipping_days} dia(s)</strong>
                                </p>
                                {order.tracking_code && (
                                    <p className="text-muted-foreground">
                                        Rastreio:{' '}
                                        <strong className="font-mono text-foreground">{order.tracking_code}</strong>
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-xs">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <CreditCardIcon className="size-4 text-muted-foreground" />
                                Pagamento & Verificação
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-1.5 text-sm">
                            <p className="font-medium text-foreground">{paymentMethodLabel(order.payment_method)}</p>
                            <p className="text-xs text-muted-foreground">
                                Peso total: {formatWeight(order.total_weight_grams)}
                            </p>
                            {order.verified_at && (
                                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-success">
                                    <ShieldCheckIcon className="size-4 shrink-0" />
                                    Estoque, cupom e valores verificados transacionalmente no MySQL.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </aside>
            </div>
        </StoreLayout>
    );
}
