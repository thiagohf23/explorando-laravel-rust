import { Head, router, useForm } from '@inertiajs/react';
import { PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react';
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
import type { Badge as StoreBadge } from '@/types/store';

interface Props {
    badges: StoreBadge[];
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

    function startEdit(badge: StoreBadge) {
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

    return (
        <StoreLayout>
            <Head title="Badges Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Catálogo de Badges Editoriais</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Crie selos padronizados com cor e ícone para aplicar nos produtos (separados das métricas
                    automáticas de vendas e frete).
                </p>
            </div>

            <AdminNav />

            <Card className="mb-8 shadow-xs">
                <CardHeader>
                    <CardTitle className="text-base">Nova Badge</CardTitle>
                    <CardDescription>Visualize em tempo real o selo antes de publicar nos produtos.</CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={submitCreate}>
                        <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                            <Field
                                className="sm:col-span-2"
                                data-invalid={Boolean(createForm.errors.name) || undefined}
                            >
                                <FieldLabel htmlFor="create-badge-name">Nome</FieldLabel>
                                <Input
                                    id="create-badge-name"
                                    type="text"
                                    value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    placeholder="Edição Limitada"
                                    aria-invalid={Boolean(createForm.errors.name) || undefined}
                                />
                                <FieldError>{createForm.errors.name}</FieldError>
                            </Field>

                            <Field className="sm:col-span-1">
                                <FieldLabel htmlFor="create-badge-icon">Ícone</FieldLabel>
                                <Input
                                    id="create-badge-icon"
                                    type="text"
                                    value={createForm.data.icon}
                                    onChange={(e) => createForm.setData('icon', e.target.value)}
                                    placeholder="✨"
                                />
                            </Field>

                            <Field className="sm:col-span-2">
                                <FieldLabel htmlFor="create-badge-color">Cor</FieldLabel>
                                <Select
                                    value={createForm.data.color_token}
                                    onValueChange={(value) => createForm.setData('color_token', value)}
                                >
                                    <SelectTrigger id="create-badge-color" className="w-full">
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

                            <div className="flex flex-col justify-end sm:col-span-1">
                                <div className="flex h-8 items-center justify-center rounded-lg border border-dashed px-2">
                                    <Badge className={tokenBadgeClass(createForm.data.color_token)}>
                                        {createForm.data.icon && <span>{createForm.data.icon}</span>}
                                        <span>{createForm.data.name || 'Preview'}</span>
                                    </Badge>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
                                <Field orientation="horizontal" className="w-auto">
                                    <Switch
                                        id="create-badge-active"
                                        checked={createForm.data.is_active}
                                        onCheckedChange={(checked) => createForm.setData('is_active', checked)}
                                    />
                                    <FieldLabel htmlFor="create-badge-active" className="font-normal">
                                        Badge ativa
                                    </FieldLabel>
                                </Field>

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
                                    {createForm.processing ? 'Salvando...' : 'Criar badge'}
                                </Button>
                            </div>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {badges.map((badge) => (
                    <Card key={badge.id} size="sm" className="shadow-xs">
                        <CardContent>
                            {editingId === badge.id ? (
                                <form onSubmit={(e) => submitEdit(e, badge.id)}>
                                    <FieldGroup className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-badge-name-${badge.id}`}>Nome</FieldLabel>
                                            <Input
                                                id={`edit-badge-name-${badge.id}`}
                                                type="text"
                                                value={editForm.data.name}
                                                onChange={(e) => editForm.setData('name', e.target.value)}
                                            />
                                        </Field>
                                        <Field className="sm:col-span-1">
                                            <FieldLabel htmlFor={`edit-badge-icon-${badge.id}`}>Ícone</FieldLabel>
                                            <Input
                                                id={`edit-badge-icon-${badge.id}`}
                                                type="text"
                                                value={editForm.data.icon}
                                                onChange={(e) => editForm.setData('icon', e.target.value)}
                                            />
                                        </Field>
                                        <Field className="sm:col-span-1">
                                            <FieldLabel htmlFor={`edit-badge-color-${badge.id}`}>Cor</FieldLabel>
                                            <Select
                                                value={editForm.data.color_token}
                                                onValueChange={(value) => editForm.setData('color_token', value)}
                                            >
                                                <SelectTrigger id={`edit-badge-color-${badge.id}`} className="w-full">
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
                                        <div className="flex items-center justify-between sm:col-span-4">
                                            <Field orientation="horizontal" className="w-auto">
                                                <Switch
                                                    id={`edit-badge-active-${badge.id}`}
                                                    checked={editForm.data.is_active}
                                                    onCheckedChange={(checked) =>
                                                        editForm.setData('is_active', checked)
                                                    }
                                                />
                                                <FieldLabel
                                                    htmlFor={`edit-badge-active-${badge.id}`}
                                                    className="text-xs font-normal"
                                                >
                                                    Ativa
                                                </FieldLabel>
                                            </Field>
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
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex items-center gap-2">
                                            <Badge className={tokenBadgeClass(badge.color_token)}>
                                                {badge.icon && <span>{badge.icon}</span>}
                                                <span>{badge.name}</span>
                                            </Badge>
                                            {!badge.is_active && <Badge variant="secondary">Inativa</Badge>}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {badge.products_count ?? 0} produto(s) vinculado(s) · /{badge.slug}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            onClick={() => startEdit(badge)}
                                        >
                                            <PencilIcon data-icon="inline-start" />
                                            Editar
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="xs"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() => removeBadge(badge.id)}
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
