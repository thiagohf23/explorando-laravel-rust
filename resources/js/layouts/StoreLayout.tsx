import { Link, router, usePage } from '@inertiajs/react';
import { type ReactNode, useEffect, useState } from 'react';

import MobileBottomBar from '../components/MobileBottomBar';
import ScrollToTop from '../components/ScrollToTop';
import SnowOverlay from '../components/SnowOverlay';
import { usePwaInstall } from '../lib/pwa';
import type { SharedPageProps } from '../types/store';

export default function StoreLayout({ children }: { children: ReactNode }) {
    const page = usePage<SharedPageProps>();
    const { auth, cartCount, status, name, storeSettings } = page.props;
    const toast = page.flash?.toast;
    const bannerMessage = typeof toast === 'string' ? toast : typeof status === 'string' ? status : null;
    const { canInstall, promptInstall } = usePwaInstall();

    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        setIsDark(document.documentElement.classList.contains('dark'));
    }, []);

    function toggleTheme() {
        const nextDark = !isDark;
        setIsDark(nextDark);
        document.documentElement.classList.toggle('dark', nextDark);
        const meta = document.getElementById('loja-theme-color');
        if (meta) {
            meta.setAttribute('content', nextDark ? '#09090b' : '#fafafa');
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
              : 'bg-zinc-900 text-white dark:bg-zinc-800';

    return (
        <div className="relative min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
            <SnowOverlay enabled={showSnow} />

            {storeSettings?.promo_banner_enabled && (
                <div className={`relative z-30 px-4 py-2 text-center text-xs font-medium sm:text-sm ${topBarGradient}`}>
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2">
                        <span>{themePreset === 'natal' ? '🎄' : themePreset === 'black_friday' ? '⚡' : '✨'}</span>
                        <span>{storeSettings.promo_banner_text}</span>
                        {storeSettings.promo_banner_coupon_code && (
                            <button
                                type="button"
                                onClick={() => applyPromoCoupon(storeSettings.promo_banner_coupon_code as string)}
                                className="cursor-pointer rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-white backdrop-blur transition hover:bg-white/30"
                            >
                                Aplicar {storeSettings.promo_banner_coupon_code}
                            </button>
                        )}
                    </div>
                </div>
            )}

            <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F53003] text-sm font-bold text-white shadow-xs">
                                {themePreset === 'natal' ? '🎄' : 'LR'}
                            </span>
                            <span className="text-zinc-950 dark:text-white">{name || 'LojaRust'}</span>
                        </Link>
                        <nav className="hidden items-center gap-5 text-sm font-medium text-zinc-600 md:flex dark:text-zinc-400">
                            <Link href="/" className="transition hover:text-zinc-950 dark:hover:text-white">
                                Vitrine
                            </Link>
                            {auth?.user && (
                                <>
                                    <Link
                                        href="/addresses"
                                        className="transition hover:text-zinc-950 dark:hover:text-white"
                                    >
                                        Endereços
                                    </Link>
                                    <Link
                                        href="/orders"
                                        className="transition hover:text-zinc-950 dark:hover:text-white"
                                    >
                                        Meus Pedidos
                                    </Link>
                                    {auth.user.is_admin && (
                                        <Link
                                            href="/admin"
                                            className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-[#F53003] transition hover:bg-red-100 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-900/60"
                                        >
                                            Admin
                                        </Link>
                                    )}
                                </>
                            )}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2.5 text-sm">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
                            title={isDark ? 'Modo claro' : 'Modo escuro'}
                            className="inline-flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition hover:bg-zinc-100 md:h-9 md:w-9 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        >
                            {isDark ? (
                                <svg
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4 text-amber-400"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <circle cx="12" cy="12" r="4" />
                                    <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
                                </svg>
                            ) : (
                                <svg
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4 text-zinc-700"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z" />
                                </svg>
                            )}
                        </button>

                        {canInstall && (
                            <button
                                type="button"
                                onClick={() => void promptInstall()}
                                className="hidden cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 md:inline-flex dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
                            >
                                <span>📲</span>
                                <span>Instalar App</span>
                            </button>
                        )}

                        <Link
                            href="/cart"
                            data-cart-target="desktop"
                            className="hidden items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 font-medium text-zinc-800 shadow-xs transition hover:border-zinc-300 hover:bg-zinc-50 md:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                        >
                            <span>Carrinho</span>
                            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-zinc-900 px-1.5 py-0.5 text-xs font-semibold text-white dark:bg-[#F53003]">
                                {cartCount ?? 0}
                            </span>
                        </Link>

                        {auth?.user ? (
                            <div className="flex items-center gap-2">
                                {auth.user.is_admin && (
                                    <Link
                                        href="/admin"
                                        className="rounded-lg bg-red-50 px-2.5 py-2 text-xs font-semibold text-[#F53003] md:hidden dark:bg-red-950/60 dark:text-red-300"
                                    >
                                        Admin
                                    </Link>
                                )}
                                <span className="hidden text-zinc-600 lg:inline dark:text-zinc-400">
                                    Olá, {auth.user.name}
                                </span>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="hidden cursor-pointer rounded-lg border border-zinc-200 px-3 py-2 font-medium text-zinc-700 transition hover:bg-zinc-100 md:inline-flex dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Sair
                                </Link>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/login"
                                    className="rounded-lg border border-zinc-200 px-3 py-2 font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Entrar
                                </Link>
                                <Link
                                    href="/register"
                                    className="hidden rounded-lg bg-zinc-900 px-3 py-2 font-medium text-white transition hover:bg-zinc-800 md:inline-flex dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                                >
                                    Criar conta
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
                {bannerMessage && (
                    <div
                        role="status"
                        className="mb-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200"
                    >
                        <span>{bannerMessage}</span>
                    </div>
                )}

                {children}
            </main>

            <footer
                className={`relative z-10 mt-16 border-t border-zinc-200 bg-white/80 pt-8 text-xs text-zinc-500 md:pb-8 dark:border-zinc-800 dark:bg-zinc-950/80 dark:text-zinc-400 ${
                    showMobileBar ? 'pb-[calc(6.75rem+env(safe-area-inset-bottom))]' : 'pb-8'
                }`}
            >
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
                    <p>
                        <strong className="text-zinc-800 dark:text-zinc-200">{name || 'LojaRust'}</strong> · Laravel for
                        Rust + MySQL 8.4 + Inertia React
                    </p>
                    <div className="flex items-center gap-4">
                        <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">
                            Vitrine
                        </Link>
                        <Link href="/cart" className="hover:text-zinc-900 dark:hover:text-white">
                            Carrinho
                        </Link>
                        {auth?.user?.is_admin && (
                            <Link href="/admin" className="hover:text-zinc-900 dark:hover:text-white">
                                Painel Admin
                            </Link>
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
    );
}
