import { Head, router } from '@inertiajs/react';
import { CheckCircle2Icon, MapPinIcon, Trash2Icon } from 'lucide-react';

import AddressForm from '@/components/AddressForm';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import StoreLayout from '@/layouts/StoreLayout';
import type { Address } from '@/types/store';

interface Props {
    addresses: Address[];
}

export default function Addresses({ addresses }: Props) {
    function makeDefault(addressId: number) {
        router.patch(`/addresses/${addressId}/default`, {}, { preserveScroll: true });
    }

    function removeAddress(addressId: number) {
        router.delete(`/addresses/${addressId}`, { preserveScroll: true });
    }

    return (
        <StoreLayout>
            <Head title="Meus Endereços — LojaRust" />

            <div className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">Meus Endereços</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Gerencie seus endereços de entrega para cálculo automático de frete e checkout rápido.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Adicionar novo endereço</CardTitle>
                        <CardDescription>Preencha o CEP e os dados de recebimento.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <AddressForm />
                    </CardContent>
                </Card>

                <section className="flex flex-col gap-4 lg:col-span-2">
                    <h2 className="text-base font-semibold text-foreground">Endereços salvos</h2>

                    {addresses.length === 0 ? (
                        <Empty className="border bg-card">
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <MapPinIcon />
                                </EmptyMedia>
                                <EmptyTitle>Nenhum endereço salvo</EmptyTitle>
                                <EmptyDescription>
                                    Cadastre um endereço ao lado para agilizar seu próximo pedido.
                                </EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    ) : (
                        addresses.map((address) => (
                            <Card key={address.id} size="sm">
                                <CardHeader>
                                    <div className="flex items-center justify-between gap-2">
                                        <CardTitle className="flex items-center gap-1.5">
                                            <MapPinIcon className="size-4 text-muted-foreground" />
                                            {address.label}
                                        </CardTitle>
                                        {address.is_default && (
                                            <Badge className="bg-success text-success-foreground">
                                                <CheckCircle2Icon data-icon="inline-start" />
                                                Padrão
                                            </Badge>
                                        )}
                                    </div>
                                    <CardDescription>{address.recipient_name}</CardDescription>
                                </CardHeader>

                                <CardContent className="flex flex-col gap-1 text-sm">
                                    <p className="text-foreground">
                                        {address.street}, {address.number}
                                        {address.complement ? ` — ${address.complement}` : ''}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {address.neighborhood} · {address.city}/{address.state} · CEP {address.cep}
                                    </p>
                                </CardContent>

                                <CardFooter className="justify-between gap-2">
                                    {!address.is_default ? (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            onClick={() => makeDefault(address.id)}
                                        >
                                            Definir como padrão
                                        </Button>
                                    ) : (
                                        <span className="text-xs text-muted-foreground">Endereço principal</span>
                                    )}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="xs"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => removeAddress(address.id)}
                                    >
                                        <Trash2Icon data-icon="inline-start" />
                                        Excluir
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))
                    )}
                </section>
            </div>
        </StoreLayout>
    );
}
