import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArmchairIcon, CpuIcon, FlameIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon, XIcon } from 'lucide-react';
import { useMemo, useState } from 'react';

import AdminNav from '@/components/AdminNav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import StoreLayout from '@/layouts/StoreLayout';
import { formatBRL, formatWeight, tokenBadgeClass } from '@/lib/format';
import type { Badge as StoreBadge, Category, Product } from '@/types/store';

interface Props {
    products: Product[];
    categories: Category[];
    badges: StoreBadge[];
}

export default function AdminProducts({ products, categories, badges }: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [filterText, setFilterText] = useState('');
    const [filterTab, setFilterTab] = useState<'all' | 'active' | 'low_stock'>('all');
    const defaultCategory = categories[0];

    const createForm = useForm({
        name: '',
        slug: '',
        category_id: defaultCategory ? String(defaultCategory.id) : '',
        category: defaultCategory ? defaultCategory.name : 'Periféricos',
        description: '',
        price: '199.90',
        weight_grams: 450,
        stock: 10,
        badge_id: '',
        badge: '',
        is_active: true,
    });

    const editForm = useForm({
        name: '',
        slug: '',
        category_id: '',
        category: '',
        description: '',
        price: '',
        weight_grams: 450,
        stock: 0,
        badge_id: '',
        badge: '',
        is_active: true,
    });

    const filteredProducts = useMemo(() => {
        const needle = filterText.trim().toLowerCase();
        return products.filter((product) => {
            if (filterTab === 'active' && !product.is_active) return false;
            if (filterTab === 'low_stock' && product.stock > 5) return false;
            if (!needle) return true;
            return (
                product.name.toLowerCase().includes(needle) ||
                product.category.toLowerCase().includes(needle) ||
                product.slug.toLowerCase().includes(needle) ||
                (product.badge ?? '').toLowerCase().includes(needle)
            );
        });
    }, [products, filterText, filterTab]);

    function submitCreate(event: React.FormEvent) {
        event.preventDefault();
        createForm.transform((data) => ({
            ...data,
            category_id: data.category_id ? Number(data.category_id) : null,
            badge_id: data.badge_id ? Number(data.badge_id) : null,
        }));
        createForm.post('/admin/products', {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    }

    function startEdit(product: Product) {
        setEditingId(product.id);
        const matchedCat =
            categories.find((c) => c.id === product.category_id) ??
            categories.find((c) => c.name.toLowerCase() === product.category.toLowerCase());
        const matchedBadge =
            badges.find((b) => b.id === product.badge_id) ??
            badges.find((b) => product.badge && b.name.toLowerCase() === product.badge.toLowerCase());

        editForm.setData({
            name: product.name,
            slug: product.slug,
            category_id: matchedCat ? String(matchedCat.id) : '',
            category: product.category,
            description: product.description,
            price: String(product.price),
            weight_grams: product.weight_grams,
            stock: product.stock,
            badge_id: matchedBadge ? String(matchedBadge.id) : '',
            badge: product.badge ?? '',
            is_active: product.is_active,
        });
    }

    function submitEdit(event: React.FormEvent, productId: number) {
        event.preventDefault();
        editForm.transform((data) => ({
            ...data,
            category_id: data.category_id ? Number(data.category_id) : null,
            badge_id: data.badge_id ? Number(data.badge_id) : null,
        }));
        editForm.patch(`/admin/products/${productId}`, {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
        });
    }

    function removeProduct(productId: number) {
        router.delete(`/admin/products/${productId}`, { preserveScroll: true });
    }

    return (
        <StoreLayout>
            <Head title="Produtos Admin — LojaRust" />

            <div className="mb-4">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Gerenciar Produtos</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Vincule produtos a categorias (eletrônicos ou não) e aplique badges cadastradas no catálogo.
                </p>
            </div>

            <AdminNav />

            <Card className="mb-8 shadow-xs">
                <CardHeader>
                    <CardTitle className="text-base">Novo Produto</CardTitle>
                    <CardDescription>Cadastre novos itens e associe categoria e selo editorial.</CardDescription>
                    <CardAction className="flex gap-2">
                        <Button variant="link" size="xs" className="text-brand" asChild>
                            <Link href="/admin/categories">
                                <PlusIcon data-icon="inline-start" />
                                Nova categoria
                            </Link>
                        </Button>
                        <Button variant="link" size="xs" className="text-brand" asChild>
                            <Link href="/admin/badges">
                                <PlusIcon data-icon="inline-start" />
                                Nova badge
                            </Link>
                        </Button>
                    </CardAction>
                </CardHeader>

                <CardContent>
                    <form onSubmit={submitCreate}>
                        <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                            <Field
                                className="sm:col-span-3"
                                data-invalid={Boolean(createForm.errors.name) || undefined}
                            >
                                <FieldLabel htmlFor="create-product-name">Nome</FieldLabel>
                                <Input
                                    id="create-product-name"
                                    type="text"
                                    value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    placeholder="Headset Wireless Studio"
                                    aria-invalid={Boolean(createForm.errors.name) || undefined}
                                />
                                <FieldError>{createForm.errors.name}</FieldError>
                            </Field>

                            <Field
                                className="sm:col-span-3"
                                data-invalid={Boolean(createForm.errors.slug) || undefined}
                            >
                                <FieldLabel htmlFor="create-product-slug">Slug (opcional)</FieldLabel>
                                <Input
                                    id="create-product-slug"
                                    type="text"
                                    value={createForm.data.slug}
                                    onChange={(e) => createForm.setData('slug', e.target.value)}
                                    placeholder="gerado automaticamente"
                                    aria-invalid={Boolean(createForm.errors.slug) || undefined}
                                />
                                <FieldError>{createForm.errors.slug}</FieldError>
                            </Field>

                            <Field
                                className="sm:col-span-2"
                                data-invalid={Boolean(createForm.errors.category) || undefined}
                            >
                                <FieldLabel htmlFor="create-product-category">Categoria</FieldLabel>
                                <Select
                                    value={
                                        createForm.data.category_id ||
                                        (defaultCategory ? String(defaultCategory.id) : 'none')
                                    }
                                    onValueChange={(value) => {
                                        const actual = value === 'none' ? '' : value;
                                        const selected = categories.find((c) => String(c.id) === actual);
                                        createForm.setData({
                                            ...createForm.data,
                                            category_id: actual,
                                            category: selected?.name ?? '',
                                        });
                                    }}
                                >
                                    <SelectTrigger id="create-product-category" className="w-full">
                                        <SelectValue placeholder="Selecione uma categoria" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {categories.length === 0 && (
                                                <SelectItem value="none">Sem categoria</SelectItem>
                                            )}
                                            {categories.map((cat) => (
                                                <SelectItem key={cat.id} value={String(cat.id)}>
                                                    {cat.icon} {cat.name} (
                                                    {cat.is_electronic ? 'Eletrônico' : 'Não eletrônico'})
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <FieldError>{createForm.errors.category}</FieldError>
                            </Field>

                            <Field
                                className="sm:col-span-1"
                                data-invalid={Boolean(createForm.errors.price) || undefined}
                            >
                                <FieldLabel htmlFor="create-product-price">Preço (R$)</FieldLabel>
                                <Input
                                    id="create-product-price"
                                    type="text"
                                    value={createForm.data.price}
                                    onChange={(e) => createForm.setData('price', e.target.value)}
                                    aria-invalid={Boolean(createForm.errors.price) || undefined}
                                />
                                <FieldError>{createForm.errors.price}</FieldError>
                            </Field>

                            <Field className="sm:col-span-1">
                                <FieldLabel htmlFor="create-product-weight">Peso (g)</FieldLabel>
                                <Input
                                    id="create-product-weight"
                                    type="number"
                                    value={createForm.data.weight_grams}
                                    onChange={(e) => createForm.setData('weight_grams', Number(e.target.value) || 0)}
                                />
                            </Field>

                            <Field className="sm:col-span-1">
                                <FieldLabel htmlFor="create-product-stock">Estoque</FieldLabel>
                                <Input
                                    id="create-product-stock"
                                    type="number"
                                    value={createForm.data.stock}
                                    onChange={(e) => createForm.setData('stock', Number(e.target.value) || 0)}
                                />
                            </Field>

                            <Field className="sm:col-span-1">
                                <FieldLabel htmlFor="create-product-badge">Selo / Badge</FieldLabel>
                                <Select
                                    value={createForm.data.badge_id || 'none'}
                                    onValueChange={(value) => {
                                        const actual = value === 'none' ? '' : value;
                                        const selected = badges.find((b) => String(b.id) === actual);
                                        createForm.setData({
                                            ...createForm.data,
                                            badge_id: actual,
                                            badge: selected?.name ?? '',
                                        });
                                    }}
                                >
                                    <SelectTrigger id="create-product-badge" className="w-full">
                                        <SelectValue placeholder="Sem badge editorial" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectItem value="none">Sem badge editorial</SelectItem>
                                            {badges
                                                .filter((b) => b.is_active)
                                                .map((badge) => (
                                                    <SelectItem key={badge.id} value={String(badge.id)}>
                                                        {badge.icon ? `${badge.icon} ` : ''}
                                                        {badge.name}
                                                    </SelectItem>
                                                ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field
                                className="sm:col-span-6"
                                data-invalid={Boolean(createForm.errors.description) || undefined}
                            >
                                <FieldLabel htmlFor="create-product-description">Descrição</FieldLabel>
                                <Textarea
                                    id="create-product-description"
                                    rows={2}
                                    value={createForm.data.description}
                                    onChange={(e) => createForm.setData('description', e.target.value)}
                                    placeholder="Especificações e diferenciais do produto"
                                    aria-invalid={Boolean(createForm.errors.description) || undefined}
                                />
                                <FieldError>{createForm.errors.description}</FieldError>
                            </Field>

                            <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
                                <Field orientation="horizontal" className="w-auto">
                                    <Switch
                                        id="create-product-active"
                                        checked={createForm.data.is_active}
                                        onCheckedChange={(checked) => createForm.setData('is_active', checked)}
                                    />
                                    <FieldLabel htmlFor="create-product-active" className="font-normal">
                                        Produto ativo na vitrine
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
                                    {createForm.processing ? 'Salvando...' : 'Cadastrar produto'}
                                </Button>
                            </div>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>

            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <Tabs
                    value={filterTab}
                    onValueChange={(value) => setFilterTab(value as 'all' | 'active' | 'low_stock')}
                >
                    <TabsList>
                        <TabsTrigger value="all">Todos ({products.length})</TabsTrigger>
                        <TabsTrigger value="active">Ativos ({products.filter((p) => p.is_active).length})</TabsTrigger>
                        <TabsTrigger value="low_stock">
                            Estoque baixo ({products.filter((p) => p.stock <= 5).length})
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <InputGroup className="max-w-xs bg-card">
                    <InputGroupAddon align="inline-start">
                        <SearchIcon />
                    </InputGroupAddon>
                    <InputGroupInput
                        type="search"
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                        placeholder="Filtrar lista de produtos..."
                    />
                    {filterText && (
                        <InputGroupAddon align="inline-end">
                            <InputGroupButton size="icon-xs" onClick={() => setFilterText('')}>
                                <XIcon />
                            </InputGroupButton>
                        </InputGroupAddon>
                    )}
                </InputGroup>
            </div>

            <section className="flex flex-col gap-4">
                {filteredProducts.map((product) => (
                    <Card key={product.id} size="sm" className="shadow-xs">
                        <CardContent>
                            {editingId === product.id ? (
                                <form onSubmit={(e) => submitEdit(e, product.id)}>
                                    <FieldGroup className="grid grid-cols-1 gap-3 sm:grid-cols-6">
                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-name-${product.id}`}>Nome</FieldLabel>
                                            <Input
                                                id={`edit-name-${product.id}`}
                                                type="text"
                                                value={editForm.data.name}
                                                onChange={(e) => editForm.setData('name', e.target.value)}
                                            />
                                        </Field>

                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-cat-${product.id}`}>Categoria</FieldLabel>
                                            <Select
                                                value={editForm.data.category_id || 'legacy'}
                                                onValueChange={(value) => {
                                                    const actual = value === 'legacy' ? '' : value;
                                                    const selected = categories.find((c) => String(c.id) === actual);
                                                    editForm.setData({
                                                        ...editForm.data,
                                                        category_id: actual,
                                                        category: selected?.name ?? editForm.data.category,
                                                    });
                                                }}
                                            >
                                                <SelectTrigger id={`edit-cat-${product.id}`} className="w-full">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        {!editForm.data.category_id && (
                                                            <SelectItem value="legacy">
                                                                {editForm.data.category} (legado)
                                                            </SelectItem>
                                                        )}
                                                        {categories.map((cat) => (
                                                            <SelectItem key={cat.id} value={String(cat.id)}>
                                                                {cat.icon} {cat.name} (
                                                                {cat.is_electronic ? 'Eletrônico' : 'Não eletrônico'})
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </Field>

                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-badge-${product.id}`}>Badge</FieldLabel>
                                            <Select
                                                value={editForm.data.badge_id || 'none'}
                                                onValueChange={(value) => {
                                                    const actual = value === 'none' ? '' : value;
                                                    const selected = badges.find((b) => String(b.id) === actual);
                                                    editForm.setData({
                                                        ...editForm.data,
                                                        badge_id: actual,
                                                        badge: selected?.name ?? '',
                                                    });
                                                }}
                                            >
                                                <SelectTrigger id={`edit-badge-${product.id}`} className="w-full">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectItem value="none">Sem badge</SelectItem>
                                                        {badges.map((badge) => (
                                                            <SelectItem key={badge.id} value={String(badge.id)}>
                                                                {badge.icon ? `${badge.icon} ` : ''}
                                                                {badge.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        </Field>

                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-price-${product.id}`}>Preço (R$)</FieldLabel>
                                            <Input
                                                id={`edit-price-${product.id}`}
                                                type="text"
                                                value={editForm.data.price}
                                                onChange={(e) => editForm.setData('price', e.target.value)}
                                            />
                                        </Field>

                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-weight-${product.id}`}>Peso (g)</FieldLabel>
                                            <Input
                                                id={`edit-weight-${product.id}`}
                                                type="number"
                                                value={editForm.data.weight_grams}
                                                onChange={(e) =>
                                                    editForm.setData('weight_grams', Number(e.target.value) || 0)
                                                }
                                            />
                                        </Field>

                                        <Field className="sm:col-span-2">
                                            <FieldLabel htmlFor={`edit-stock-${product.id}`}>Estoque</FieldLabel>
                                            <Input
                                                id={`edit-stock-${product.id}`}
                                                type="number"
                                                value={editForm.data.stock}
                                                onChange={(e) => editForm.setData('stock', Number(e.target.value) || 0)}
                                            />
                                        </Field>

                                        <Field className="sm:col-span-6">
                                            <FieldLabel htmlFor={`edit-desc-${product.id}`}>Descrição</FieldLabel>
                                            <Textarea
                                                id={`edit-desc-${product.id}`}
                                                rows={2}
                                                value={editForm.data.description}
                                                onChange={(e) => editForm.setData('description', e.target.value)}
                                            />
                                        </Field>

                                        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-6">
                                            <Field orientation="horizontal" className="w-auto">
                                                <Switch
                                                    id={`edit-active-${product.id}`}
                                                    checked={editForm.data.is_active}
                                                    onCheckedChange={(checked) =>
                                                        editForm.setData('is_active', checked)
                                                    }
                                                />
                                                <FieldLabel
                                                    htmlFor={`edit-active-${product.id}`}
                                                    className="text-xs font-normal"
                                                >
                                                    Ativo na vitrine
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
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-base font-semibold text-foreground">
                                                {product.name}
                                            </span>
                                            <Badge variant="outline">
                                                {product.category_icon ?? '📦'} {product.category}
                                            </Badge>
                                            <Badge variant={(product.is_electronic ?? true) ? 'secondary' : 'outline'}>
                                                {(product.is_electronic ?? true) ? (
                                                    <CpuIcon data-icon="inline-start" />
                                                ) : (
                                                    <ArmchairIcon data-icon="inline-start" />
                                                )}
                                                {(product.is_electronic ?? true) ? 'Eletrônico' : 'Não eletrônico'}
                                            </Badge>
                                            {product.badge && (
                                                <Badge className={tokenBadgeClass(product.badge_color)}>
                                                    {product.badge_icon ? `${product.badge_icon} ` : ''}
                                                    {product.badge}
                                                </Badge>
                                            )}
                                            {product.is_best_seller && (
                                                <Badge className="bg-warning/15 text-warning">
                                                    <FlameIcon data-icon="inline-start" />
                                                    {product.units_sold} vendido(s)
                                                </Badge>
                                            )}
                                            {!product.is_active && <Badge variant="secondary">Inativo</Badge>}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {formatBRL(product.price)} · Estoque: {product.stock} ·{' '}
                                            {formatWeight(product.weight_grams)} · /{product.slug}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            onClick={() => startEdit(product)}
                                        >
                                            <PencilIcon data-icon="inline-start" />
                                            Editar
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="xs"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() => removeProduct(product.id)}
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
