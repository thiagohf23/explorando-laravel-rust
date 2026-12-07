import { Head, Link, useForm } from '@inertiajs/react';
import { LogInIcon, ShieldCheckIcon, UserIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import StoreLayout from '@/layouts/StoreLayout';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function submit(event: React.FormEvent) {
        event.preventDefault();
        post('/login');
    }

    return (
        <StoreLayout>
            <Head title="Entrar — LojaRust" />

            <Card className="mx-auto max-w-md shadow-xs">
                <CardHeader>
                    <CardTitle className="text-2xl font-semibold tracking-tight">
                        <h1>Entrar na conta</h1>
                    </CardTitle>
                    <CardDescription>
                        Acesse seus endereços salvos, finalize pedidos ou gerencie a loja.
                    </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-5">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setData({
                                    email: 'cliente@lojarust.com.br',
                                    password: 'password',
                                    remember: true,
                                })
                            }
                        >
                            <UserIcon data-icon="inline-start" />
                            Cliente Demo
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            className="border border-brand/25 bg-brand/10 text-brand hover:bg-brand/15"
                            onClick={() =>
                                setData({
                                    email: 'admin@lojarust.com.br',
                                    password: 'password',
                                    remember: true,
                                })
                            }
                        >
                            <ShieldCheckIcon data-icon="inline-start" />
                            Admin Demo
                        </Button>
                    </div>

                    <FieldSeparator>ou entre com seu e-mail</FieldSeparator>

                    <form onSubmit={submit}>
                        <FieldGroup className="gap-4">
                            <Field data-invalid={Boolean(errors.email) || undefined}>
                                <FieldLabel htmlFor="login-email">E-mail</FieldLabel>
                                <Input
                                    id="login-email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    aria-invalid={Boolean(errors.email) || undefined}
                                    placeholder="voce@exemplo.com.br"
                                />
                                <FieldError>{errors.email}</FieldError>
                            </Field>

                            <Field data-invalid={Boolean(errors.password) || undefined}>
                                <FieldLabel htmlFor="login-password">Senha</FieldLabel>
                                <Input
                                    id="login-password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    aria-invalid={Boolean(errors.password) || undefined}
                                    placeholder="••••••••"
                                />
                                <FieldError>{errors.password}</FieldError>
                            </Field>

                            <Field orientation="horizontal">
                                <Checkbox
                                    id="login-remember"
                                    checked={data.remember}
                                    onCheckedChange={(checked) => setData('remember', Boolean(checked))}
                                />
                                <FieldLabel
                                    htmlFor="login-remember"
                                    className="text-xs font-normal text-muted-foreground"
                                >
                                    Manter conectado
                                </FieldLabel>
                            </Field>

                            <Button type="submit" disabled={processing} className="w-full" size="lg">
                                {processing ? (
                                    <Spinner data-icon="inline-start" />
                                ) : (
                                    <LogInIcon data-icon="inline-start" />
                                )}
                                {processing ? 'Entrando...' : 'Entrar'}
                            </Button>
                        </FieldGroup>
                    </form>
                </CardContent>

                <CardFooter className="justify-center text-xs text-muted-foreground">
                    <span>
                        Ainda não tem conta?{' '}
                        <Link href="/register" className="font-semibold text-foreground underline underline-offset-4">
                            Criar conta
                        </Link>
                    </span>
                </CardFooter>
            </Card>
        </StoreLayout>
    );
}
