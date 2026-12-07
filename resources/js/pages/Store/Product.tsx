import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArmchairIcon,
    ArrowLeftIcon,
    ArrowRightIcon,
    CheckIcon,
    CpuIcon,
    FlameIcon,
    SearchIcon,
    ShoppingCartIcon,
    TruckIcon,
    ZapIcon,
} from 'lucide-react';
import { useState } from 'react';

import CouponBanners from '@/components/CouponBanners';
import ProductCard from '@/components/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import StoreLayout from '@/layouts/StoreLayout';
import { triggerFlyToCart } from '@/lib/flyToCart';
import { formatBRL, formatWeight, tokenBadgeClass } from '@/lib/format';
import type { Coupon, Product, SearchTerm, SharedPageProps, ShippingQuote } from '@/types/store';

interface Props {
    product: Product;
    related: Product[];
    bannerCoupons: Coupon[];
    topSearchTerms: SearchTerm[];
    shippingPreview: ShippingQuote[] | null;
    previewCep: string;
}

export default function ProductPage({
    product,
    related,
    bannerCoupons,
    topSearchTerms,
    shippingPreview,
    previewCep,
}: Props) {
    const { storeSettings } = usePage<SharedPageProps>().props;
    const [quantity, setQuantity] = useState(1);
    const [justAdded, setJustAdded] = useState(false);

    const isElectronic = product.is_electronic ?? true;

    function submitCart(buyNow: boolean, sourceEl?: HTMLElement) {
        if (!buyNow && sourceEl) {
            triggerFlyToCart(sourceEl, product.category_icon ?? '🛍️');
            setJustAdded(true);
        }

        router.post(
            '/cart/items',
            {
                product_id: product.id,
                quantity,
                buy_now: buyNow,
            },
            {
                preserveScroll: !buyNow,
                onFinish: () => {
                    if (!buyNow) {
                        window.setTimeout(() => setJustAdded(false), 1200);
                    }
                },
            },
        );
    }

    return (
        <StoreLayout>
            <Head title={`${product.name} — LojaRust`} />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/">
                        <ArrowLeftIcon data-icon="inline-start" />
                        Voltar para a vitrine
                    </Link>
                </Button>
                <Button variant="link" size="sm" asChild className="text-muted-foreground hover:text-foreground">
                    <Link href={`/?category=${encodeURIComponent(product.category)}`}>
                        Ver tudo em {product.category}
                        <ArrowRightIcon data-icon="inline-end" />
                    </Link>
                </Button>
            </div>

            <Card className="shadow-xs">
                <CardContent className="grid grid-cols-1 gap-8 pt-2 lg:grid-cols-5">
                    <div className="flex flex-col gap-5 lg:col-span-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                <span>{product.category_icon ?? '📦'}</span>
                                <span>{product.category}</span>
                            </span>
                            <Badge variant={isElectronic ? 'secondary' : 'outline'}>
                                {isElectronic ? (
                                    <CpuIcon data-icon="inline-start" />
                                ) : (
                                    <ArmchairIcon data-icon="inline-start" />
                                )}
                                {isElectronic ? 'Eletrônico' : 'Não eletrônico'}
                            </Badge>
                            {product.category_badge && <Badge variant="outline">{product.category_badge}</Badge>}
                            {product.badge && (
                                <Badge className={tokenBadgeClass(product.badge_color)}>
                                    {product.badge_icon && <span>{product.badge_icon}</span>}
                                    <span>{product.badge}</span>
                                </Badge>
                            )}
                            {product.is_best_seller && (
                                <Badge className="bg-warning text-warning-foreground">
                                    <FlameIcon data-icon="inline-start" />
                                    Mais vendido ({product.units_sold})
                                </Badge>
                            )}
                        </div>

                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight text-foreground">{product.name}</h1>
                            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                                {product.description}
                            </p>
                        </div>

                        <dl className="grid grid-cols-2 gap-4 rounded-xl border bg-muted/40 p-4 text-sm sm:grid-cols-3">
                            <div>
                                <dt className="text-muted-foreground">Peso para frete</dt>
                                <dd className="mt-1 font-semibold text-foreground">
                                    {formatWeight(product.weight_grams)}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">Disponibilidade</dt>
                                <dd className="mt-1 font-semibold text-foreground">
                                    {product.stock > 0 ? `${product.stock} unidade(s)` : 'Esgotado'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">Desconto Pix</dt>
                                <dd className="mt-1 font-semibold text-success">5% off no checkout</dd>
                            </div>
                        </dl>

                        {shippingPreview && shippingPreview.length > 0 && (
                            <Card size="sm" className="bg-muted/20">
                                <CardContent className="flex flex-col gap-3">
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                                            <TruckIcon className="size-4 text-muted-foreground" />
                                            Estimativa de entrega (CEP {previewCep})
                                        </span>
                                        <Link href="/cart" className="font-medium text-brand hover:underline">
                                            Alterar CEP no carrinho
                                        </Link>
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                        {shippingPreview.map((quote) => (
                                            <div
                                                key={quote.method}
                                                className="rounded-lg border bg-card px-3 py-2 text-xs"
                                            >
                                                <p className="font-semibold text-foreground">{quote.label}</p>
                                                <p className="text-muted-foreground">
                                                    {quote.days} dia(s) ·{' '}
                                                    {Number(quote.cost) === 0 ? 'Grátis' : formatBRL(quote.cost)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    <Card className="bg-muted/30 lg:col-span-2">
                        <CardHeader>
                            <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                Preço unitário
                            </span>
                            <CardTitle className="text-3xl font-semibold text-foreground">
                                {formatBRL(product.price)}
                            </CardTitle>
                            <p className="text-xs text-muted-foreground">
                                {product.qualifies_free_shipping
                                    ? 'Este item já garante frete grátis no PAC!'
                                    : `Frete grátis no PAC a partir de ${formatBRL(storeSettings?.free_shipping_threshold ?? 299)}`}
                            </p>
                        </CardHeader>

                        <CardContent className="flex-1">
                            <Separator className="mb-5" />
                            <Field>
                                <FieldLabel htmlFor="product-quantity">Quantidade</FieldLabel>
                                <Input
                                    id="product-quantity"
                                    type="number"
                                    min={1}
                                    max={Math.max(1, product.stock)}
                                    value={quantity}
                                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                                    className="w-28 bg-background"
                                />
                            </Field>
                        </CardContent>

                        <CardFooter className="flex-col items-stretch gap-2.5 bg-transparent">
                            <Button
                                type="button"
                                size="lg"
                                disabled={product.stock <= 0}
                                onClick={(e) => submitCart(false, e.currentTarget)}
                                className={
                                    justAdded
                                        ? 'bg-success text-success-foreground hover:bg-success/90'
                                        : 'bg-brand text-brand-foreground hover:bg-brand/90'
                                }
                            >
                                {justAdded ? (
                                    <CheckIcon data-icon="inline-start" />
                                ) : (
                                    <ShoppingCartIcon data-icon="inline-start" />
                                )}
                                {product.stock <= 0
                                    ? 'Esgotado'
                                    : justAdded
                                      ? 'Adicionado ao carrinho!'
                                      : 'Adicionar ao carrinho'}
                            </Button>

                            <Button
                                type="button"
                                size="lg"
                                variant="outline"
                                disabled={product.stock <= 0}
                                onClick={() => submitCart(true)}
                            >
                                <ZapIcon data-icon="inline-start" />
                                Comprar agora
                            </Button>
                        </CardFooter>
                    </Card>
                </CardContent>
            </Card>

            <div className="mt-8">
                <CouponBanners coupons={bannerCoupons} themePreset={storeSettings?.theme_preset} />
            </div>

            {topSearchTerms.length > 0 && (
                <Card className="mt-6 shadow-xs" size="sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-1.5 text-sm">
                            <SearchIcon className="size-4 text-muted-foreground" />
                            Buscas populares para continuar explorando
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                        {topSearchTerms.map((item) => (
                            <Button key={item.id} variant="outline" size="xs" className="rounded-full" asChild>
                                <Link href={`/?q=${encodeURIComponent(item.term)}`}>
                                    <span>{item.term}</span>
                                    <span className="text-muted-foreground">({item.hits_count})</span>
                                </Link>
                            </Button>
                        ))}
                    </CardContent>
                </Card>
            )}

            {related.length > 0 && (
                <section className="mt-10">
                    <h2 className="mb-4 text-lg font-semibold text-foreground">Produtos Relacionados</h2>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {related.map((item) => (
                            <ProductCard key={item.id} product={item} />
                        ))}
                    </div>
                </section>
            )}
        </StoreLayout>
    );
}
