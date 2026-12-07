import { Head, useForm } from '@inertiajs/react';
import { FlameIcon, SaveIcon, SnowflakeIcon, SparklesIcon, TreePineIcon } from 'lucide-react';

import AdminNav from '@/components/AdminNav';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import StoreLayout from '@/layouts/StoreLayout';
import type { Coupon, StoreSetting } from '@/types/store';

interface Props {
    settings: StoreSetting;
    coupons: Coupon[];
}

const PRESETS = [
    {
        id: 'natal',
        label: 'Especial de Natal',
        Icon: TreePineIcon,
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
        label: 'Black Friday / Ofertas',
        Icon: FlameIcon,
        hero_badge: 'Semana Tech · Descontos Relâmpago',
        hero_title: 'Ofertas Imperdíveis em Hardware & Setup',
        hero_subtitle: 'Preços especiais, cupons acumulativos no checkout e envio imediato.',
        promo_banner_text: 'Esquenta Tech: até 15% OFF com cupons ativos + 5% extras no Pix!',
        snow_enabled: false,
    },
    {
        id: 'padrao',
        label: 'Padrão Clean',
        Icon: SparklesIcon,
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

    return (
        <StoreLayout>
            <Head title="Aparência & Natal — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                    Customizar Vitrine, Banners & Clima de Natal
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Troque o tema sazonal, ative neve na vitrine, edite os textos da campanha e o valor de frete grátis.
                </p>
            </div>

            <AdminNav />

            <div className="mb-6 flex flex-wrap gap-3">
                {PRESETS.map((preset) => {
                    const active = form.data.theme_preset === preset.id;
                    const PresetIcon = preset.Icon;
                    return (
                        <Button
                            key={preset.id}
                            type="button"
                            variant={active ? 'default' : 'outline'}
                            className={active ? 'bg-brand text-brand-foreground hover:bg-brand/90' : undefined}
                            onClick={() => applyPreset(preset)}
                        >
                            <PresetIcon data-icon="inline-start" />
                            {preset.label}
                        </Button>
                    );
                })}
            </div>

            <Card className="shadow-xs">
                <CardHeader>
                    <CardTitle className="text-base">Textos da Vitrine & Campanha Sazonal</CardTitle>
                    <CardDescription>
                        Ajuste os textos do topo da loja, cupom em destaque, regra de frete grátis e clima natalino.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={submit}>
                        <FieldGroup className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="appearance-theme">Tema da campanha</FieldLabel>
                                <Select
                                    value={form.data.theme_preset}
                                    onValueChange={(value) =>
                                        form.setData('theme_preset', value as StoreSetting['theme_preset'])
                                    }
                                >
                                    <SelectTrigger id="appearance-theme" className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="natal">Natal (Verde & Vermelho + Neve)</SelectItem>
                                            <SelectItem value="black_friday">
                                                Black Friday (Escuro & Dourado)
                                            </SelectItem>
                                            <SelectItem value="padrao">Padrão Clean</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field data-invalid={Boolean(form.errors.free_shipping_threshold) || undefined}>
                                <FieldLabel htmlFor="appearance-shipping">Frete grátis PAC a partir de (R$)</FieldLabel>
                                <Input
                                    id="appearance-shipping"
                                    type="text"
                                    value={form.data.free_shipping_threshold}
                                    onChange={(e) => form.setData('free_shipping_threshold', e.target.value)}
                                    aria-invalid={Boolean(form.errors.free_shipping_threshold) || undefined}
                                />
                                <FieldError>{form.errors.free_shipping_threshold}</FieldError>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="appearance-badge">Selo do Hero</FieldLabel>
                                <Input
                                    id="appearance-badge"
                                    type="text"
                                    value={form.data.hero_badge}
                                    onChange={(e) => form.setData('hero_badge', e.target.value)}
                                />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="appearance-coupon">Cupom destacado na barra superior</FieldLabel>
                                <Select
                                    value={form.data.promo_banner_coupon_code || 'none'}
                                    onValueChange={(value) =>
                                        form.setData('promo_banner_coupon_code', value === 'none' ? '' : value)
                                    }
                                >
                                    <SelectTrigger id="appearance-coupon" className="w-full">
                                        <SelectValue placeholder="Nenhum" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="none">Nenhum</SelectItem>
                                            {coupons.map((c) => (
                                                <SelectItem key={c.id} value={c.code}>
                                                    {c.code} — {c.title}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="appearance-title">Título principal (Hero)</FieldLabel>
                                <Input
                                    id="appearance-title"
                                    type="text"
                                    value={form.data.hero_title}
                                    onChange={(e) => form.setData('hero_title', e.target.value)}
                                />
                            </Field>

                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="appearance-subtitle">Subtítulo (Hero)</FieldLabel>
                                <Textarea
                                    id="appearance-subtitle"
                                    rows={2}
                                    value={form.data.hero_subtitle}
                                    onChange={(e) => form.setData('hero_subtitle', e.target.value)}
                                />
                            </Field>

                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="appearance-banner">Texto da barra superior de promoção</FieldLabel>
                                <Input
                                    id="appearance-banner"
                                    type="text"
                                    value={form.data.promo_banner_text}
                                    onChange={(e) => form.setData('promo_banner_text', e.target.value)}
                                />
                            </Field>

                            <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
                                <div className="flex flex-wrap gap-6">
                                    <Field orientation="horizontal" className="w-auto">
                                        <Switch
                                            id="appearance-promo-enabled"
                                            checked={form.data.promo_banner_enabled}
                                            onCheckedChange={(checked) => form.setData('promo_banner_enabled', checked)}
                                        />
                                        <FieldLabel htmlFor="appearance-promo-enabled" className="font-normal">
                                            Mostrar barra superior de promoção
                                        </FieldLabel>
                                    </Field>
                                    <Field orientation="horizontal" className="w-auto">
                                        <Switch
                                            id="appearance-snow-enabled"
                                            checked={form.data.snow_enabled}
                                            onCheckedChange={(checked) => form.setData('snow_enabled', checked)}
                                        />
                                        <FieldLabel
                                            htmlFor="appearance-snow-enabled"
                                            className="inline-flex items-center gap-1.5 font-normal"
                                        >
                                            <SnowflakeIcon className="size-3.5 text-muted-foreground" />
                                            Efeito sutil de neve (no tema Natal)
                                        </FieldLabel>
                                    </Field>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                    className="bg-brand text-brand-foreground hover:bg-brand/90"
                                >
                                    {form.processing ? (
                                        <Spinner data-icon="inline-start" />
                                    ) : (
                                        <SaveIcon data-icon="inline-start" />
                                    )}
                                    {form.processing ? 'Salvando...' : 'Salvar configurações'}
                                </Button>
                            </div>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </StoreLayout>
    );
}
