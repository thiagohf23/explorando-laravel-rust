import { useForm } from '@inertiajs/react';
import { SaveIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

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

    return (
        <form onSubmit={handleSubmit}>
            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                <Field data-invalid={Boolean(errors.label) || undefined} className="sm:col-span-2">
                    <FieldLabel htmlFor="addr-label">Apelido</FieldLabel>
                    <Input
                        id="addr-label"
                        value={data.label}
                        aria-invalid={Boolean(errors.label) || undefined}
                        onChange={(e) => setData('label', e.target.value)}
                        placeholder="Casa, Trabalho..."
                    />
                    {errors.label && <FieldError>{errors.label}</FieldError>}
                </Field>

                <Field data-invalid={Boolean(errors.recipient_name) || undefined} className="sm:col-span-4">
                    <FieldLabel htmlFor="addr-recipient">Destinatário</FieldLabel>
                    <Input
                        id="addr-recipient"
                        value={data.recipient_name}
                        aria-invalid={Boolean(errors.recipient_name) || undefined}
                        onChange={(e) => setData('recipient_name', e.target.value)}
                        placeholder="Nome completo de quem vai receber"
                    />
                    {errors.recipient_name && <FieldError>{errors.recipient_name}</FieldError>}
                </Field>

                <Field data-invalid={Boolean(errors.cep) || undefined} className="sm:col-span-2">
                    <FieldLabel htmlFor="addr-cep">CEP</FieldLabel>
                    <Input
                        id="addr-cep"
                        value={data.cep}
                        aria-invalid={Boolean(errors.cep) || undefined}
                        onChange={(e) => setData('cep', e.target.value)}
                        placeholder="01310-100"
                    />
                    {errors.cep && <FieldError>{errors.cep}</FieldError>}
                </Field>

                <Field data-invalid={Boolean(errors.street) || undefined} className="sm:col-span-3">
                    <FieldLabel htmlFor="addr-street">Rua / Logradouro</FieldLabel>
                    <Input
                        id="addr-street"
                        value={data.street}
                        aria-invalid={Boolean(errors.street) || undefined}
                        onChange={(e) => setData('street', e.target.value)}
                        placeholder="Avenida Paulista"
                    />
                    {errors.street && <FieldError>{errors.street}</FieldError>}
                </Field>

                <Field data-invalid={Boolean(errors.number) || undefined} className="sm:col-span-1">
                    <FieldLabel htmlFor="addr-number">Número</FieldLabel>
                    <Input
                        id="addr-number"
                        value={data.number}
                        aria-invalid={Boolean(errors.number) || undefined}
                        onChange={(e) => setData('number', e.target.value)}
                        placeholder="1000"
                    />
                    {errors.number && <FieldError>{errors.number}</FieldError>}
                </Field>

                <Field data-invalid={Boolean(errors.complement) || undefined} className="sm:col-span-2">
                    <FieldLabel htmlFor="addr-complement">Complemento</FieldLabel>
                    <Input
                        id="addr-complement"
                        value={data.complement}
                        aria-invalid={Boolean(errors.complement) || undefined}
                        onChange={(e) => setData('complement', e.target.value)}
                        placeholder="Apto, bloco (opcional)"
                    />
                    {errors.complement && <FieldError>{errors.complement}</FieldError>}
                </Field>

                <Field data-invalid={Boolean(errors.neighborhood) || undefined} className="sm:col-span-2">
                    <FieldLabel htmlFor="addr-neighborhood">Bairro</FieldLabel>
                    <Input
                        id="addr-neighborhood"
                        value={data.neighborhood}
                        aria-invalid={Boolean(errors.neighborhood) || undefined}
                        onChange={(e) => setData('neighborhood', e.target.value)}
                        placeholder="Bela Vista"
                    />
                    {errors.neighborhood && <FieldError>{errors.neighborhood}</FieldError>}
                </Field>

                <Field data-invalid={Boolean(errors.city) || undefined} className="sm:col-span-1">
                    <FieldLabel htmlFor="addr-city">Cidade</FieldLabel>
                    <Input
                        id="addr-city"
                        value={data.city}
                        aria-invalid={Boolean(errors.city) || undefined}
                        onChange={(e) => setData('city', e.target.value)}
                        placeholder="São Paulo"
                    />
                    {errors.city && <FieldError>{errors.city}</FieldError>}
                </Field>

                <Field data-invalid={Boolean(errors.state) || undefined} className="sm:col-span-1">
                    <FieldLabel htmlFor="addr-state">UF</FieldLabel>
                    <Input
                        id="addr-state"
                        maxLength={2}
                        value={data.state}
                        aria-invalid={Boolean(errors.state) || undefined}
                        onChange={(e) => setData('state', e.target.value.toUpperCase())}
                        placeholder="SP"
                        className="uppercase"
                    />
                    {errors.state && <FieldError>{errors.state}</FieldError>}
                </Field>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-6">
                    <Field orientation="horizontal" className="w-auto">
                        <Checkbox
                            id="addr-default"
                            checked={data.is_default}
                            onCheckedChange={(checked) => setData('is_default', checked === true)}
                        />
                        <FieldLabel htmlFor="addr-default" className="font-normal">
                            Definir como endereço padrão
                        </FieldLabel>
                    </Field>

                    <Button type="submit" disabled={processing}>
                        {processing ? <Spinner data-icon="inline-start" /> : <SaveIcon data-icon="inline-start" />}
                        {processing ? 'Salvando...' : submitLabel}
                    </Button>
                </div>
            </FieldGroup>
        </form>
    );
}
