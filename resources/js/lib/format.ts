import type { Coupon } from '../types/store';

export function formatBRL(value: string | number): string {
    const numeric = typeof value === 'number' ? value : Number(value);
    if (Number.isNaN(numeric)) {
        return 'R$ 0,00';
    }
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(numeric);
}

export function formatWeight(grams: number): string {
    if (grams >= 1000) {
        return `${(grams / 1000).toFixed(2).replace('.', ',')} kg`;
    }
    return `${grams} g`;
}

export function paymentMethodLabel(method: string): string {
    switch (method) {
        case 'pix':
            return 'Pix (5% de desconto)';
        case 'credit_card':
            return 'Cartão de Crédito';
        case 'boleto':
            return 'Boleto Bancário';
        default:
            return method;
    }
}

export function orderStatusLabel(status: string): string {
    switch (status) {
        case 'pending':
            return 'Pendente';
        case 'confirmed':
            return 'Confirmado e Verificado';
        case 'shipped':
            return 'Enviado';
        default:
            return status;
    }
}

export const COLOR_TOKEN_OPTIONS = [
    { value: 'rose', label: 'Vermelho / Natal' },
    { value: 'emerald', label: 'Esmeralda' },
    { value: 'sky', label: 'Azul Tech' },
    { value: 'amber', label: 'Âmbar / Ouro' },
    { value: 'violet', label: 'Violeta' },
    { value: 'orange', label: 'Laranja Rust' },
    { value: 'zinc', label: 'Neutro' },
] as const;

const GRADIENT_BY_TOKEN: Record<string, string> = {
    rose: 'from-rose-500/15 via-orange-500/10 to-transparent',
    emerald: 'from-emerald-500/15 via-teal-500/10 to-transparent',
    sky: 'from-sky-500/15 via-indigo-500/10 to-transparent',
    amber: 'from-amber-500/15 via-orange-500/10 to-transparent',
    violet: 'from-violet-500/15 via-fuchsia-500/10 to-transparent',
    orange: 'from-orange-500/15 via-red-500/10 to-transparent',
    zinc: 'from-zinc-500/10 via-transparent to-transparent',
};

const BADGE_BY_TOKEN: Record<string, string> = {
    rose: 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200',
    emerald: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200',
    sky: 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-200',
    amber: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-200',
    violet: 'bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-200',
    orange: 'bg-orange-100 text-[#F53003] dark:bg-red-950/70 dark:text-red-200',
    zinc: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200',
};

export function tokenGradientClass(token?: string | null): string {
    return GRADIENT_BY_TOKEN[token ?? 'zinc'] ?? GRADIENT_BY_TOKEN.zinc;
}

export function tokenBadgeClass(token?: string | null): string {
    return BADGE_BY_TOKEN[token ?? 'orange'] ?? BADGE_BY_TOKEN.orange;
}

export function couponBenefitLabel(coupon: Pick<Coupon, 'discount_type' | 'discount_value'>): string {
    switch (coupon.discount_type) {
        case 'percentage':
            return `${Number(coupon.discount_value)}% OFF`;
        case 'fixed':
            return `${formatBRL(coupon.discount_value)} OFF`;
        case 'free_shipping':
            return 'FRETE GRÁTIS';
    }
}
