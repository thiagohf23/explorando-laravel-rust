import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import AdminNav from '../../components/AdminNav';
import StoreLayout from '../../layouts/StoreLayout';
import { formatBRL, formatWeight } from '../../lib/format';
import type { Product } from '../../types/store';

interface Props {
    products: Product[];
}

export default function AdminProducts({ products }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const createForm = useForm({
        name: '',
        slug: '',
        category: 'Periféricos',
        description: '',
        price: '199.90',
        weight_grams: 450,
        stock: 10,
        badge: 'Novidade',
        is_active: true,
    });

    const editForm = useForm({
        name: '',
        slug: '',
        category: '',
        description: '',
        price: '',
        weight_grams: 450,
        stock: 0,
        badge: '',
        is_active: true,
    });

    function submitCreate(event: React.FormEvent) {
        event.preventDefault();
        createForm.post('/admin/products', {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    }

    function startEdit(product: Product) {
        setEditingId(product.id);
        editForm.setData({
            name: product.name,
            slug: product.slug,
            category: product.category,
            description: product.description,
            price: String(product.price),
            weight_grams: product.weight_grams,
            stock: product.stock,
            badge: product.badge ?? '',
            is_active: product.is_active,
        });
    }

    function submitEdit(event: React.FormEvent, productId: number) {
        event.preventDefault();
        editForm.patch(`/admin/products/${productId}`, {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
        });
    }

    function removeProduct(productId: number) {
        router.delete(`/admin/products/${productId}`, { preserveScroll: true });
    }

    const inputClass =
        'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100';

    return (
        <StoreLayout>
            <Head title="Produtos Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    Gerenciar Produtos
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Cadastre novos itens, ajuste estoque e destaque selos promocionais na vitrine.
                </p>
            </div>

            <AdminNav />

            <section className="mb-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="mb-4 text-base font-semibold text-zinc-950 dark:text-white">Novo Produto</h2>

                <form onSubmit={submitCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                    <div className="sm:col-span-3">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Nome</label>
                        <input
                            type="text"
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            placeholder="Headset Wireless Studio"
                            className={inputClass}
                        />
                        {createForm.errors.name && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{createForm.errors.name}</p>
                        )}
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Slug (opcional)
                        </label>
                        <input
                            type="text"
                            value={createForm.data.slug}
                            onChange={(e) => createForm.setData('slug', e.target.value)}
                            placeholder="gerado automaticamente"
                            className={inputClass}
                        />
                        {createForm.errors.slug && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{createForm.errors.slug}</p>
                        )}
                    </div>

                    <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Categoria
                        </label>
                        <input
                            type="text"
                            value={createForm.data.category}
                            onChange={(e) => createForm.setData('category', e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Preço (R$)
                        </label>
                        <input
                            type="text"
                            value={createForm.data.price}
                            onChange={(e) => createForm.setData('price', e.target.value)}
                            className={inputClass}
                        />
                        {createForm.errors.price && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{createForm.errors.price}</p>
                        )}
                    </div>

                    <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Peso (g)
                        </label>
                        <input
                            type="number"
                            value={createForm.data.weight_grams}
                            onChange={(e) => createForm.setData('weight_grams', Number(e.target.value) || 0)}
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-1">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Estoque
                        </label>
                        <input
                            type="number"
                            value={createForm.data.stock}
                            onChange={(e) => createForm.setData('stock', Number(e.target.value) || 0)}
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Selo / Badge
                        </label>
                        <input
                            type="text"
                            value={createForm.data.badge}
                            onChange={(e) => createForm.setData('badge', e.target.value)}
                            placeholder="Oferta Natal, Novo..."
                            className={inputClass}
                        />
                    </div>

                    <div className="sm:col-span-6">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            Descrição
                        </label>
                        <textarea
                            rows={2}
                            value={createForm.data.description}
                            onChange={(e) => createForm.setData('description', e.target.value)}
                            placeholder="Especificações e diferenciais do produto"
                            className={inputClass}
                        />
                        {createForm.errors.description && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                                {createForm.errors.description}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center justify-between sm:col-span-6">
                        <label className="inline-flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                            <input
                                type="checkbox"
                                checked={createForm.data.is_active}
                                onChange={(e) => createForm.setData('is_active', e.target.checked)}
                            />
                            Produto ativo na vitrine
                        </label>

                        <button
                            type="submit"
                            disabled={createForm.processing}
                            className="cursor-pointer rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                        >
                            {createForm.processing ? 'Salvando...' : 'Cadastrar produto'}
                        </button>
                    </div>
                </form>
            </section>

            <section className="space-y-4">
                {products.map((product) => (
                    <div
                        key={product.id}
                        className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        {editingId === product.id ? (
                            <form
                                onSubmit={(e) => submitEdit(e, product.id)}
                                className="grid grid-cols-1 gap-3 sm:grid-cols-6"
                            >
                                <div className="sm:col-span-3">
                                    <label className="mb-1 block text-xs text-zinc-500">Nome</label>
                                    <input
                                        type="text"
                                        value={editForm.data.name}
                                        onChange={(e) => editForm.setData('name', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs text-zinc-500">Categoria</label>
                                    <input
                                        type="text"
                                        value={editForm.data.category}
                                        onChange={(e) => editForm.setData('category', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-1">
                                    <label className="mb-1 block text-xs text-zinc-500">Badge</label>
                                    <input
                                        type="text"
                                        value={editForm.data.badge}
                                        onChange={(e) => editForm.setData('badge', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs text-zinc-500">Preço (R$)</label>
                                    <input
                                        type="text"
                                        value={editForm.data.price}
                                        onChange={(e) => editForm.setData('price', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs text-zinc-500">Peso (g)</label>
                                    <input
                                        type="number"
                                        value={editForm.data.weight_grams}
                                        onChange={(e) => editForm.setData('weight_grams', Number(e.target.value) || 0)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-xs text-zinc-500">Estoque</label>
                                    <input
                                        type="number"
                                        value={editForm.data.stock}
                                        onChange={(e) => editForm.setData('stock', Number(e.target.value) || 0)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="sm:col-span-6">
                                    <label className="mb-1 block text-xs text-zinc-500">Descrição</label>
                                    <textarea
                                        rows={2}
                                        value={editForm.data.description}
                                        onChange={(e) => editForm.setData('description', e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div className="flex items-center justify-between sm:col-span-6">
                                    <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                                        <input
                                            type="checkbox"
                                            checked={editForm.data.is_active}
                                            onChange={(e) => editForm.setData('is_active', e.target.checked)}
                                        />
                                        Ativo na vitrine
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
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-base font-semibold text-zinc-950 dark:text-white">
                                            {product.name}
                                        </span>
                                        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                            {product.category}
                                        </span>
                                        {product.badge && (
                                            <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-[#F53003] dark:bg-red-950/60 dark:text-red-300">
                                                {product.badge}
                                            </span>
                                        )}
                                        {!product.is_active && (
                                            <span className="rounded bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300">
                                                Inativo
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                        {formatBRL(product.price)} · Estoque: {product.stock} ·{' '}
                                        {formatWeight(product.weight_grams)} · /{product.slug}
                                    </p>
                                </div>

                                <div className="flex gap-3 text-xs font-semibold">
                                    <button
                                        type="button"
                                        onClick={() => startEdit(product)}
                                        className="cursor-pointer text-zinc-900 underline hover:text-[#F53003] dark:text-zinc-100"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => removeProduct(product.id)}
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
