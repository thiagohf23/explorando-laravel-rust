import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangleIcon,
    ArrowLeftIcon,
    BarcodeIcon,
    CheckCircle2Icon,
    CreditCardIcon,
    MapPinIcon,
    PlusIcon,
    QrCodeIcon,
    ShieldCheckIcon,
    ShoppingBagIcon,
    TagIcon,
    TicketPercentIcon,
    TruckIcon,
} from 'lucide-react';
import { useState } from 'react';

import AddressForm from '@/components/AddressForm';
import CouponBanners from '@/components/CouponBanners';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldTitle } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import StoreLayout from '@/layouts/StoreLayout';
import { formatBRL, formatWeight } from '@/lib/format';
import type { Address, AppliedCouponInfo, CartSummary, Coupon, SharedPageProps, ShippingQuote } from '@/types/store';

interface Props {
    summary: CartSummary;
    addresses: Address[];
    selectedAddressId: number | null;
    selectedCep: string | null;
    shippingQuotes: ShippingQuote[] | null;
    selectedShippingMethod: string;
    selectedPaymentMethod: string;
    appliedCoupon: AppliedCouponInfo | null;
    couponError: string | null;
    bannerCoupons: Coupon[];
    previewTotals: {
        subtotal: string;
        couponDiscount: string;
        discount: string;
        shippingCost: string;
        total: string;
    };
}

export default function Checkout({
    summary,
    addresses,
    selectedAddressId,
    selectedCep,
    shippingQuotes,
    selectedShippingMethod,
    selectedPaymentMethod,
    appliedCoupon,
    couponError,
    bannerCoupons,
    previewTotals,
}: Props) {
    const { storeSettings } = usePage<SharedPageProps>().props;
    const [showNewAddressForm, setShowNewAddressForm] = useState(addresses.length === 0);

    const checkoutForm = useForm({
        address_id: selectedAddressId ?? 0,
        shipping_method: selectedShippingMethod,
        payment_method: selectedPaymentMethod,
    });
    const couponForm = useForm({ code: '' });

    function refreshPreview(next: { address_id?: number; shipping_method?: string; payment_method?: string }) {
        const address_id = next.address_id ?? checkoutForm.data.address_id;
        const shipping_method = next.shipping_method ?? checkoutForm.data.shipping_method;
        const payment_method = next.payment_method ?? checkoutForm.data.payment_method;

        checkoutForm.setData({ address_id, shipping_method, payment_method });

        router.get(
            '/checkout',
            {
                address_id: address_id || undefined,
                shipping_method,
                payment_method,
            },
            {
                preserveScroll: true,
                replace: true,
            },
        );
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

    function submitOrder(event: React.FormEvent) {
        event.preventDefault();
        checkoutForm.post('/checkout');
    }

    if (summary.items.length === 0) {
        return (
            <StoreLayout>
                <Head title="Checkout — LojaRust" />
                <Empty className="border bg-card py-12 shadow-xs">
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <ShoppingBagIcon />
                        </EmptyMedia>
                        <EmptyTitle>Seu carrinho está vazio</EmptyTitle>
                        <EmptyDescription>
                            Adicione itens ao carrinho antes de prosseguir para o checkout.
                        </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Button asChild size="lg" className="bg-brand text-brand-foreground hover:bg-brand/90">
                            <Link href="/">Voltar à vitrine</Link>
                        </Button>
                    </EmptyContent>
                </Empty>
            </StoreLayout>
        );
    }

    const canSubmit = summary.can_checkout && checkoutForm.data.address_id > 0 && Boolean(shippingQuotes?.length);
    const errorsMap = checkoutForm.errors as Record<string, string>;

    return (
        <StoreLayout>
            <Head title="Verificação e Checkout — LojaRust" />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Verificação & Checkout</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Confirme estoque, cupom promocional, endereço de entrega, frete calculado e pagamento.
                    </p>
                </div>
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/cart">
                        <ArrowLeftIcon data-icon="inline-start" />
                        Editar carrinho
                    </Link>
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="flex flex-col gap-6 lg:col-span-2">
                    <Card className="shadow-xs">
                        <CardHeader>
                            <CardTitle className="text-base">1. Verificação de Itens & Estoque</CardTitle>
                            <CardAction>
                                <Badge
                                    className={
                                        summary.can_checkout
                                            ? 'bg-success/15 text-success'
                                            : 'bg-destructive/15 text-destructive'
                                    }
                                >
                                    {summary.can_checkout ? (
                                        <CheckCircle2Icon data-icon="inline-start" />
                                    ) : (
                                        <AlertTriangleIcon data-icon="inline-start" />
                                    )}
                                    {summary.can_checkout
                                        ? 'Disponibilidade verificada'
                                        : 'Ajuste necessário no carrinho'}
                                </Badge>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3">
                            {summary.items.map((item, idx) => (
                                <div key={item.id}>
                                    {idx > 0 && <Separator className="mb-3" />}
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <div>
                                            <p className="font-medium text-foreground">
                                                {item.quantity}x {item.product_name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatBRL(item.unit_price)} cada · Estoque atual:{' '}
                                                {item.available_stock}
                                            </p>
                                            {item.issue && (
                                                <p className="mt-1 text-xs font-medium text-destructive">
                                                    {item.issue}
                                                </p>
                                            )}
                                        </div>
                                        <span className="font-semibold text-foreground tabular-nums">
                                            {formatBRL(item.line_total)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="shadow-xs">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <MapPinIcon className="size-4 text-muted-foreground" />
                                2. Endereço de Entrega
                            </CardTitle>
                            <CardAction>
                                <Button
                                    type="button"
                                    variant="link"
                                    size="sm"
                                    className="text-brand"
                                    onClick={() => setShowNewAddressForm((v) => !v)}
                                >
                                    {!showNewAddressForm && <PlusIcon data-icon="inline-start" />}
                                    {showNewAddressForm ? 'Ocultar formulário' : 'Novo endereço'}
                                </Button>
                            </CardAction>
                        </CardHeader>

                        <CardContent className="flex flex-col gap-4">
                            {addresses.length > 0 && (
                                <RadioGroup
                                    value={checkoutForm.data.address_id > 0 ? String(checkoutForm.data.address_id) : ''}
                                    onValueChange={(value) => refreshPreview({ address_id: Number(value) })}
                                    className="grid-cols-1 gap-3 sm:grid-cols-2"
                                >
                                    {addresses.map((address) => {
                                        const radioId = `checkout-address-${address.id}`;
                                        return (
                                            <FieldLabel
                                                key={address.id}
                                                htmlFor={radioId}
                                                className="cursor-pointer font-normal"
                                            >
                                                <Field orientation="horizontal" className="items-start">
                                                    <RadioGroupItem
                                                        value={String(address.id)}
                                                        id={radioId}
                                                        className="mt-0.5"
                                                    />
                                                    <FieldContent>
                                                        <FieldTitle>
                                                            <span>{address.label}</span>
                                                            {address.is_default && (
                                                                <Badge variant="secondary" className="text-[10px]">
                                                                    Padrão
                                                                </Badge>
                                                            )}
                                                        </FieldTitle>
                                                        <FieldDescription className="text-xs">
                                                            <span className="block font-medium text-foreground">
                                                                {address.recipient_name}
                                                            </span>
                                                            <span className="block">
                                                                {address.street}, {address.number}
                                                                {address.complement ? ` — ${address.complement}` : ''}
                                                            </span>
                                                            <span className="block">
                                                                {address.neighborhood} · {address.city}/{address.state}{' '}
                                                                · CEP {address.cep}
                                                            </span>
                                                        </FieldDescription>
                                                    </FieldContent>
                                                </Field>
                                            </FieldLabel>
                                        );
                                    })}
                                </RadioGroup>
                            )}

                            <FieldError>{checkoutForm.errors.address_id}</FieldError>

                            {showNewAddressForm && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="mb-3 text-sm font-medium text-foreground">
                                            Cadastrar novo endereço
                                        </p>
                                        <AddressForm
                                            submitLabel="Adicionar e usar endereço"
                                            onSaved={() => setShowNewAddressForm(false)}
                                        />
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-xs">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <TruckIcon className="size-4 text-muted-foreground" />
                                3. Opções de Frete {selectedCep ? `(${selectedCep})` : ''}
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Peso total do pacote: {formatWeight(summary.total_weight_grams)}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {!shippingQuotes ? (
                                <Alert className="border-warning/40 bg-warning/10">
                                    <AlertTriangleIcon className="text-warning" />
                                    <AlertTitle>Endereço necessário</AlertTitle>
                                    <AlertDescription>
                                        Cadastre e selecione um endereço acima para calcular as modalidades de frete.
                                    </AlertDescription>
                                </Alert>
                            ) : (
                                <RadioGroup
                                    value={checkoutForm.data.shipping_method}
                                    onValueChange={(value) => refreshPreview({ shipping_method: value })}
                                    className="gap-3"
                                >
                                    {shippingQuotes.map((quote) => {
                                        const radioId = `checkout-shipping-${quote.method}`;
                                        return (
                                            <FieldLabel
                                                key={quote.method}
                                                htmlFor={radioId}
                                                className="cursor-pointer font-normal"
                                            >
                                                <Field
                                                    orientation="horizontal"
                                                    className="items-center justify-between"
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <RadioGroupItem
                                                            value={quote.method}
                                                            id={radioId}
                                                            className="mt-0.5"
                                                        />
                                                        <FieldContent>
                                                            <FieldTitle>{quote.label}</FieldTitle>
                                                            <FieldDescription className="text-xs">
                                                                {quote.description} · Prazo estimado: {quote.days}{' '}
                                                                dia(s) útil(eis)
                                                            </FieldDescription>
                                                        </FieldContent>
                                                    </div>
                                                    <span className="shrink-0 font-semibold text-foreground tabular-nums">
                                                        {Number(quote.cost) === 0 ? 'Grátis' : formatBRL(quote.cost)}
                                                    </span>
                                                </Field>
                                            </FieldLabel>
                                        );
                                    })}
                                </RadioGroup>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-xs">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <TicketPercentIcon className="size-4 text-brand" />
                                4. Cupom & Pagamento
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-5">
                            <div className="rounded-xl border bg-muted/40 p-4">
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Cupom de desconto
                                </p>
                                {appliedCoupon ? (
                                    <div className="mt-2 flex items-center justify-between text-xs">
                                        <span className="inline-flex items-center gap-1.5 font-mono font-bold text-success">
                                            <TagIcon className="size-3.5" />
                                            {appliedCoupon.code} — {appliedCoupon.title}
                                        </span>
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
                                    <form onSubmit={applyCoupon} className="mt-2 flex gap-2">
                                        <InputGroup className="bg-background">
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
                                        <Button type="submit" disabled={couponForm.processing}>
                                            {couponForm.processing ? <Spinner data-icon="inline-start" /> : null}
                                            Aplicar
                                        </Button>
                                    </form>
                                )}
                                <FieldError className="mt-1.5">{couponForm.errors.code}</FieldError>
                                {couponError && <p className="mt-1.5 text-xs text-warning">{couponError}</p>}
                            </div>

                            <RadioGroup
                                value={checkoutForm.data.payment_method}
                                onValueChange={(value) => refreshPreview({ payment_method: value })}
                                className="grid-cols-1 gap-3 sm:grid-cols-3"
                            >
                                {[
                                    { value: 'pix', label: 'Pix', hint: '5% de desconto na hora', Icon: QrCodeIcon },
                                    {
                                        value: 'credit_card',
                                        label: 'Cartão de Crédito',
                                        hint: 'Até 6x sem juros',
                                        Icon: CreditCardIcon,
                                    },
                                    {
                                        value: 'boleto',
                                        label: 'Boleto Bancário',
                                        hint: 'Compensação em 1 dia útil',
                                        Icon: BarcodeIcon,
                                    },
                                ].map(({ value, label, hint, Icon }) => {
                                    const radioId = `checkout-payment-${value}`;
                                    return (
                                        <FieldLabel
                                            key={value}
                                            htmlFor={radioId}
                                            className="cursor-pointer font-normal"
                                        >
                                            <Field orientation="horizontal" className="items-start">
                                                <RadioGroupItem value={value} id={radioId} className="mt-0.5" />
                                                <FieldContent>
                                                    <FieldTitle>
                                                        <Icon className="size-4 text-muted-foreground" />
                                                        <span>{label}</span>
                                                    </FieldTitle>
                                                    <FieldDescription className="text-xs">{hint}</FieldDescription>
                                                </FieldContent>
                                            </Field>
                                        </FieldLabel>
                                    );
                                })}
                            </RadioGroup>
                        </CardContent>
                    </Card>

                    <CouponBanners
                        coupons={bannerCoupons}
                        appliedCode={appliedCoupon?.code}
                        themePreset={storeSettings?.theme_preset}
                        compact
                    />
                </div>

                <aside>
                    <form onSubmit={submitOrder} className="sticky top-24">
                        <Card className="shadow-xs">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <ShieldCheckIcon className="size-4 text-success" />
                                    Resumo Verificado
                                </CardTitle>
                            </CardHeader>

                            <CardContent className="flex flex-col gap-2.5 text-sm">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Subtotal ({summary.total_units} itens)</span>
                                    <span className="tabular-nums">{formatBRL(previewTotals.subtotal)}</span>
                                </div>
                                {Number(previewTotals.couponDiscount) > 0 && (
                                    <div className="flex justify-between text-success">
                                        <span>Cupom ({appliedCoupon?.code})</span>
                                        <span className="tabular-nums">
                                            - {formatBRL(previewTotals.couponDiscount)}
                                        </span>
                                    </div>
                                )}
                                {Number(previewTotals.discount) > 0 && (
                                    <div className="flex justify-between text-success">
                                        <span>Desconto Pix (5%)</span>
                                        <span className="tabular-nums">- {formatBRL(previewTotals.discount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Frete</span>
                                    <span className="tabular-nums">
                                        {Number(previewTotals.shippingCost) === 0
                                            ? 'Grátis'
                                            : formatBRL(previewTotals.shippingCost)}
                                    </span>
                                </div>
                                <Separator />
                                <div className="flex justify-between text-base font-semibold text-foreground">
                                    <span>Total</span>
                                    <span className="tabular-nums">{formatBRL(previewTotals.total)}</span>
                                </div>

                                {(errorsMap.cart || errorsMap.coupon) && (
                                    <Alert variant="destructive" className="mt-2">
                                        <AlertTriangleIcon />
                                        <AlertDescription>{errorsMap.cart || errorsMap.coupon}</AlertDescription>
                                    </Alert>
                                )}
                            </CardContent>

                            <CardFooter className="bg-transparent">
                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={!canSubmit || checkoutForm.processing}
                                    className="w-full bg-brand text-brand-foreground hover:bg-brand/90"
                                >
                                    {checkoutForm.processing ? (
                                        <Spinner data-icon="inline-start" />
                                    ) : (
                                        <ShieldCheckIcon data-icon="inline-start" />
                                    )}
                                    {checkoutForm.processing ? 'Processando pedido...' : 'Confirmar Pedido'}
                                </Button>
                            </CardFooter>
                        </Card>
                    </form>
                </aside>
            </div>
        </StoreLayout>
    );
}
