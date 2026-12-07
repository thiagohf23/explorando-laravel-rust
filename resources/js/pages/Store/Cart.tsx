import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangleIcon,
    ArrowLeftIcon,
    ArrowRightIcon,
    MinusIcon,
    PlusIcon,
    ShoppingBagIcon,
    TagIcon,
    TicketPercentIcon,
    Trash2Icon,
    TruckIcon,
} from 'lucide-react';

import CouponBanners from '@/components/CouponBanners';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldError } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import StoreLayout from '@/layouts/StoreLayout';
import { formatBRL, formatWeight } from '@/lib/format';
import type { AppliedCouponInfo, CartSummary, Coupon, SharedPageProps, ShippingQuote } from '@/types/store';

interface Props {
    summary: CartSummary;
    cep: string | null;
    shippingQuotes: ShippingQuote[] | null;
    freeShippingThreshold: string;
    appliedCoupon: AppliedCouponInfo | null;
    couponError: string | null;
    bannerCoupons: Coupon[];
}

export default function Cart({
    summary,
    cep,
    shippingQuotes,
    freeShippingThreshold,
    appliedCoupon,
    couponError,
    bannerCoupons,
}: Props) {
    const { auth, storeSettings } = usePage<SharedPageProps>().props;
    const cepForm = useForm({ cep: cep ?? '' });
    const couponForm = useForm({ code: '' });

    function updateQty(itemId: number, quantity: number) {
        router.patch(`/cart/items/${itemId}`, { quantity }, { preserveScroll: true });
    }

    function removeItem(itemId: number) {
        router.delete(`/cart/items/${itemId}`, { preserveScroll: true });
    }

    function calculateShipping(event: React.FormEvent) {
        event.preventDefault();
        cepForm.post('/cart/shipping', { preserveScroll: true });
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

    const subtotalAfterCoupon = appliedCoupon
        ? Math.max(0, Number(summary.subtotal) - Number(appliedCoupon.discount_amount))
        : Number(summary.subtotal);

    return (
        <StoreLayout>
            <Head title="Carrinho — LojaRust" />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Seu Carrinho</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {summary.total_units} unidade(s) · Peso total: {formatWeight(summary.total_weight_grams)}
                    </p>
                </div>
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/">
                        <ArrowLeftIcon data-icon="inline-start" />
                        Continuar comprando
                    </Link>
                </Button>
            </div>

            {summary.has_issues && (
                <Alert className="mb-6 border-warning/40 bg-warning/10 text-foreground">
                    <AlertTriangleIcon className="text-warning" />
                    <AlertTitle>Atenção na verificação do carrinho</AlertTitle>
                    <AlertDescription>
                        <ul className="mt-1 list-disc pl-5">
                            {summary.issues.map((issue) => (
                                <li key={issue}>{issue}</li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            {summary.items.length === 0 ? (
                <div className="flex flex-col gap-8">
                    <Empty className="border bg-card py-12 shadow-xs">
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <ShoppingBagIcon />
                            </EmptyMedia>
                            <EmptyTitle>Seu carrinho está vazio</EmptyTitle>
                            <EmptyDescription>
                                Explore o catálogo e adicione produtos para simular o frete, aplicar cupons e fechar o
                                pedido.
                            </EmptyDescription>
                        </EmptyHeader>
                        <EmptyContent>
                            <Button asChild size="lg" className="bg-brand text-brand-foreground hover:bg-brand/90">
                                <Link href="/">
                                    Ir para a vitrine
                                    <ArrowRightIcon data-icon="inline-end" />
                                </Link>
                            </Button>
                        </EmptyContent>
                    </Empty>

                    <CouponBanners coupons={bannerCoupons} themePreset={storeSettings?.theme_preset} />
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <div className="flex flex-col gap-4 lg:col-span-2">
                        {summary.items.map((item) => (
                            <Card key={item.id} size="sm" className="shadow-xs">
                                <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div className="flex flex-col gap-1">
                                        <div>
                                            <Badge variant="outline" className="text-[10px] uppercase">
                                                {item.category}
                                            </Badge>
                                        </div>
                                        <Link
                                            href={`/products/${item.product_slug}`}
                                            className="text-base font-semibold text-foreground transition hover:text-brand"
                                        >
                                            {item.product_name}
                                        </Link>
                                        <p className="text-xs text-muted-foreground">
                                            {formatBRL(item.unit_price)} cada · {formatWeight(item.weight_grams)} ·
                                            Estoque: {item.available_stock}
                                        </p>
                                        {item.issue && (
                                            <p className="text-xs font-medium text-destructive">{item.issue}</p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                                        <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-0.5">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                aria-label="Diminuir quantidade"
                                                onClick={() => updateQty(item.id, item.quantity - 1)}
                                            >
                                                <MinusIcon />
                                            </Button>
                                            <span className="min-w-8 text-center text-sm font-medium tabular-nums">
                                                {item.quantity}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                aria-label="Aumentar quantidade"
                                                disabled={item.quantity >= item.available_stock}
                                                onClick={() => updateQty(item.id, item.quantity + 1)}
                                            >
                                                <PlusIcon />
                                            </Button>
                                        </div>

                                        <div className="flex flex-col items-end gap-1 text-right">
                                            <p className="text-sm font-semibold text-foreground tabular-nums">
                                                {formatBRL(item.line_total)}
                                            </p>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="xs"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => removeItem(item.id)}
                                            >
                                                <Trash2Icon data-icon="inline-start" />
                                                Remover
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}

                        <div className="pt-2">
                            <CouponBanners
                                coupons={bannerCoupons}
                                appliedCode={appliedCoupon?.code}
                                themePreset={storeSettings?.theme_preset}
                                compact
                            />
                        </div>
                    </div>

                    <aside className="flex flex-col gap-6">
                        <Card className="shadow-xs">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <TicketPercentIcon className="size-4 text-brand" />
                                    Cupom de Desconto
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2">
                                {appliedCoupon ? (
                                    <div className="flex items-center justify-between gap-2 rounded-xl border border-success/30 bg-success/10 p-3 text-xs">
                                        <div className="flex flex-col gap-0.5">
                                            <span className="inline-flex items-center gap-1 font-mono font-bold text-success">
                                                <TagIcon className="size-3.5" />
                                                {appliedCoupon.code}
                                            </span>
                                            <span className="text-muted-foreground">{appliedCoupon.title}</span>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="xs"
                                            className="text-destructive hover:text-destructive"
                                            onClick={removeCoupon}
                                        >
                                            Remover
                                        </Button>
                                    </div>
                                ) : (
                                    <form onSubmit={applyCoupon} className="flex gap-2">
                                        <Field
                                            data-invalid={Boolean(couponForm.errors.code) || undefined}
                                            className="flex-1"
                                        >
                                            <InputGroup>
                                                <InputGroupAddon align="inline-start">
                                                    <TagIcon />
                                                </InputGroupAddon>
                                                <InputGroupInput
                                                    type="text"
                                                    value={couponForm.data.code}
                                                    onChange={(e) =>
                                                        couponForm.setData('code', e.target.value.toUpperCase())
                                                    }
                                                    placeholder="Ex.: NATAL15"
                                                    className="font-mono uppercase"
                                                />
                                            </InputGroup>
                                        </Field>
                                        <Button type="submit" disabled={couponForm.processing}>
                                            {couponForm.processing ? <Spinner data-icon="inline-start" /> : null}
                                            Aplicar
                                        </Button>
                                    </form>
                                )}

                                <FieldError>{couponForm.errors.code}</FieldError>
                                {couponError && <p className="text-xs text-warning">{couponError}</p>}
                            </CardContent>
                        </Card>

                        <Card className="shadow-xs">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <TruckIcon className="size-4 text-muted-foreground" />
                                    Calcular Frete
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Frete grátis no Econômico (PAC) a partir de {formatBRL(freeShippingThreshold)}.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3">
                                <form onSubmit={calculateShipping} className="flex gap-2">
                                    <Field data-invalid={Boolean(cepForm.errors.cep) || undefined} className="flex-1">
                                        <InputGroup>
                                            <InputGroupAddon align="inline-start">
                                                <TruckIcon />
                                            </InputGroupAddon>
                                            <InputGroupInput
                                                type="text"
                                                value={cepForm.data.cep}
                                                onChange={(e) => cepForm.setData('cep', e.target.value)}
                                                placeholder="01310-100"
                                            />
                                        </InputGroup>
                                    </Field>
                                    <Button type="submit" disabled={cepForm.processing}>
                                        {cepForm.processing ? <Spinner data-icon="inline-start" /> : null}
                                        Calcular
                                    </Button>
                                </form>

                                <FieldError>{cepForm.errors.cep}</FieldError>

                                {shippingQuotes && (
                                    <>
                                        <Separator />
                                        <div className="flex flex-col gap-2">
                                            {shippingQuotes.map((quote) => (
                                                <div
                                                    key={quote.method}
                                                    className="flex items-start justify-between gap-2 rounded-lg border bg-muted/40 p-3 text-xs"
                                                >
                                                    <div>
                                                        <p className="font-semibold text-foreground">{quote.label}</p>
                                                        <p className="text-muted-foreground">
                                                            {quote.days} dia(s) útil(eis) · {quote.region_name}
                                                        </p>
                                                    </div>
                                                    <span className="font-semibold text-foreground tabular-nums">
                                                        {Number(quote.cost) === 0 ? 'Grátis' : formatBRL(quote.cost)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="shadow-xs">
                            <CardHeader>
                                <CardTitle className="text-base">Resumo</CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2.5 text-sm">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Subtotal dos produtos</span>
                                    <span className="font-medium text-foreground tabular-nums">
                                        {formatBRL(summary.subtotal)}
                                    </span>
                                </div>
                                {appliedCoupon && Number(appliedCoupon.discount_amount) > 0 && (
                                    <div className="flex justify-between text-success">
                                        <span>Cupom ({appliedCoupon.code})</span>
                                        <span className="tabular-nums">
                                            - {formatBRL(appliedCoupon.discount_amount)}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Peso total</span>
                                    <span className="tabular-nums">{formatWeight(summary.total_weight_grams)}</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between text-base font-semibold text-foreground">
                                    <span>Total estimado</span>
                                    <span className="tabular-nums">{formatBRL(subtotalAfterCoupon)}</span>
                                </div>
                            </CardContent>
                            <CardFooter className="flex-col items-stretch gap-2.5 bg-transparent">
                                {summary.can_checkout ? (
                                    <Button
                                        asChild
                                        size="lg"
                                        className="w-full bg-brand text-brand-foreground hover:bg-brand/90"
                                    >
                                        <Link href="/checkout">
                                            Ir para Verificação e Checkout
                                            <ArrowRightIcon data-icon="inline-end" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <Button type="button" size="lg" disabled className="w-full">
                                        Ir para Verificação e Checkout
                                    </Button>
                                )}
                                {!auth?.user && summary.can_checkout && (
                                    <p className="text-center text-xs text-muted-foreground">
                                        Na próxima etapa, entre ou crie sua conta mantendo este carrinho e cupons
                                        salvos.
                                    </p>
                                )}
                            </CardFooter>
                        </Card>
                    </aside>
                </div>
            )}
        </StoreLayout>
    );
}
