import { Head, Link, useForm } from '@inertiajs/react';
import { UserPlusIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import StoreLayout from '@/layouts/StoreLayout';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function submit(event: React.FormEvent) {
        event.preventDefault();
        post('/register');
    }

    return (
        <StoreLayout>
            <Head title="Criar conta — LojaRust" />

            <Card className="mx-auto max-w-md shadow-xs">
                <CardHeader>
                    <CardTitle className="text-2xl font-semibold tracking-tight">
                        <h1>Criar conta</h1>
                    </CardTitle>
                    <CardDescription>Seu carrinho atual será mantido automaticamente após o cadastro.</CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={submit}>
                        <FieldGroup className="gap-4">
                            <Field data-invalid={Boolean(errors.name) || undefined}>
                                <FieldLabel htmlFor="register-name">Nome completo</FieldLabel>
                                <Input
                                    id="register-name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    aria-invalid={Boolean(errors.name) || undefined}
                                    placeholder="Seu nome"
                                />
                                <FieldError>{errors.name}</FieldError>
                            </Field>

                            <Field data-invalid={Boolean(errors.email) || undefined}>
                                <FieldLabel htmlFor="register-email">E-mail</FieldLabel>
                                <Input
                                    id="register-email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    aria-invalid={Boolean(errors.email) || undefined}
                                    placeholder="voce@exemplo.com.br"
                                />
                                <FieldError>{errors.email}</FieldError>
                            </Field>

                            <Field data-invalid={Boolean(errors.password) || undefined}>
                                <FieldLabel htmlFor="register-password">Senha</FieldLabel>
                                <Input
                                    id="register-password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    aria-invalid={Boolean(errors.password) || undefined}
                                    placeholder="Mínimo 8 caracteres"
                                />
                                <FieldError>{errors.password}</FieldError>
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="register-password-confirmation">Confirmar senha</FieldLabel>
                                <Input
                                    id="register-password-confirmation"
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="Repita a senha"
                                />
                            </Field>

                            <Button type="submit" disabled={processing} className="w-full" size="lg">
                                {processing ? (
                                    <Spinner data-icon="inline-start" />
                                ) : (
                                    <UserPlusIcon data-icon="inline-start" />
                                )}
                                {processing ? 'Criando conta...' : 'Criar conta'}
                            </Button>
                        </FieldGroup>
                    </form>
                </CardContent>

                <CardFooter className="justify-center text-xs text-muted-foreground">
                    <span>
                        Já possui conta?{' '}
                        <Link href="/login" className="font-semibold text-foreground underline underline-offset-4">
                            Entrar
                        </Link>
                    </span>
                </CardFooter>
            </Card>
        </StoreLayout>
    );
}
