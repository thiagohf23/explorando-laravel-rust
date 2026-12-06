import { Head, useForm } from '@inertiajs/react';

import AdminNav from '../../components/AdminNav';
import StoreLayout from '../../layouts/StoreLayout';
import type { Coupon, StoreSetting } from '../../types/store';

interface Props {
    settings: StoreSetting;
    coupons: Coupon[];
}

const PRESETS = [
    {
        id: 'natal',
        label: '🎄 Especial de Natal',
        hero_badge: 'Especial de Natal · Edição Tech 2026',
        hero_title: 'Natal LojaRust: Upgrade completo no seu setup',
        hero_subtitle:
            'Aproveite os cupons natalinos, entrega expressa com cálculo em tempo real e desconto extra no Pix.',
        promo_banner_text:
            'Natal Tech: use o cupom NATAL15 para 15% OFF acima de R$ 200 ou FRETENATAL para frete grátis!',
        snow_enabled: true,
    },
    {
        id: 'black_friday',
        label: '⚡ Black Friday / Ofertas',
        hero_badge: 'Semana Tech · Descontos Relâmpago',
        hero_title: 'Ofertas Imperdíveis em Hardware & Setup',
        hero_subtitle: 'Preços especiais, cupons acumulativos no checkout e envio imediato.',
        promo_banner_text: 'Esquenta Tech: até 15% OFF com cupons ativos + 5% extras no Pix!',
        snow_enabled: false,
    },
    {
        id: 'padrao',
        label: '✨ Padrão Clean',
        hero_badge: 'LojaRust · Laravel for Rust + MySQL',
        hero_title: 'Hardware & Setup de Alta Performance',
        hero_subtitle: 'Catálogo completo com verificação transacional de estoque e frete calculado por CEP.',
        promo_banner_text: 'Confira nossos cupons disponíveis na vitrine e economize no seu pedido!',
        snow_enabled: false,
    },
] as const;

export default function AdminAppearance({ settings, coupons }: Props) {
    const form = useForm({
        theme_preset: settings.theme_preset,
        hero_badge: settings.hero_badge,
        hero_title: settings.hero_title,
        hero_subtitle: settings.hero_subtitle,
        promo_banner_enabled: settings.promo_banner_enabled,
        promo_banner_text: settings.promo_banner_text,
        promo_banner_coupon_code: settings.promo_banner_coupon_code ?? '',
        free_shipping_threshold: String(settings.free_shipping_threshold),
        snow_enabled: settings.snow_enabled,
    });

    function applyPreset(preset: (typeof PRESETS)[number]) {
        form.setData({
            ...form.data,
            theme_preset: preset.id,
            hero_badge: preset.hero_badge,
            hero_title: preset.hero_title,
            hero_subtitle: preset.hero_subtitle,
            promo_banner_text: preset.promo_banner_text,
            snow_enabled: preset.snow_enabled,
        });
    }

    function submit(event: React.FormEvent) {
        event.preventDefault();
        form.patch('/admin/appearance', { preserveScroll: true });
    }

    const inputClass =
        'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

    return (
        <StoreLayout>
            <Head title="Aparência & Natal — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    Customizar Vitrine, Banners & Clima de Natal
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Troque o tema sazonal, ative neve na vitrine, edite os textos da campanha e o valor de frete grátis.
                </p>
            </div>

            <AdminNav />

            <div className="mb-6 flex flex-wrap gap-3">
                {PRESETS.map((preset) => (
                    <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                            form.data.theme_preset === preset.id
                                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-[#F53003] dark:bg-[#F53003]'
                                : 'border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
                        }`}
                    >
                        {preset.label}
                    </button>
                ))}
            </div>

            <form
                onSubmit={submit}
                className="grid grid-cols-1 gap-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900"
            >
                <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Tema da campanha
                    </label>
                    <select
                        value={form.data.theme_preset}
                        onChange={(e) => form.setData('theme_preset', e.target.value as StoreSetting['theme_preset'])}
                        className={inputClass}
                    >
                        <option value="natal">Natal (Verde & Vermelho + Neve)</option>
                        <option value="black_friday">Black Friday (Escuro & Dourado)</option>
                        <option value="padrao">Padrão Clean</option>
                    </select>
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Frete grátis PAC a partir de (R$)
                    </label>
                    <input
                        type="text"
                        value={form.data.free_shipping_threshold}
                        onChange={(e) => form.setData('free_shipping_threshold', e.target.value)}
                        className={inputClass}
                    />
                    {form.errors.free_shipping_threshold && (
                        <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                            {form.errors.free_shipping_threshold}
                        </p>
                    )}
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Selo do Hero
                    </label>
                    <input
                        type="text"
                        value={form.data.hero_badge}
                        onChange={(e) => form.setData('hero_badge', e.target.value)}
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Cupom destacado na barra superior
                    </label>
                    <select
                        value={form.data.promo_banner_coupon_code}
                        onChange={(e) => form.setData('promo_banner_coupon_code', e.target.value)}
                        className={inputClass}
                    >
                        <option value="">Nenhum</option>
                        {coupons.map((c) => (
                            <option key={c.id} value={c.code}>
                                {c.code} — {c.title}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Título principal (Hero)
                    </label>
                    <input
                        type="text"
                        value={form.data.hero_title}
                        onChange={(e) => form.setData('hero_title', e.target.value)}
                        className={inputClass}
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Subtítulo (Hero)
                    </label>
                    <textarea
                        rows={2}
                        value={form.data.hero_subtitle}
                        onChange={(e) => form.setData('hero_subtitle', e.target.value)}
                        className={inputClass}
                    />
                </div>

                <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                        Texto da barra superior de promoção
                    </label>
                    <input
                        type="text"
                        value={form.data.promo_banner_text}
                        onChange={(e) => form.setData('promo_banner_text', e.target.value)}
                        className={inputClass}
                    />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
                    <div className="flex flex-wrap gap-6 text-sm text-zinc-700 dark:text-zinc-300">
                        <label className="inline-flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={form.data.promo_banner_enabled}
                                onChange={(e) => form.setData('promo_banner_enabled', e.target.checked)}
                            />
                            Mostrar barra superior de promoção
                        </label>
                        <label className="inline-flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={form.data.snow_enabled}
                                onChange={(e) => form.setData('snow_enabled', e.target.checked)}
                            />
                            Efeito sutil de neve (no tema Natal)
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="cursor-pointer rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                    >
                        {form.processing ? 'Salvando...' : 'Salvar configurações'}
                    </button>
                </div>
            </form>
        </StoreLayout>
    );
}
