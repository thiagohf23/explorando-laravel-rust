import { Link, usePage } from '@inertiajs/react';
import {
    ClipboardListIcon,
    ExternalLinkIcon,
    FolderTreeIcon,
    LayoutDashboardIcon,
    PackageIcon,
    SparklesIcon,
    TagIcon,
    TicketPercentIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AdminNav() {
    const pathname = (usePage().url.split('?')[0] || '/admin').trim();

    const tabs = [
        { href: '/admin', label: 'Visão Geral', exact: true, icon: LayoutDashboardIcon },
        { href: '/admin/products', label: 'Produtos', exact: false, icon: PackageIcon },
        { href: '/admin/categories', label: 'Categorias', exact: false, icon: FolderTreeIcon },
        { href: '/admin/badges', label: 'Badges', exact: false, icon: TagIcon },
        { href: '/admin/orders', label: 'Pedidos', exact: false, icon: ClipboardListIcon },
        { href: '/admin/coupons', label: 'Cupons & Banners', exact: false, icon: TicketPercentIcon },
        { href: '/admin/appearance', label: 'Vitrine & Natal', exact: false, icon: SparklesIcon },
    ];

    const activeHref =
        tabs.find((tab) => (tab.exact ? pathname === tab.href : pathname.startsWith(tab.href)))?.href ?? '/admin';

    return (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-4">
            <Tabs value={activeHref} className="w-full sm:w-auto">
                <TabsList className="no-scrollbar h-auto max-w-full flex-nowrap justify-start overflow-x-auto p-1 sm:flex-wrap">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <TabsTrigger key={tab.href} value={tab.href} asChild>
                                <Link href={tab.href} className="shrink-0">
                                    <Icon data-icon="inline-start" />
                                    <span>{tab.label}</span>
                                </Link>
                            </TabsTrigger>
                        );
                    })}
                </TabsList>
            </Tabs>

            <Button variant="ghost" size="sm" asChild>
                <Link href="/">
                    <span>Ver vitrine pública</span>
                    <ExternalLinkIcon data-icon="inline-end" />
                </Link>
            </Button>
        </div>
    );
}
