import { Link, router, usePage } from '@inertiajs/react';
import {
    BookOpenIcon,
    DownloadIcon,
    FlameIcon,
    LogInIcon,
    LogOutIcon,
    MoonIcon,
    ShieldCheckIcon,
    ShoppingCartIcon,
    SparklesIcon,
    StoreIcon,
    SunIcon,
    TreePineIcon,
    UserPlusIcon,
} from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { toast } from 'sonner';

import MobileBottomBar from '@/components/MobileBottomBar';
import ScrollToTop from '@/components/ScrollToTop';
import SnowOverlay from '@/components/SnowOverlay';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { usePwaInstall } from '@/lib/pwa';
import { cn } from '@/lib/utils';
import type { SharedPageProps } from '@/types/store';

export default function StoreLayout({ children }: { children: ReactNode }) {
    const page = usePage<SharedPageProps>();
    const { auth, cartCount, status, name, storeSettings } = page.props;
    const flashToast = page.flash?.toast;
    const bannerMessage = typeof flashToast === 'string' ? flashToast : typeof status === 'string' ? status : null;
    const { canInstall, promptInstall } = usePwaInstall();

    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        setIsDark(document.documentElement.classList.contains('dark'));
    }, []);

    useEffect(() => {
        if (bannerMessage) {
            toast.success(bannerMessage);
        }
    }, [bannerMessage]);

    function toggleTheme() {
        const nextDark = !isDark;
        setIsDark(nextDark);
        document.documentElement.classList.toggle('dark', nextDark);
        const meta = document.getElementById('loja-theme-color');
        if (meta) {
            meta.setAttribute('content', nextDark ? '#0a0a0a' : '#ffffff');
        }
        try {
            localStorage.setItem('theme', nextDark ? 'dark' : 'light');
        } catch {}
    }

    function applyPromoCoupon(code: string) {
        router.post('/cart/coupon', { code }, { preserveScroll: true });
    }

    const themePreset = storeSettings?.theme_preset ?? 'natal';
    const showSnow = Boolean(storeSettings?.snow_enabled && themePreset === 'natal');
    const pathname = page.url.split('?')[0] || '/';
    const showMobileBar = pathname !== '/login' && pathname !== '/register';

    const topBarGradient =
        themePreset === 'natal'
            ? 'bg-gradient-to-r from-red-700 via-rose-600 to-emerald-700 text-white'
            : themePreset === 'black_friday'
              ? 'bg-gradient-to-r from-zinc-900 via-amber-600 to-zinc-900 text-white'
              : 'bg-primary text-primary-foreground';

    return (
        <TooltipProvider>
            <div className="relative min-h-screen bg-background text-foreground transition-colors duration-200">
                <SnowOverlay enabled={showSnow} />
                <Toaster position="top-right" richColors />

                {storeSettings?.promo_banner_enabled && (
                    <div
                        className={cn(
                            'relative z-30 px-4 py-2 text-center text-xs font-medium sm:text-sm',
                            topBarGradient,
                        )}
                    >
                        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2">
                            {themePreset === 'natal' ? (
                                <TreePineIcon className="size-4" />
                            ) : themePreset === 'black_friday' ? (
                                <FlameIcon className="size-4" />
                            ) : (
                                <SparklesIcon className="size-4" />
                            )}
                            <span>{storeSettings.promo_banner_text}</span>
                            {storeSettings.promo_banner_coupon_code && (
                                <Button
                                    type="button"
                                    size="xs"
                                    variant="secondary"
                                    onClick={() => applyPromoCoupon(storeSettings.promo_banner_coupon_code as string)}
                                    className="rounded-full bg-white/20 font-mono font-bold text-white hover:bg-white/30"
                                >
                                    Aplicar {storeSettings.promo_banner_coupon_code}
                                </Button>
                            )}
                        </div>
                    </div>
                )}

                <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
                        <div className="flex items-center gap-6">
                            <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
                                <span className="bg-brand text-brand-foreground inline-flex size-8 items-center justify-center rounded-lg shadow-xs">
                                    {themePreset === 'natal' ? (
                                        <TreePineIcon className="size-4" />
                                    ) : (
                                        <StoreIcon className="size-4" />
                                    )}
                                </span>
                                <span>{name || 'LojaRust'}</span>
                            </Link>

                            <nav className="hidden items-center gap-1 md:flex">
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href="/">Vitrine</Link>
                                </Button>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href="/ciclo-de-vida">
                                        <BookOpenIcon data-icon="inline-start" />
                                        Ciclo & Rust
                                    </Link>
                                </Button>
                                {auth?.user && (
                                    <>
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href="/addresses">Endereços</Link>
                                        </Button>
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href="/orders">Meus Pedidos</Link>
                                        </Button>
                                        {auth.user.is_admin && (
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                className="bg-brand/10 text-brand hover:bg-brand/20"
                                                asChild
                                            >
                                                <Link href="/admin">
                                                    <ShieldCheckIcon data-icon="inline-start" />
                                                    Admin
                                                </Link>
                                            </Button>
                                        )}
                                    </>
                                )}
                            </nav>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={toggleTheme}
                                aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
                                title={isDark ? 'Modo claro' : 'Modo escuro'}
                                className="size-9"
                            >
                                {isDark ? <SunIcon className="text-amber-400" /> : <MoonIcon />}
                            </Button>

                            {canInstall && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => void promptInstall()}
                                    className="hidden md:inline-flex"
                                >
                                    <DownloadIcon data-icon="inline-start" />
                                    Instalar App
                                </Button>
                            )}

                            <Button
                                variant="outline"
                                size="default"
                                data-cart-target="desktop"
                                className="hidden md:inline-flex"
                                asChild
                            >
                                <Link href="/cart">
                                    <ShoppingCartIcon data-icon="inline-start" />
                                    <span>Carrinho</span>
                                    <Badge className="bg-brand text-brand-foreground ml-1">{cartCount ?? 0}</Badge>
                                </Link>
                            </Button>

                            {auth?.user ? (
                                <div className="flex items-center gap-2">
                                    {auth.user.is_admin && (
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className="bg-brand/10 text-brand md:hidden"
                                            asChild
                                        >
                                            <Link href="/admin">Admin</Link>
                                        </Button>
                                    )}
                                    <span className="hidden text-sm text-muted-foreground lg:inline">
                                        Olá, {auth.user.name}
                                    </span>
                                    <Button variant="outline" size="sm" className="hidden md:inline-flex" asChild>
                                        <Link href="/logout" method="post" as="button">
                                            <LogOutIcon data-icon="inline-start" />
                                            Sair
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href="/login">
                                            <LogInIcon data-icon="inline-start" />
                                            Entrar
                                        </Link>
                                    </Button>
                                    <Button size="sm" className="hidden md:inline-flex" asChild>
                                        <Link href="/register">
                                            <UserPlusIcon data-icon="inline-start" />
                                            Criar conta
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>

                <footer
                    className={cn(
                        'relative z-10 mt-16 border-t bg-background/80 pt-8 text-xs text-muted-foreground md:pb-8',
                        showMobileBar ? 'pb-[calc(6.75rem+env(safe-area-inset-bottom))]' : 'pb-8',
                    )}
                >
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
                        <p>
                            <strong className="text-foreground">{name || 'LojaRust'}</strong> · Laravel for Rust + MySQL
                            8.4 + shadcn/ui
                        </p>
                        <div className="flex items-center gap-4">
                            <Link href="/" className="hover:text-foreground">
                                Vitrine
                            </Link>
                            <Separator orientation="vertical" className="h-3" />
                            <Link href="/ciclo-de-vida" className="hover:text-foreground">
                                Ciclo de Vida (Rust + Laravel)
                            </Link>
                            <Separator orientation="vertical" className="h-3" />
                            <Link href="/cart" className="hover:text-foreground">
                                Carrinho
                            </Link>
                            {auth?.user?.is_admin && (
                                <>
                                    <Separator orientation="vertical" className="h-3" />
                                    <Link href="/admin" className="hover:text-foreground">
                                        Painel Admin
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </footer>

                <ScrollToTop hasBottomBar={showMobileBar} />

                {showMobileBar && (
                    <MobileBottomBar
                        currentUrl={page.url}
                        cartCount={cartCount ?? 0}
                        user={auth?.user ?? null}
                        isDark={isDark}
                        onToggleTheme={toggleTheme}
                        themePreset={themePreset}
                    />
                )}
            </div>
        </TooltipProvider>
    );
}
