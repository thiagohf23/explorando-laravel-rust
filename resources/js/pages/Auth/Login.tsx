import { Head, Link, useForm } from '@inertiajs/react';

import StoreLayout from '../../layouts/StoreLayout';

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

            <div className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <h1 className="text-2xl font-semibold text-zinc-950 dark:text-white">Entrar na conta</h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Acesse seus endereços salvos, finalize pedidos ou gerencie a loja.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={() =>
                            setData({
                                email: 'cliente@lojarust.com.br',
                                password: 'password',
                                remember: true,
                            })
                        }
                        className="cursor-pointer rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                        Cliente Demo
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            setData({
                                email: 'admin@lojarust.com.br',
                                password: 'password',
                                remember: true,
                            })
                        }
                        className="cursor-pointer rounded-lg border border-dashed border-red-300 bg-red-50/70 px-3 py-2 text-xs font-semibold text-[#F53003] hover:bg-red-100/70 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/40"
                    >
                        Admin Demo
                    </button>
                </div>

                <form onSubmit={submit} className="mt-5 space-y-4">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            E-mail
                        </label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                        {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Senha</label>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                        {errors.password && (
                            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
                        )}
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                        />
                        Manter conectado
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full cursor-pointer rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-[#F53003] dark:hover:bg-[#d92a02]"
                    >
                        {processing ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>

                <p className="mt-5 text-center text-xs text-zinc-600 dark:text-zinc-400">
                    Ainda não tem conta?{' '}
                    <Link href="/register" className="font-semibold text-zinc-950 underline dark:text-white">
                        Criar conta
                    </Link>
                </p>
            </div>
        </StoreLayout>
    );
}
