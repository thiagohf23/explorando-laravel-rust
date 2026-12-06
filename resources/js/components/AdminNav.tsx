import { Link, usePage } from '@inertiajs/react';

export default function AdminNav() {
    const url = usePage().url;

    const tabs = [
        { href: '/admin', label: 'Visão Geral', exact: true },
        { href: '/admin/products', label: 'Produtos', exact: false },
        { href: '/admin/coupons', label: 'Cupons & Banners', exact: false },
        { href: '/admin/appearance', label: 'Vitrine & Natal', exact: false },
    ];

    return (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <div className="flex flex-wrap gap-2">
                {tabs.map((tab) => {
                    const active = tab.exact ? url === tab.href : url.startsWith(tab.href);
                    return (
                        <Link
                            key={tab.href}
                            href={tab.href}
                            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                                active
                                    ? 'bg-zinc-900 text-white dark:bg-[#F53003] dark:text-white'
                                    : 'bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800 dark:hover:bg-zinc-800'
                            }`}
                        >
                            {tab.label}
                        </Link>
                    );
                })}
            </div>

            <Link
                href="/"
                className="text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
                Ver vitrine pública →
            </Link>
        </div>
    );
}
