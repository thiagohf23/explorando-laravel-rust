import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import AdminNav from '../../components/AdminNav';
import StoreLayout from '../../layouts/StoreLayout';
import { COLOR_TOKEN_OPTIONS, tokenBadgeClass } from '../../lib/format';
import type { Category } from '../../types/store';

interface Props {
    categories: Category[];
}

const ICONS = ['⌨️', '🖱️', '🖥️', '⚡', '🔌', '🎧', '🪑', '📦', '🎮', '💡'];

export default function AdminCategories({ categories }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const createForm = useForm({
        name: '',
        slug: '',
        icon: '📦',
        color_token: 'zinc',
        badge_label: '',
        description: '',
        is_electronic: true,
        is_active: true,
        sort_order: 10,
    });

    const editForm = useForm({
        name: '',
        slug: '',
        icon: '📦',
        color_token: 'zinc',
        badge_label: '',
        description: '',
        is_electronic: true,
        is_active: true,
        sort_order: 10,
    });

    function submitCreate(event: React.FormEvent) {
        event.preventDefault();
        createForm.post('/admin/categories', {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    }

    function startEdit(category: Category) {
        setEditingId(category.id);
        editForm.setData({
            name: category.name,
            slug: category.slug,
            icon: category.icon,
            color_token: String(category.color_token),
            badge_label: category.badge_label ?? '',
            description: category.description ?? '',
            is_electronic: category.is_electronic,
            is_active: category.is_active,
            sort_order: category.sort_order,
        });
    }

    function submitEdit(event: React.FormEvent, categoryId: number) {
        event.preventDefault();
        editForm.patch(`/admin/categories/${categoryId}`, {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
        });
    }

    function removeCategory(categoryId: number) {
        router.delete(`/admin/categories/${categoryId}`, { preserveScroll: true });
    }

    const inputClass =
        'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

    return (
        <StoreLayout>
            <Head title="Categorias Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    Categorias & Badges de Categoria
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Defina se cada categoria é eletrônica ou não eletrônica, escolha ícone, cor e selo exibido na
                    vitrine.
                </p>
            </div>

            <AdminNav />

            <section className="mb-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="mb-4 text-base font-semibold text-zinc-950 dark:text-white">Nova Categoria</h2>

                <form onSubmit={submitCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Nome</label>
                        <input
                            type="text"
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            placeholder="Áudio & Microfones"
                            className={inputClass}
                        />
                        {createForm.errors.name && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{createForm.errors.name}</p>
                        )}
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Badge da categoria (opcional)
                        </label>
                        <input
                            type="text"
                            value={createForm.data.badge_label}
                            onChange={(e) => createForm.setData('badge_label', e.target.value)}
                            placeholder="Ex.: Plug & Play, Ergonomia..."
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Ícone</label>
                        <select
                            value={createForm.data.icon}
                            onChange={(e) => createForm.setData('icon', e.target.value)}
                            className={inputClass}
                        >
                            {ICONS.map((icon) => (
                                <option key={icon} value={icon}>
                                    {icon}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="sm:col-span-1">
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

                    <div className="sm:col-span-4">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Descrição (opcional)
                        </label>
                        <input
                            type="text"
                            value={createForm.data.description}
                            onChange={(e) => createForm.setData('description', e.target.value)}
                            placeholder="Resumo exibido no catálogo"
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Ordem de exibição
                        </label>
                        <input
                            type="number"
                            value={createForm.data.sort_order}
                            onChange={(e) => createForm.setData('sort_order', Number(e.target.value) || 0)}
                            className={inputClass}
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
                        <div className="flex flex-wrap gap-5 text-sm text-zinc-700 dark:text-zinc-300">
                            <label className="inline-flex items-center gap-2 font-medium">
                                <input
                                    type="checkbox"
                                    checked={createForm.data.is_electronic}
                                    onChange={(e) => createForm.setData('is_electronic', e.target.checked)}
                                />
                                Categoria de produto eletrônico
                            </label>
                            <label className="inline-flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={createForm.data.is_active}
                                    onChange={(e) => createForm.setData('is_active', e.target.checked)}
                                />
                                Categoria ativa
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={createForm.processing}
                            className="cursor-pointer rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                        >
                            {createForm.processing ? 'Salvando...' : 'Criar categoria'}
                        </button>
                    </div>
                </form>
            </section>

            <section className="space-y-4">
                {categories.map((category) => (
                    <div
                        key={category.id}
                        className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        {editingId === category.id ? (
                            <form
                                onSubmit={(e) => submitEdit(e, category.id)}
                                className="grid grid-cols-1 gap-3 sm:grid-cols-6"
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
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs text-zinc-500">Badge da categoria</label>
                                    <input
                                        type="text"
                                        value={editForm.data.badge_label}
                                        onChange={(e) => editForm.setData('badge_label', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-1">
                                    <label className="mb-1 block text-xs text-zinc-500">Ícone</label>
                                    <select
                                        value={editForm.data.icon}
                                        onChange={(e) => editForm.setData('icon', e.target.value)}
                                        className={inputClass}
                                    >
                                        {ICONS.map((icon) => (
                                            <option key={icon} value={icon}>
                                                {icon}
                                            </option>
                                        ))}
                                    </select>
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
                                <div className="sm:col-span-4">
                                    <label className="mb-1 block text-xs text-zinc-500">Descrição</label>
                                    <input
                                        type="text"
                                        value={editForm.data.description}
                                        onChange={(e) => editForm.setData('description', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs text-zinc-500">Ordem</label>
                                    <input
                                        type="number"
                                        value={editForm.data.sort_order}
                                        onChange={(e) => editForm.setData('sort_order', Number(e.target.value) || 0)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
                                    <div className="flex gap-5 text-xs text-zinc-700 dark:text-zinc-300">
                                        <label className="inline-flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={editForm.data.is_electronic}
                                                onChange={(e) => editForm.setData('is_electronic', e.target.checked)}
                                            />
                                            Eletrônico
                                        </label>
                                        <label className="inline-flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                checked={editForm.data.is_active}
                                                onChange={(e) => editForm.setData('is_active', e.target.checked)}
                                            />
                                            Ativa
                                        </label>
                                    </div>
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
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-lg">{category.icon}</span>
                                        <span className="text-base font-semibold text-zinc-950 dark:text-white">
                                            {category.name}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                category.is_electronic
                                                    ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-200'
                                                    : 'bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200'
                                            }`}
                                        >
                                            {category.is_electronic ? 'Eletrônico' : 'Não eletrônico'}
                                        </span>
                                        {category.badge_label && (
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tokenBadgeClass(category.color_token)}`}
                                            >
                                                {category.badge_label}
                                            </span>
                                        )}
                                        {!category.is_active && (
                                            <span className="rounded bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300">
                                                Inativa
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                        {category.active_products_count ?? 0} produto(s) ativo(s) · /{category.slug} ·
                                        ordem #{category.sort_order}
                                        {category.description ? ` · ${category.description}` : ''}
                                    </p>
                                </div>

                                <div className="flex gap-3 text-xs font-semibold">
                                    <button
                                        type="button"
                                        onClick={() => startEdit(category)}
                                        className="cursor-pointer text-zinc-900 underline hover:text-[#F53003] dark:text-zinc-100"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => removeCategory(category.id)}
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
