import { Link } from '@inertiajs/react';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
            <main className="flex items-center gap-4 text-zinc-500 dark:text-zinc-400">
                <span className="border-r border-zinc-300 pr-4 text-xl font-semibold text-zinc-900 dark:border-zinc-700 dark:text-white">
                    {error.status}
                </span>
                <p className="text-sm">{error.message}</p>
            </main>
            <Link
                href="/"
                className="mt-6 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
            >
                Voltar para a Loja
            </Link>
        </div>
    );
}
