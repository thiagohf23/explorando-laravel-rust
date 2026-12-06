import { Head, router, useForm } from '@inertiajs/react';

import AdminNav from '../../components/AdminNav';
import StoreLayout from '../../layouts/StoreLayout';
import { couponBenefitLabel, formatBRL } from '../../lib/format';
import type { Coupon } from '../../types/store';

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

    const inputClass =
        'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

    return (
        <StoreLayout>
            <Head title="Cupons Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    Cupons & Banners Promocionais
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Crie cupons percentuais, em valor fixo ou frete grátis e escolha quais aparecem nos banners da loja.
                </p>
            </div>

            <AdminNav />

            <section className="mb-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="mb-4 text-base font-semibold text-zinc-950 dark:text-white">Criar Cupom</h2>

                <form onSubmit={submitCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Código
                        </label>
                        <input
                            type="text"
                            value={createForm.data.code}
                            onChange={(e) => createForm.setData('code', e.target.value.toUpperCase())}
                            placeholder="NATAL20"
                            className={`${inputClass} font-mono uppercase`}
                        />
                        {createForm.errors.code && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{createForm.errors.code}</p>
                        )}
                    </div>

                    <div className="sm:col-span-4">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Título do banner
                        </label>
                        <input
                            type="text"
                            value={createForm.data.title}
                            onChange={(e) => createForm.setData('title', e.target.value)}
                            placeholder="Natal Antecipado 20% OFF"
                            className={inputClass}
                        />
                        {createForm.errors.title && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{createForm.errors.title}</p>
                        )}
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Tipo</label>
                        <select
                            value={createForm.data.discount_type}
                            onChange={(e) => createForm.setData('discount_type', e.target.value)}
                            className={inputClass}
                        >
                            <option value="percentage">Percentual (%)</option>
                            <option value="fixed">Valor fixo (R$)</option>
                            <option value="free_shipping">Frete grátis</option>
                        </select>
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Valor</label>
                        <input
                            type="text"
                            value={createForm.data.discount_value}
                            onChange={(e) => createForm.setData('discount_value', e.target.value)}
                            placeholder="15 ou 50.00"
                            className={inputClass}
                        />
                        {createForm.errors.discount_value && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                                {createForm.errors.discount_value}
                            </p>
                        )}
                    </div>

                    <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Mínimo (R$)
                        </label>
                        <input
                            type="text"
                            value={createForm.data.min_subtotal}
                            onChange={(e) => createForm.setData('min_subtotal', e.target.value)}
                            placeholder="200.00"
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Limite usos
                        </label>
                        <input
                            type="number"
                            value={createForm.data.max_uses}
                            onChange={(e) => createForm.setData('max_uses', e.target.value)}
                            placeholder="Ilimitado"
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-4">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Descrição
                        </label>
                        <input
                            type="text"
                            value={createForm.data.description}
                            onChange={(e) => createForm.setData('description', e.target.value)}
                            placeholder="Válido para todo o catálogo de Natal."
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Validade (opcional)
                        </label>
                        <input
                            type="date"
                            value={createForm.data.expires_at}
                            onChange={(e) => createForm.setData('expires_at', e.target.value)}
                            className={inputClass}
                        />
                        {createForm.errors.expires_at && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                                {createForm.errors.expires_at}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
                        <div className="flex gap-5 text-sm text-zinc-700 dark:text-zinc-300">
                            <label className="inline-flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={createForm.data.show_banner}
                                    onChange={(e) => createForm.setData('show_banner', e.target.checked)}
                                />
                                Exibir nos banners da loja
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={createForm.data.is_active}
                                    onChange={(e) => createForm.setData('is_active', e.target.checked)}
                                />
                                Cupom ativo
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={createForm.processing}
                            className="cursor-pointer rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                        >
                            {createForm.processing ? 'Criando...' : 'Criar cupom'}
                        </button>
                    </div>
                </form>
            </section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {coupons.map((coupon) => (
                    <div
                        key={coupon.id}
                        className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-mono text-sm font-bold text-zinc-900 dark:bg-zinc-800 dark:text-white">
                                    {coupon.code}
                                </span>
                                <span className="rounded-full bg-[#F53003] px-2.5 py-0.5 text-xs font-semibold text-white">
                                    {couponBenefitLabel(coupon)}
                                </span>
                            </div>
                            <h3 className="mt-3 text-base font-semibold text-zinc-950 dark:text-white">
                                {coupon.title}
                            </h3>
                            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{coupon.description}</p>
                            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                                Usos: {coupon.used_count}
                                {coupon.max_uses ? ` / ${coupon.max_uses}` : ' (ilimitado)'}
                                {coupon.min_subtotal ? ` · Mínimo ${formatBRL(coupon.min_subtotal)}` : ''}
                                {coupon.expires_at
                                    ? ` · Expira em ${new Date(coupon.expires_at).toLocaleDateString('pt-BR')}`
                                    : ''}
                            </p>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3 text-xs dark:border-zinc-800">
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => toggleCoupon(coupon, { show_banner: !coupon.show_banner })}
                                    className={`cursor-pointer rounded-lg px-2.5 py-1 font-medium ${
                                        coupon.show_banner
                                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                                    }`}
                                >
                                    {coupon.show_banner ? 'No banner ✓' : 'Oculto do banner'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => toggleCoupon(coupon, { is_active: !coupon.is_active })}
                                    className={`cursor-pointer rounded-lg px-2.5 py-1 font-medium ${
                                        coupon.is_active
                                            ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                                            : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                                    }`}
                                >
                                    {coupon.is_active ? 'Ativo' : 'Pausado'}
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={() => removeCoupon(coupon.id)}
                                className="cursor-pointer font-semibold text-red-600 hover:underline dark:text-red-400"
                            >
                                Excluir
                            </button>
                        </div>
                    </div>
                ))}
            </section>
        </StoreLayout>
    );
}
