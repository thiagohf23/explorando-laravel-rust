import { Head, router } from '@inertiajs/react';

import AddressForm from '../../components/AddressForm';
import StoreLayout from '../../layouts/StoreLayout';
import type { Address } from '../../types/store';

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
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">Meus Endereços</h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Gerencie seus endereços de entrega para cálculo automático de frete e checkout rápido.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
                <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-3 dark:border-zinc-800 dark:bg-zinc-900">
                    <h2 className="mb-4 text-base font-semibold text-zinc-950 dark:text-white">
                        Adicionar novo endereço
                    </h2>
                    <AddressForm />
                </section>

                <section className="space-y-4 lg:col-span-2">
                    <h2 className="text-base font-semibold text-zinc-950 dark:text-white">Endereços salvos</h2>

                    {addresses.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                            Você ainda não cadastrou nenhum endereço.
                        </div>
                    ) : (
                        addresses.map((address) => (
                            <div
                                key={address.id}
                                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-zinc-950 dark:text-white">{address.label}</span>
                                    {address.is_default && (
                                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                            Padrão
                                        </span>
                                    )}
                                </div>

                                <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
                                    {address.recipient_name}
                                </p>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                    {address.street}, {address.number}
                                    {address.complement ? ` — ${address.complement}` : ''}
                                </p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                    {address.neighborhood} · {address.city}/{address.state} · CEP {address.cep}
                                </p>

                                <div className="mt-4 flex gap-3 text-xs font-medium">
                                    {!address.is_default && (
                                        <button
                                            type="button"
                                            onClick={() => makeDefault(address.id)}
                                            className="cursor-pointer text-zinc-900 underline hover:text-[#F53003] dark:text-zinc-100"
                                        >
                                            Definir como padrão
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeAddress(address.id)}
                                        className="cursor-pointer text-red-600 hover:underline dark:text-red-400"
                                    >
                                        Excluir
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </section>
            </div>
        </StoreLayout>
    );
}
