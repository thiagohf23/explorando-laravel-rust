import { router } from '@inertiajs/react';
import { CheckIcon, CopyIcon, GiftIcon, SparklesIcon, TicketPercentIcon } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { couponBenefitLabel, formatBRL } from '@/lib/format';
import type { Coupon } from '@/types/store';

export default function CouponBanners({
    coupons,
    appliedCode,
    themePreset = 'natal',
    compact = false,
}: {
    coupons: Coupon[];
    appliedCode?: string | null;
    themePreset?: string;
    compact?: boolean;
}) {
    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    if (coupons.length === 0) {
        return null;
    }

    function copyCode(code: string) {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(code);
        }
        setCopiedCode(code);
        window.setTimeout(() => setCopiedCode((current) => (current === code ? null : current)), 1800);
    }

    function applyCoupon(code: string) {
        router.post('/cart/coupon', { code }, { preserveScroll: true });
    }

    const accentCardClass =
        themePreset === 'natal'
            ? 'border-dashed border-red-300/70 bg-gradient-to-br from-red-50/70 via-card to-emerald-50/50 dark:border-red-900/60 dark:from-red-950/30 dark:via-card dark:to-emerald-950/20'
            : themePreset === 'black_friday'
              ? 'border-dashed border-amber-400/70 bg-gradient-to-br from-amber-50/60 via-card to-muted dark:border-amber-700/50 dark:from-card dark:to-amber-950/20'
              : 'border-dashed';

    return (
        <section className={cn('flex flex-col gap-3', !compact && 'mb-8')}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    {themePreset === 'natal' ? (
                        <GiftIcon className="size-4 text-brand" />
                    ) : (
                        <TicketPercentIcon className="size-4 text-brand" />
                    )}
                    <h2 className="text-sm font-semibold tracking-wide uppercase">Cupons Disponíveis</h2>
                </div>
                <span className="text-xs text-muted-foreground">Clique para copiar ou aplicar direto no carrinho</span>
            </div>

            <div className={cn('grid grid-cols-1 gap-4', !compact && 'md:grid-cols-3')}>
                {coupons.map((coupon) => {
                    const isApplied = appliedCode === coupon.code;
                    const isCopied = copiedCode === coupon.code;

                    return (
                        <Card
                            key={coupon.id}
                            size="sm"
                            className={cn('justify-between border shadow-xs', accentCardClass)}
                        >
                            <CardHeader>
                                <div className="flex items-center justify-between gap-2">
                                    <Badge className="bg-brand text-brand-foreground">
                                        <SparklesIcon data-icon="inline-start" />
                                        {couponBenefitLabel(coupon)}
                                    </Badge>
                                    {coupon.min_subtotal && Number(coupon.min_subtotal) > 0 && (
                                        <span className="text-xs font-medium text-muted-foreground">
                                            Mín. {formatBRL(coupon.min_subtotal)}
                                        </span>
                                    )}
                                </div>
                                <CardTitle className="mt-1">{coupon.title}</CardTitle>
                                <CardDescription>{coupon.description}</CardDescription>
                            </CardHeader>

                            <CardContent />

                            <CardFooter className="justify-between gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => copyCode(coupon.code)}
                                    className="font-mono font-bold tracking-wider"
                                >
                                    {isCopied ? (
                                        <>
                                            <CheckIcon data-icon="inline-start" />
                                            Copiado
                                        </>
                                    ) : (
                                        <>
                                            <CopyIcon data-icon="inline-start" />
                                            {coupon.code}
                                        </>
                                    )}
                                </Button>

                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={isApplied}
                                    onClick={() => applyCoupon(coupon.code)}
                                    className={cn(isApplied && 'bg-success text-success-foreground hover:bg-success')}
                                >
                                    {isApplied ? (
                                        <>
                                            <CheckIcon data-icon="inline-start" />
                                            Aplicado
                                        </>
                                    ) : (
                                        'Aplicar'
                                    )}
                                </Button>
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
        </section>
    );
}
