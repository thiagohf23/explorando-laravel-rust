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
