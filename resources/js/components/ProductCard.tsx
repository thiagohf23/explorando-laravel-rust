import { Link } from '@inertiajs/react';
import { ArmchairIcon, ArrowRightIcon, CheckIcon, CpuIcon, FlameIcon, ShoppingBagIcon, TruckIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { formatBRL, formatWeight, tokenBadgeClass, tokenGradientClass } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Product } from '@/types/store';

export default function ProductCard({
    product,
    wasAdded = false,
    onAddToCart,
}: {
    product: Product;
    wasAdded?: boolean;
    onAddToCart?: (product: Product, sourceEl: HTMLElement) => void;
}) {
    const icon = product.category_icon ?? '📦';
    const gradient = tokenGradientClass(product.category_color);
    const lowStock = product.stock > 0 && product.stock <= 5;
    const isElectronic = product.is_electronic ?? true;

    return (
        <Card className="group justify-between pt-0 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex flex-col gap-3">
                <div className={cn('bg-gradient-to-r px-5 pt-4 pb-3', gradient)}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-foreground uppercase">
                            <span>{icon}</span>
                            <span>{product.category}</span>
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant={isElectronic ? 'secondary' : 'outline'}>
                                {isElectronic ? (
                                    <CpuIcon data-icon="inline-start" />
                                ) : (
                                    <ArmchairIcon data-icon="inline-start" />
                                )}
                                {isElectronic ? 'Eletrônico' : 'Não eletrônico'}
                            </Badge>

                            {product.badge && (
                                <Badge variant="secondary" className={tokenBadgeClass(product.badge_color)}>
                                    {product.badge_icon && <span>{product.badge_icon}</span>}
                                    <span>{product.badge}</span>
                                </Badge>
                            )}
                        </div>
                    </div>

                    {(product.category_badge || product.is_best_seller || product.qualifies_free_shipping) && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {product.category_badge && <Badge variant="outline">{product.category_badge}</Badge>}
                            {product.is_best_seller && (
                                <Badge className="bg-warning text-warning-foreground">
                                    <FlameIcon data-icon="inline-start" />
                                    Mais vendido ({product.units_sold})
                                </Badge>
                            )}
                            {product.qualifies_free_shipping && (
                                <Badge className="bg-success text-success-foreground">
                                    <TruckIcon data-icon="inline-start" />
                                    Frete grátis
                                </Badge>
                            )}
                        </div>
                    )}
                </div>

                <CardHeader>
                    <CardTitle className="line-clamp-2 text-base transition group-hover:text-brand">
                        <Link href={`/products/${product.slug}`}>{product.name}</Link>
                    </CardTitle>
                    <CardDescription className="line-clamp-2">{product.description}</CardDescription>
                </CardHeader>
            </div>

            <CardContent className="flex flex-col gap-1 pt-2">
                <div className="flex items-baseline justify-between gap-2">
                    <span className="text-2xl font-semibold tracking-tight">{formatBRL(product.price)}</span>
                    <span
                        className={cn(
                            'text-xs font-medium',
                            product.stock === 0
                                ? 'text-destructive'
                                : lowStock
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-muted-foreground',
                        )}
                    >
                        {formatWeight(product.weight_grams)} ·{' '}
                        {product.stock > 0
                            ? lowStock
                                ? `Só ${product.stock} restando!`
                                : `${product.stock} em estoque`
                            : 'Esgotado'}
                    </span>
                </div>
            </CardContent>

            <CardFooter className="gap-2">
                {onAddToCart ? (
                    <>
                        <Button
                            type="button"
                            size="lg"
                            disabled={product.stock <= 0}
                            onClick={(e) => onAddToCart(product, e.currentTarget)}
                            className={cn(
                                'h-10 flex-1 touch-manipulation active:scale-95',
                                wasAdded
                                    ? 'bg-success text-success-foreground hover:bg-success/90'
                                    : 'bg-brand text-brand-foreground hover:bg-brand/90',
                            )}
                        >
                            {wasAdded ? (
                                <CheckIcon data-icon="inline-start" />
                            ) : (
                                <ShoppingBagIcon data-icon="inline-start" />
                            )}
                            {product.stock <= 0 ? 'Indisponível' : wasAdded ? 'Adicionado!' : 'Adicionar ao carrinho'}
                        </Button>
                        <Button variant="outline" size="lg" className="h-10" asChild>
                            <Link href={`/products/${product.slug}`}>Detalhes</Link>
                        </Button>
                    </>
                ) : (
                    <Button variant="outline" size="lg" className="h-10 w-full" asChild>
                        <Link href={`/products/${product.slug}`}>
                            Ver produto
                            <ArrowRightIcon data-icon="inline-end" />
                        </Link>
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}
