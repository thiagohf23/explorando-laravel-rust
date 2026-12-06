import { useForm } from '@inertiajs/react';

export default function AddressForm({
    onSaved,
    submitLabel = 'Salvar endereço',
}: {
    onSaved?: () => void;
    submitLabel?: string;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        label: 'Casa',
        recipient_name: '',
        cep: '',
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: 'SP',
        is_default: true,
    });

    function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        post('/addresses', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onSaved?.();
            },
        });
    }

    const inputClass =
        'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400';

    return (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-6">
            <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Apelido</label>
                <input
                    type="text"
                    value={data.label}
                    onChange={(e) => setData('label', e.target.value)}
                    placeholder="Casa, Trabalho..."
                    className={inputClass}
                />
                {errors.label && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.label}</p>}
            </div>

            <div className="sm:col-span-4">
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Destinatário</label>
                <input
                    type="text"
                    value={data.recipient_name}
                    onChange={(e) => setData('recipient_name', e.target.value)}
                    placeholder="Nome completo de quem vai receber"
                    className={inputClass}
                />
                {errors.recipient_name && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.recipient_name}</p>
                )}
            </div>

            <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">CEP</label>
                <input
                    type="text"
                    value={data.cep}
                    onChange={(e) => setData('cep', e.target.value)}
                    placeholder="01310-100"
                    className={inputClass}
                />
                {errors.cep && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.cep}</p>}
            </div>

            <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Rua / Logradouro
                </label>
                <input
                    type="text"
                    value={data.street}
                    onChange={(e) => setData('street', e.target.value)}
                    placeholder="Avenida Paulista"
                    className={inputClass}
                />
                {errors.street && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.street}</p>}
            </div>

            <div className="sm:col-span-1">
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Número</label>
                <input
                    type="text"
                    value={data.number}
                    onChange={(e) => setData('number', e.target.value)}
                    placeholder="1000"
                    className={inputClass}
                />
                {errors.number && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.number}</p>}
            </div>

            <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Complemento</label>
                <input
                    type="text"
                    value={data.complement}
                    onChange={(e) => setData('complement', e.target.value)}
                    placeholder="Apto, bloco (opcional)"
                    className={inputClass}
                />
                {errors.complement && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.complement}</p>
                )}
            </div>

            <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Bairro</label>
                <input
                    type="text"
                    value={data.neighborhood}
                    onChange={(e) => setData('neighborhood', e.target.value)}
                    placeholder="Bela Vista"
                    className={inputClass}
                />
                {errors.neighborhood && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.neighborhood}</p>
                )}
            </div>

            <div className="sm:col-span-1">
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Cidade</label>
                <input
                    type="text"
                    value={data.city}
                    onChange={(e) => setData('city', e.target.value)}
                    placeholder="São Paulo"
                    className={inputClass}
                />
                {errors.city && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.city}</p>}
            </div>

            <div className="sm:col-span-1">
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">UF</label>
                <input
                    type="text"
                    maxLength={2}
                    value={data.state}
                    onChange={(e) => setData('state', e.target.value.toUpperCase())}
                    placeholder="SP"
                    className={`${inputClass} uppercase`}
                />
                {errors.state && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.state}</p>}
            </div>

            <div className="flex items-center justify-between gap-4 sm:col-span-6">
                <label className="inline-flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                    <input
                        type="checkbox"
                        checked={data.is_default}
                        onChange={(e) => setData('is_default', e.target.checked)}
                        className="rounded border-zinc-300 dark:border-zinc-700"
                    />
                    Definir como endereço padrão
                </label>

                <button
                    type="submit"
                    disabled={processing}
                    className="cursor-pointer rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                    {processing ? 'Salvando...' : submitLabel}
                </button>
            </div>
        </form>
    );
}
