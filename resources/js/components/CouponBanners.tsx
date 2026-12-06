import { router } from '@inertiajs/react';
import { useState } from 'react';

import { couponBenefitLabel, formatBRL } from '../lib/format';
import type { Coupon } from '../types/store';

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

    const accentBorder =
        themePreset === 'natal'
            ? 'border-red-300/80 bg-gradient-to-br from-red-50 via-white to-emerald-50/70 dark:border-red-900/70 dark:from-red-950/40 dark:via-zinc-900 dark:to-emerald-950/30'
            : themePreset === 'black_friday'
              ? 'border-amber-300/80 bg-gradient-to-br from-amber-50 via-white to-zinc-100 dark:border-amber-700/60 dark:from-zinc-900 dark:via-zinc-900 dark:to-amber-950/30'
              : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900';

    return (
        <section className={compact ? 'space-y-3' : 'mb-8'}>
            <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="text-base">{themePreset === 'natal' ? '🎁' : '🎟️'}</span>
                    <h2 className="text-sm font-semibold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                        Cupons Disponíveis
                    </h2>
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    Clique para copiar ou aplicar direto no carrinho
                </span>
            </div>

            <div className={compact ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 gap-4 md:grid-cols-3'}>
                {coupons.map((coupon) => {
                    const isApplied = appliedCode === coupon.code;
                    return (
                        <div
                            key={coupon.id}
                            className={`relative flex flex-col justify-between rounded-2xl border border-dashed p-4 shadow-xs transition hover:-translate-y-0.5 ${accentBorder}`}
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-[#F53003] px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white">
                                        {couponBenefitLabel(coupon)}
                                    </span>
                                    {coupon.min_subtotal && Number(coupon.min_subtotal) > 0 && (
                                        <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                                            Mín. {formatBRL(coupon.min_subtotal)}
                                        </span>
                                    )}
                                </div>

                                <h3 className="mt-2.5 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                                    {coupon.title}
                                </h3>
                                <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                                    {coupon.description}
                                </p>
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
                                <button
                                    type="button"
                                    onClick={() => copyCode(coupon.code)}
                                    className="cursor-pointer rounded-lg border border-zinc-300 bg-white/90 px-2.5 py-1.5 font-mono text-xs font-bold tracking-wider text-zinc-900 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
                                >
                                    {copiedCode === coupon.code ? '✓ Copiado!' : coupon.code}
                                </button>

                                <button
                                    type="button"
                                    disabled={isApplied}
                                    onClick={() => applyCoupon(coupon.code)}
                                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                        isApplied
                                            ? 'bg-emerald-600 text-white opacity-90'
                                            : 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200'
                                    }`}
                                >
                                    {isApplied ? 'Aplicado' : 'Aplicar'}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
