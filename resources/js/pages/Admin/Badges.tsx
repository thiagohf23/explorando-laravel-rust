import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import AdminNav from '../../components/AdminNav';
import StoreLayout from '../../layouts/StoreLayout';
import { COLOR_TOKEN_OPTIONS, tokenBadgeClass } from '../../lib/format';
import type { Badge } from '../../types/store';

interface Props {
    badges: Badge[];
}

export default function AdminBadges({ badges }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const createForm = useForm({
        name: '',
        slug: '',
        color_token: 'orange',
        icon: '✨',
        is_active: true,
    });

    const editForm = useForm({
        name: '',
        slug: '',
        color_token: 'orange',
        icon: '',
        is_active: true,
    });

    function submitCreate(event: React.FormEvent) {
        event.preventDefault();
        createForm.post('/admin/badges', {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    }

    function startEdit(badge: Badge) {
        setEditingId(badge.id);
        editForm.setData({
            name: badge.name,
            slug: badge.slug,
            color_token: String(badge.color_token),
            icon: badge.icon ?? '',
            is_active: badge.is_active,
        });
    }

    function submitEdit(event: React.FormEvent, badgeId: number) {
        event.preventDefault();
        editForm.patch(`/admin/badges/${badgeId}`, {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
        });
    }

    function removeBadge(badgeId: number) {
        router.delete(`/admin/badges/${badgeId}`, { preserveScroll: true });
    }

    const inputClass =
        'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

    return (
        <StoreLayout>
            <Head title="Badges Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    Catálogo de Badges Editoriais
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Crie selos padronizados com cor e ícone para aplicar nos produtos (separados das métricas
                    automáticas de vendas e frete).
                </p>
            </div>

            <AdminNav />

            <section className="mb-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="mb-4 text-base font-semibold text-zinc-950 dark:text-white">Nova Badge</h2>

                <form onSubmit={submitCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Nome</label>
                        <input
                            type="text"
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            placeholder="Edição Limitada"
                            className={inputClass}
                        />
                        {createForm.errors.name && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{createForm.errors.name}</p>
                        )}
                    </div>

                    <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Ícone</label>
                        <input
                            type="text"
                            value={createForm.data.icon}
                            onChange={(e) => createForm.setData('icon', e.target.value)}
                            placeholder="✨"
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Cor</label>
                        <select
                            value={createForm.data.color_token}
                            onChange={(e) => createForm.setData('color_token', e.target.value)}
                            className={inputClass}
                        >
                            {COLOR_TOKEN_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col justify-end sm:col-span-1">
                        <div className="flex h-10 items-center justify-center rounded-lg border border-dashed border-zinc-300 px-2 dark:border-zinc-700">
                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tokenBadgeClass(createForm.data.color_token)}`}
                            >
                                {createForm.data.icon && <span>{createForm.data.icon}</span>}
                                <span>{createForm.data.name || 'Preview'}</span>
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between sm:col-span-6">
                        <label className="inline-flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                            <input
                                type="checkbox"
                                checked={createForm.data.is_active}
                                onChange={(e) => createForm.setData('is_active', e.target.checked)}
                            />
                            Badge ativa
                        </label>

                        <button
                            type="submit"
                            disabled={createForm.processing}
                            className="cursor-pointer rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                        >
                            {createForm.processing ? 'Salvando...' : 'Criar badge'}
                        </button>
                    </div>
                </form>
            </section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {badges.map((badge) => (
                    <div
                        key={badge.id}
                        className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        {editingId === badge.id ? (
                            <form
                                onSubmit={(e) => submitEdit(e, badge.id)}
                                className="grid grid-cols-1 gap-3 sm:grid-cols-4"
                            >
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs text-zinc-500">Nome</label>
                                    <input
                                        type="text"
                                        value={editForm.data.name}
                                        onChange={(e) => editForm.setData('name', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-1">
                                    <label className="mb-1 block text-xs text-zinc-500">Ícone</label>
                                    <input
                                        type="text"
                                        value={editForm.data.icon}
                                        onChange={(e) => editForm.setData('icon', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-1">
                                    <label className="mb-1 block text-xs text-zinc-500">Cor</label>
                                    <select
                                        value={editForm.data.color_token}
                                        onChange={(e) => editForm.setData('color_token', e.target.value)}
                                        className={inputClass}
                                    >
                                        {COLOR_TOKEN_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex items-center justify-between sm:col-span-4">
                                    <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                                        <input
                                            type="checkbox"
                                            checked={editForm.data.is_active}
                                            onChange={(e) => editForm.setData('is_active', e.target.checked)}
                                        />
                                        Ativa
                                    </label>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setEditingId(null)}
                                            className="cursor-pointer rounded-lg border border-zinc-300 px-3 py-1.5 text-xs dark:border-zinc-700"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={editForm.processing}
                                            className="cursor-pointer rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white dark:bg-[#F53003]"
                                        >
                                            Salvar
                                        </button>
                                    </div>
                                </div>
                            </form>
                        ) : (
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${tokenBadgeClass(badge.color_token)}`}
                                        >
                                            {badge.icon && <span>{badge.icon}</span>}
                                            <span>{badge.name}</span>
                                        </span>
                                        {!badge.is_active && (
                                            <span className="rounded bg-zinc-200 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                                                Inativa
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                                        {badge.products_count ?? 0} produto(s) vinculado(s) · /{badge.slug}
                                    </p>
                                </div>

                                <div className="flex gap-3 text-xs font-semibold">
                                    <button
                                        type="button"
                                        onClick={() => startEdit(badge)}
                                        className="cursor-pointer text-zinc-900 underline hover:text-[#F53003] dark:text-zinc-100"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => removeBadge(badge.id)}
                                        className="cursor-pointer text-red-600 hover:underline dark:text-red-400"
                                    >
                                        Remover
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </section>
        </StoreLayout>
    );
}
