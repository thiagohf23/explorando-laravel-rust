import { Head, router, useForm } from '@inertiajs/react';
import { EyeIcon, EyeOffIcon, PauseIcon, PlayIcon, PlusIcon, TicketPercentIcon, Trash2Icon } from 'lucide-react';

import AdminNav from '@/components/AdminNav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import StoreLayout from '@/layouts/StoreLayout';
import { couponBenefitLabel, formatBRL } from '@/lib/format';
import type { Coupon } from '@/types/store';

interface Props {
    coupons: Coupon[];
}

export default function AdminCoupons({ coupons }: Props) {
    const createForm = useForm({
        code: '',
        title: '',
        description: '',
        discount_type: 'percentage',
        discount_value: '10',
        min_subtotal: '',
        max_uses: '',
        expires_at: '',
        show_banner: true,
        is_active: true,
    });

    function submitCreate(event: React.FormEvent) {
        event.preventDefault();
        createForm.post('/admin/coupons', {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    }

    function toggleCoupon(coupon: Coupon, patch: { show_banner?: boolean; is_active?: boolean }) {
        router.patch(
            `/admin/coupons/${coupon.id}`,
            {
                code: coupon.code,
                title: coupon.title,
                description: coupon.description,
                discount_type: coupon.discount_type,
                discount_value: coupon.discount_value,
                min_subtotal: coupon.min_subtotal,
                max_uses: coupon.max_uses,
                expires_at: coupon.expires_at ? coupon.expires_at.slice(0, 10) : '',
                show_banner: patch.show_banner ?? coupon.show_banner,
                is_active: patch.is_active ?? coupon.is_active,
            },
            { preserveScroll: true },
        );
    }

    function removeCoupon(couponId: number) {
        router.delete(`/admin/coupons/${couponId}`, { preserveScroll: true });
    }

    return (
        <StoreLayout>
            <Head title="Cupons Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Cupons & Banners Promocionais</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Crie cupons percentuais, em valor fixo ou frete grátis e escolha quais aparecem nos banners da loja.
                </p>
            </div>

            <AdminNav />

            <Card className="mb-8 shadow-xs">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <TicketPercentIcon className="size-4 text-brand" />
                        Criar Cupom
                    </CardTitle>
                    <CardDescription>Configure regras de desconto, validade e exibição nos banners.</CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={submitCreate}>
                        <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                            <Field
                                className="sm:col-span-2"
                                data-invalid={Boolean(createForm.errors.code) || undefined}
                            >
                                <FieldLabel htmlFor="create-coupon-code">Código</FieldLabel>
                                <Input
                                    id="create-coupon-code"
                                    type="text"
                                    value={createForm.data.code}
                                    onChange={(e) => createForm.setData('code', e.target.value.toUpperCase())}
                                    placeholder="NATAL20"
                                    className="font-mono uppercase"
                                    aria-invalid={Boolean(createForm.errors.code) || undefined}
                                />
                                <FieldError>{createForm.errors.code}</FieldError>
                            </Field>

                            <Field
                                className="sm:col-span-4"
                                data-invalid={Boolean(createForm.errors.title) || undefined}
                            >
                                <FieldLabel htmlFor="create-coupon-title">Título do banner</FieldLabel>
                                <Input
                                    id="create-coupon-title"
                                    type="text"
                                    value={createForm.data.title}
                                    onChange={(e) => createForm.setData('title', e.target.value)}
                                    placeholder="Natal Antecipado 20% OFF"
                                    aria-invalid={Boolean(createForm.errors.title) || undefined}
                                />
                                <FieldError>{createForm.errors.title}</FieldError>
                            </Field>

                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="create-coupon-type">Tipo</FieldLabel>
                                <Select
                                    value={createForm.data.discount_type}
                                    onValueChange={(value) => createForm.setData('discount_type', value)}
                                >
                                    <SelectTrigger id="create-coupon-type" className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="percentage">Percentual (%)</SelectItem>
                                            <SelectItem value="fixed">Valor fixo (R$)</SelectItem>
                                            <SelectItem value="free_shipping">Frete grátis</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field
                                className="sm:col-span-2"
                                data-invalid={Boolean(createForm.errors.discount_value) || undefined}
                            >
                                <FieldLabel htmlFor="create-coupon-value">Valor</FieldLabel>
                                <Input
                                    id="create-coupon-value"
                                    type="text"
                                    value={createForm.data.discount_value}
                                    onChange={(e) => createForm.setData('discount_value', e.target.value)}
                                    placeholder="15 ou 50.00"
                                    aria-invalid={Boolean(createForm.errors.discount_value) || undefined}
                                />
                                <FieldError>{createForm.errors.discount_value}</FieldError>
                            </Field>

                            <Field className="sm:col-span-1">
                                <FieldLabel htmlFor="create-coupon-min">Mínimo (R$)</FieldLabel>
                                <Input
                                    id="create-coupon-min"
                                    type="text"
                                    value={createForm.data.min_subtotal}
                                    onChange={(e) => createForm.setData('min_subtotal', e.target.value)}
                                    placeholder="200.00"
                                />
                            </Field>

                            <Field className="sm:col-span-1">
                                <FieldLabel htmlFor="create-coupon-max">Limite usos</FieldLabel>
                                <Input
                                    id="create-coupon-max"
                                    type="number"
                                    value={createForm.data.max_uses}
                                    onChange={(e) => createForm.setData('max_uses', e.target.value)}
                                    placeholder="Ilimitado"
                                />
                            </Field>

                            <Field className="sm:col-span-4">
                                <FieldLabel htmlFor="create-coupon-desc">Descrição</FieldLabel>
                                <Input
                                    id="create-coupon-desc"
                                    type="text"
                                    value={createForm.data.description}
                                    onChange={(e) => createForm.setData('description', e.target.value)}
                                    placeholder="Válido para todo o catálogo de Natal."
                                />
                            </Field>

                            <Field
                                className="sm:col-span-2"
                                data-invalid={Boolean(createForm.errors.expires_at) || undefined}
                            >
                                <FieldLabel htmlFor="create-coupon-expires">Validade (opcional)</FieldLabel>
                                <Input
                                    id="create-coupon-expires"
                                    type="date"
                                    value={createForm.data.expires_at}
                                    onChange={(e) => createForm.setData('expires_at', e.target.value)}
                                    aria-invalid={Boolean(createForm.errors.expires_at) || undefined}
                                />
                                <FieldError>{createForm.errors.expires_at}</FieldError>
                            </Field>

                            <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
                                <div className="flex flex-wrap gap-6">
                                    <Field orientation="horizontal" className="w-auto">
                                        <Switch
                                            id="create-coupon-banner"
                                            checked={createForm.data.show_banner}
                                            onCheckedChange={(checked) => createForm.setData('show_banner', checked)}
                                        />
                                        <FieldLabel htmlFor="create-coupon-banner" className="font-normal">
                                            Exibir nos banners da loja
                                        </FieldLabel>
                                    </Field>
                                    <Field orientation="horizontal" className="w-auto">
                                        <Switch
                                            id="create-coupon-active"
                                            checked={createForm.data.is_active}
                                            onCheckedChange={(checked) => createForm.setData('is_active', checked)}
                                        />
                                        <FieldLabel htmlFor="create-coupon-active" className="font-normal">
                                            Cupom ativo
                                        </FieldLabel>
                                    </Field>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="bg-brand text-brand-foreground hover:bg-brand/90"
                                >
                                    {createForm.processing ? (
                                        <Spinner data-icon="inline-start" />
                                    ) : (
                                        <PlusIcon data-icon="inline-start" />
                                    )}
                                    {createForm.processing ? 'Criando...' : 'Criar cupom'}
                                </Button>
                            </div>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {coupons.map((coupon) => (
                    <Card key={coupon.id} className="justify-between shadow-xs">
                        <CardHeader>
                            <div className="flex items-center justify-between gap-2">
                                <Badge variant="secondary" className="px-2.5 py-1 font-mono text-sm font-bold">
                                    {coupon.code}
                                </Badge>
                                <Badge className="bg-brand text-brand-foreground">{couponBenefitLabel(coupon)}</Badge>
                            </div>
                            <CardTitle className="pt-2 text-base">{coupon.title}</CardTitle>
                            <CardDescription className="text-xs">{coupon.description}</CardDescription>
                        </CardHeader>

                        <CardContent>
                            <p className="text-xs text-muted-foreground">
                                Usos: {coupon.used_count}
                                {coupon.max_uses ? ` / ${coupon.max_uses}` : ' (ilimitado)'}
                                {coupon.min_subtotal ? ` · Mínimo ${formatBRL(coupon.min_subtotal)}` : ''}
                                {coupon.expires_at
                                    ? ` · Expira em ${new Date(coupon.expires_at).toLocaleDateString('pt-BR')}`
                                    : ''}
                            </p>
                        </CardContent>

                        <CardFooter className="flex-wrap justify-between gap-2">
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    size="xs"
                                    variant={coupon.show_banner ? 'secondary' : 'outline'}
                                    className={
                                        coupon.show_banner ? 'bg-success/15 text-success hover:bg-success/25' : ''
                                    }
                                    onClick={() => toggleCoupon(coupon, { show_banner: !coupon.show_banner })}
                                >
                                    {coupon.show_banner ? (
                                        <EyeIcon data-icon="inline-start" />
                                    ) : (
                                        <EyeOffIcon data-icon="inline-start" />
                                    )}
                                    {coupon.show_banner ? 'No banner' : 'Oculto do banner'}
                                </Button>

                                <Button
                                    type="button"
                                    size="xs"
                                    variant={coupon.is_active ? 'default' : 'outline'}
                                    onClick={() => toggleCoupon(coupon, { is_active: !coupon.is_active })}
                                >
                                    {coupon.is_active ? (
                                        <PlayIcon data-icon="inline-start" />
                                    ) : (
                                        <PauseIcon data-icon="inline-start" />
                                    )}
                                    {coupon.is_active ? 'Ativo' : 'Pausado'}
                                </Button>
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                className="text-destructive hover:text-destructive"
                                onClick={() => removeCoupon(coupon.id)}
                            >
                                <Trash2Icon data-icon="inline-start" />
                                Excluir
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </section>
        </StoreLayout>
    );
}
