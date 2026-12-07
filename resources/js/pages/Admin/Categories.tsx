import { Head, router, useForm } from '@inertiajs/react';
import { ArmchairIcon, CpuIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';

import AdminNav from '@/components/AdminNav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import StoreLayout from '@/layouts/StoreLayout';
import { COLOR_TOKEN_OPTIONS, tokenBadgeClass } from '@/lib/format';
import type { Category } from '@/types/store';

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

    return (
        <StoreLayout>
            <Head title="Categorias Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                    Categorias & Badges de Categoria
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Defina se cada categoria é eletrônica ou não eletrônica, escolha ícone, cor e selo exibido na
                    vitrine.
                </p>
            </div>

            <AdminNav />

            <Card className="mb-8 shadow-xs">
                <CardHeader>
                    <CardTitle className="text-base">Nova Categoria</CardTitle>
                    <CardDescription>Configure ícone, cor de badge, classificação eletrônica e ordem.</CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={submitCreate}>
                        <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                            <Field
                                className="sm:col-span-2"
                                data-invalid={Boolean(createForm.errors.name) || undefined}
                            >
                                <FieldLabel htmlFor="create-cat-name">Nome</FieldLabel>
                                <Input
                                    id="create-cat-name"
                                    type="text"
                                    value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    placeholder="Áudio & Microfones"
                                    aria-invalid={Boolean(createForm.errors.name) || undefined}
                                />
                                <FieldError>{createForm.errors.name}</FieldError>
                            </Field>

                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="create-cat-badge">Badge da categoria (opcional)</FieldLabel>
                                <Input
                                    id="create-cat-badge"
                                    type="text"
                                    value={createForm.data.badge_label}
                                    onChange={(e) => createForm.setData('badge_label', e.target.value)}
                                    placeholder="Ex.: Plug & Play, Ergonomia..."
                                />
                            </Field>

                            <Field className="sm:col-span-1">
                                <FieldLabel htmlFor="create-cat-icon">Ícone</FieldLabel>
                                <Select
                                    value={createForm.data.icon}
                                    onValueChange={(value) => createForm.setData('icon', value)}
                                >
                                    <SelectTrigger id="create-cat-icon" className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {ICONS.map((icon) => (
                                                <SelectItem key={icon} value={icon}>
                                                    {icon}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field className="sm:col-span-1">
                                <FieldLabel htmlFor="create-cat-color">Cor</FieldLabel>
                                <Select
                                    value={createForm.data.color_token}
                                    onValueChange={(value) => createForm.setData('color_token', value)}
                                >
                                    <SelectTrigger id="create-cat-color" className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {COLOR_TOKEN_OPTIONS.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field className="sm:col-span-4">
                                <FieldLabel htmlFor="create-cat-desc">Descrição (opcional)</FieldLabel>
                                <Input
                                    id="create-cat-desc"
                                    type="text"
                                    value={createForm.data.description}
                                    onChange={(e) => createForm.setData('description', e.target.value)}
                                    placeholder="Resumo exibido no catálogo"
                                />
                            </Field>

                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="create-cat-order">Ordem de exibição</FieldLabel>
                                <Input
                                    id="create-cat-order"
                                    type="number"
                                    value={createForm.data.sort_order}
                                    onChange={(e) => createForm.setData('sort_order', Number(e.target.value) || 0)}
                                />
                            </Field>

                            <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
                                <div className="flex flex-wrap gap-6">
                                    <Field orientation="horizontal" className="w-auto">
                                        <Switch
                                            id="create-cat-electronic"
                                            checked={createForm.data.is_electronic}
                                            onCheckedChange={(checked) => createForm.setData('is_electronic', checked)}
                                        />
                                        <FieldLabel htmlFor="create-cat-electronic" className="font-normal">
                                            Categoria de produto eletrônico
                                        </FieldLabel>
                                    </Field>
                                    <Field orientation="horizontal" className="w-auto">
                                        <Switch
                                            id="create-cat-active"
                                            checked={createForm.data.is_active}
                                            onCheckedChange={(checked) => createForm.setData('is_active', checked)}
                                        />
                                        <FieldLabel htmlFor="create-cat-active" className="font-normal">
                                            Categoria ativa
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
                                    {createForm.processing ? 'Salvando...' : 'Criar categoria'}
                                </Button>
                            </div>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>

            <section className="flex flex-col gap-4">
                {categories.map((category) => (
                    <Card key={category.id} size="sm" className="shadow-xs">
                        <CardContent>
                            {editingId === category.id ? (
                                <form onSubmit={(e) => submitEdit(e, category.id)}>
                                    <FieldGroup className="grid grid-cols-1 gap-3 sm:grid-cols-6">
                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-cat-name-${category.id}`}>Nome</FieldLabel>
                                            <Input
                                                id={`edit-cat-name-${category.id}`}
                                                type="text"
                                                value={editForm.data.name}
                                                onChange={(e) => editForm.setData('name', e.target.value)}
                                            />
                                        </Field>
                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-cat-badge-${category.id}`}>
                                                Badge da categoria
                                            </FieldLabel>
                                            <Input
                                                id={`edit-cat-badge-${category.id}`}
                                                type="text"
                                                value={editForm.data.badge_label}
                                                onChange={(e) => editForm.setData('badge_label', e.target.value)}
                                            />
                                        </Field>
                                        <Field className="sm:col-span-1">
                                            <FieldLabel htmlFor={`edit-cat-icon-${category.id}`}>Ícone</FieldLabel>
                                            <Select
                                                value={editForm.data.icon}
                                                onValueChange={(value) => editForm.setData('icon', value)}
                                            >
                                                <SelectTrigger id={`edit-cat-icon-${category.id}`} className="w-full">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        {ICONS.map((icon) => (
                                                            <SelectItem key={icon} value={icon}>
                                                                {icon}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </Field>
                                        <Field className="sm:col-span-1">
                                            <FieldLabel htmlFor={`edit-cat-color-${category.id}`}>Cor</FieldLabel>
                                            <Select
                                                value={editForm.data.color_token}
                                                onValueChange={(value) => editForm.setData('color_token', value)}
                                            >
                                                <SelectTrigger id={`edit-cat-color-${category.id}`} className="w-full">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        {COLOR_TOKEN_OPTIONS.map((opt) => (
                                                            <SelectItem key={opt.value} value={opt.value}>
                                                                {opt.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </Field>
                                        <Field className="sm:col-span-4">
                                            <FieldLabel htmlFor={`edit-cat-desc-${category.id}`}>Descrição</FieldLabel>
                                            <Input
                                                id={`edit-cat-desc-${category.id}`}
                                                type="text"
                                                value={editForm.data.description}
                                                onChange={(e) => editForm.setData('description', e.target.value)}
                                            />
                                        </Field>
                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-cat-order-${category.id}`}>Ordem</FieldLabel>
                                            <Input
                                                id={`edit-cat-order-${category.id}`}
                                                type="number"
                                                value={editForm.data.sort_order}
                                                onChange={(e) =>
                                                    editForm.setData('sort_order', Number(e.target.value) || 0)
                                                }
                                            />
                                        </Field>
                                        <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
                                            <div className="flex gap-5">
                                                <Field orientation="horizontal" className="w-auto">
                                                    <Switch
                                                        id={`edit-cat-elec-${category.id}`}
                                                        checked={editForm.data.is_electronic}
                                                        onCheckedChange={(checked) =>
                                                            editForm.setData('is_electronic', checked)
                                                        }
                                                    />
                                                    <FieldLabel
                                                        htmlFor={`edit-cat-elec-${category.id}`}
                                                        className="text-xs font-normal"
                                                    >
                                                        Eletrônico
                                                    </FieldLabel>
                                                </Field>
                                                <Field orientation="horizontal" className="w-auto">
                                                    <Switch
                                                        id={`edit-cat-active-${category.id}`}
                                                        checked={editForm.data.is_active}
                                                        onCheckedChange={(checked) =>
                                                            editForm.setData('is_active', checked)
                                                        }
                                                    />
                                                    <FieldLabel
                                                        htmlFor={`edit-cat-active-${category.id}`}
                                                        className="text-xs font-normal"
                                                    >
                                                        Ativa
                                                    </FieldLabel>
                                                </Field>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setEditingId(null)}
                                                >
                                                    Cancelar
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    disabled={editForm.processing}
                                                    className="bg-brand text-brand-foreground hover:bg-brand/90"
                                                >
                                                    Salvar
                                                </Button>
                                            </div>
                                        </div>
                                    </FieldGroup>
                                </form>
                            ) : (
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-lg">{category.icon}</span>
                                            <span className="text-base font-semibold text-foreground">
                                                {category.name}
                                            </span>
                                            <Badge variant={category.is_electronic ? 'secondary' : 'outline'}>
                                                {category.is_electronic ? (
                                                    <CpuIcon data-icon="inline-start" />
                                                ) : (
                                                    <ArmchairIcon data-icon="inline-start" />
                                                )}
                                                {category.is_electronic ? 'Eletrônico' : 'Não eletrônico'}
                                            </Badge>
                                            {category.badge_label && (
                                                <Badge className={tokenBadgeClass(category.color_token)}>
                                                    {category.badge_label}
                                                </Badge>
                                            )}
                                            {!category.is_active && <Badge variant="secondary">Inativa</Badge>}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {category.active_products_count ?? 0} produto(s) ativo(s) · /{category.slug}{' '}
                                            · ordem #{category.sort_order}
                                            {category.description ? ` · ${category.description}` : ''}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            onClick={() => startEdit(category)}
                                        >
                                            <PencilIcon data-icon="inline-start" />
                                            Editar
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="xs"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() => removeCategory(category.id)}
                                        >
                                            <Trash2Icon data-icon="inline-start" />
                                            Remover
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </section>
        </StoreLayout>
    );
}
