import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import { usePwaInstall } from '../lib/pwa';
import type { User } from '../types/store';

interface Props {
    currentUrl: string;
    cartCount: number;
    user: User | null;
    isDark: boolean;
    onToggleTheme: () => void;
    themePreset: string;
}

export default function MobileBottomBar({ currentUrl, cartCount, user, isDark, onToggleTheme, themePreset }: Props) {
    const [accountOpen, setAccountOpen] = useState(false);
    const [dragOffset, setDragOffset] = useState(0);
    const dragStartY = useRef<number | null>(null);
    const { canInstall, isStandalone, isIos, promptInstall } = usePwaInstall();

    useEffect(() => {
        setAccountOpen(false);
        setDragOffset(0);
    }, [currentUrl]);

    useEffect(() => {
        if (!accountOpen) {
            return;
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setAccountOpen(false);
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [accountOpen]);

    const pathname = currentUrl.split('?')[0] || '/';
    const isHome = pathname === '/' || pathname.startsWith('/products');
    const isCart = pathname === '/cart';
    const isCheckout = pathname === '/checkout';
    const isOrders = pathname.startsWith('/orders');
    const isAccountRoute =
        pathname.startsWith('/addresses') ||
        pathname.startsWith('/admin') ||
        pathname === '/login' ||
        pathname === '/register';

    const initials = user?.name
        ? user.name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() ?? '')
              .join('')
        : '';

    function handleHandlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
        dragStartY.current = event.clientY;
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function handleHandlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
        if (dragStartY.current === null) {
            return;
        }
        const delta = Math.max(0, event.clientY - dragStartY.current);
        setDragOffset(delta);
    }

    function handleHandlePointerUp() {
        if (dragOffset > 72) {
            setAccountOpen(false);
        }
        dragStartY.current = null;
        setDragOffset(0);
    }

    const centerGradient =
        themePreset === 'natal'
            ? 'from-[#F53003] via-rose-600 to-emerald-600 shadow-red-600/35'
            : themePreset === 'black_friday'
              ? 'from-amber-500 to-orange-600 shadow-amber-600/35'
              : 'from-[#F53003] to-orange-600 shadow-red-600/35';

    return (
        <>
            <nav
                aria-label="Navegação mobile"
                className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 px-3 md:hidden"
            >
                <div className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 items-end rounded-[28px] border border-zinc-200/85 bg-white/92 px-1.5 py-1.5 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.22)] backdrop-blur-xl dark:border-zinc-700/80 dark:bg-zinc-900/92 dark:shadow-[0_14px_44px_-10px_rgba(0,0,0,0.7)]">
                    <Link
                        href="/"
                        className={`flex min-h-12 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-semibold transition active:scale-95 ${
                            isHome
                                ? 'text-[#F53003] dark:text-red-400'
                                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        <span
                            className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                                isHome ? 'bg-red-50 dark:bg-red-950/60' : ''
                            }`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="h-5 w-5"
                                fill={isHome ? 'currentColor' : 'none'}
                                stroke="currentColor"
                                strokeWidth={isHome ? '1.6' : '2'}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z"
                                />
                            </svg>
                        </span>
                        <span>Vitrine</span>
                    </Link>

                    <Link
                        href="/orders"
                        className={`flex min-h-12 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-semibold transition active:scale-95 ${
                            isOrders
                                ? 'text-[#F53003] dark:text-red-400'
                                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        <span
                            className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                                isOrders ? 'bg-red-50 dark:bg-red-950/60' : ''
                            }`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 7h6m-6 4h4"
                                />
                            </svg>
                        </span>
                        <span>Pedidos</span>
                    </Link>

                    <Link
                        href="/checkout"
                        aria-label="Ir para o Checkout"
                        className="relative flex min-h-12 touch-manipulation flex-col items-center justify-end gap-1 pb-1 text-[10px] font-bold transition active:scale-95"
                    >
                        <span
                            className={`relative -mt-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ring-4 ring-white transition dark:ring-zinc-950 ${centerGradient} ${
                                isCheckout ? 'scale-105 ring-emerald-400/80 dark:ring-emerald-500/80' : ''
                            }`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="h-6 w-6"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.1"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M9 12.75 11.25 15 15 9.75M5.25 6.75h13.5l-1.1 10.2a2.25 2.25 0 0 1-2.24 2.05H8.59a2.25 2.25 0 0 1-2.24-2.05L5.25 6.75Zm3.75 0V5.25a3 3 0 0 1 6 0v1.5"
                                />
                            </svg>
                            {cartCount > 0 && (
                                <span
                                    aria-hidden="true"
                                    className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400 dark:border-zinc-950"
                                />
                            )}
                        </span>
                        <span
                            className={
                                isCheckout ? 'text-[#F53003] dark:text-red-400' : 'text-zinc-900 dark:text-zinc-100'
                            }
                        >
                            Checkout
                        </span>
                    </Link>

                    <Link
                        href="/cart"
                        data-cart-target="mobile"
                        className={`relative flex min-h-12 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-semibold transition active:scale-95 ${
                            isCart
                                ? 'text-[#F53003] dark:text-red-400'
                                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        <span
                            className={`relative flex h-7 w-10 items-center justify-center rounded-full transition ${
                                isCart ? 'bg-red-50 dark:bg-red-950/60' : ''
                            }`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="h-5 w-5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M3 4h2.5l2.1 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 .97-.76L20 7.5H6.2M9.5 19a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm8.5 0a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z"
                                />
                            </svg>
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-0.5 inline-flex min-w-4.5 items-center justify-center rounded-full bg-[#F53003] px-1 py-0.5 text-[10px] leading-none font-bold text-white shadow-xs">
                                    {cartCount > 99 ? '99+' : cartCount}
                                </span>
                            )}
                        </span>
                        <span>Carrinho</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setAccountOpen(true)}
                        aria-expanded={accountOpen}
                        aria-label="Abrir menu da conta"
                        className={`flex min-h-12 cursor-pointer touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-semibold transition active:scale-95 ${
                            accountOpen || isAccountRoute
                                ? 'text-[#F53003] dark:text-red-400'
                                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        <span
                            className={`relative flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold transition ${
                                user
                                    ? user.is_admin
                                        ? 'border-[#F53003] bg-red-50 text-[#F53003] dark:bg-red-950/60 dark:text-red-300'
                                        : 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950'
                                    : 'border-zinc-300 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200'
                            }`}
                        >
                            {user ? (
                                initials || 'U'
                            ) : (
                                <svg
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15.75 7.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 19.5a7.5 7.5 0 0 1 15 0"
                                    />
                                </svg>
                            )}
                            {user && (
                                <span
                                    aria-hidden="true"
                                    className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-zinc-900"
                                />
                            )}
                        </span>
                        <span>Conta</span>
                    </button>
                </div>
            </nav>

            {accountOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-center md:hidden">
                    <button
                        type="button"
                        aria-label="Fechar menu da conta"
                        onClick={() => setAccountOpen(false)}
                        className="fixed inset-0 bg-zinc-950/55 backdrop-blur-xs transition-opacity"
                    />

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Conta e Atalhos"
                        style={{ transform: `translateY(${dragOffset}px)` }}
                        className="relative z-10 w-full max-w-md rounded-t-3xl border-t border-zinc-200 bg-white px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl transition-transform duration-150 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <div
                            onPointerDown={handleHandlePointerDown}
                            onPointerMove={handleHandlePointerMove}
                            onPointerUp={handleHandlePointerUp}
                            onPointerCancel={handleHandlePointerUp}
                            className="flex cursor-grab touch-none justify-center py-2.5 active:cursor-grabbing"
                            title="Arraste para baixo para fechar"
                        >
                            <span className="h-1.5 w-11 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                        </div>

                        <div className="mb-4 flex items-center justify-between gap-3">
                            {user ? (
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-900 text-sm font-bold text-white dark:bg-[#F53003]">
                                        {initials || 'LR'}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                                                {user.name}
                                            </p>
                                            {user.is_admin && (
                                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-[#F53003] dark:bg-red-950 dark:text-red-300">
                                                    Admin
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400">{user.email}</p>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-base font-semibold text-zinc-950 dark:text-white">
                                        Sua Conta LojaRust
                                    </p>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Entre para salvar endereços, acompanhar pedidos ou acessar o Admin.
                                    </p>
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => setAccountOpen(false)}
                                aria-label="Fechar"
                                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                ✕
                            </button>
                        </div>

                        {user ? (
                            <div className="space-y-2">
                                <Link
                                    href="/orders"
                                    onClick={() => setAccountOpen(false)}
                                    className="flex min-h-12 items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 text-sm font-medium text-zinc-900 transition active:scale-[0.99] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                                >
                                    <span>📦 Meus Pedidos</span>
                                    <span className="text-zinc-400">→</span>
                                </Link>

                                <Link
                                    href="/addresses"
                                    onClick={() => setAccountOpen(false)}
                                    className="flex min-h-12 items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 text-sm font-medium text-zinc-900 transition active:scale-[0.99] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                                >
                                    <span>📍 Endereços de Entrega</span>
                                    <span className="text-zinc-400">→</span>
                                </Link>

                                {user.is_admin && (
                                    <Link
                                        href="/admin"
                                        onClick={() => setAccountOpen(false)}
                                        className="flex min-h-12 items-center justify-between rounded-2xl border border-red-200 bg-red-50/70 px-4 text-sm font-semibold text-[#F53003] transition active:scale-[0.99] dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300"
                                    >
                                        <span>🛠️ Painel Admin (Produtos & Natal)</span>
                                        <span>→</span>
                                    </Link>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2.5">
                                <Link
                                    href="/login"
                                    onClick={() => setAccountOpen(false)}
                                    className="flex min-h-12 items-center justify-center rounded-2xl bg-zinc-900 px-4 text-sm font-semibold text-white dark:bg-[#F53003]"
                                >
                                    Entrar
                                </Link>
                                <Link
                                    href="/register"
                                    onClick={() => setAccountOpen(false)}
                                    className="flex min-h-12 items-center justify-center rounded-2xl border border-zinc-300 px-4 text-sm font-semibold text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
                                >
                                    Criar conta
                                </Link>
                            </div>
                        )}

                        <div className="mt-3 space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                            <button
                                type="button"
                                onClick={onToggleTheme}
                                className="flex min-h-12 w-full cursor-pointer items-center justify-between rounded-2xl border border-zinc-200 px-4 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                <span>{isDark ? '☀️ Ativar modo claro' : '🌙 Ativar modo escuro'}</span>
                                <span className="text-xs text-zinc-500">{isDark ? 'Escuro' : 'Claro'}</span>
                            </button>

                            {canInstall ? (
                                <button
                                    type="button"
                                    onClick={() => void promptInstall()}
                                    className="flex min-h-12 w-full cursor-pointer items-center justify-between rounded-2xl bg-emerald-600 px-4 text-sm font-semibold text-white transition hover:bg-emerald-500"
                                >
                                    <span>📲 Instalar App LojaRust (PWA)</span>
                                    <span>Instalar</span>
                                </button>
                            ) : isStandalone ? (
                                <div className="flex min-h-11 items-center justify-between rounded-2xl bg-emerald-50 px-4 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                                    <span>✓ Rodando no modo App (PWA Standalone)</span>
                                </div>
                            ) : isIos ? (
                                <div className="rounded-2xl bg-zinc-100 px-4 py-2.5 text-xs text-zinc-600 dark:bg-zinc-800/80 dark:text-zinc-300">
                                    No iPhone/iPad: toque em <strong>Compartilhar</strong> e depois{' '}
                                    <strong>Adicionar à Tela de Início</strong>.
                                </div>
                            ) : null}

                            {user && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAccountOpen(false);
                                        router.post('/logout');
                                    }}
                                    className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-2xl border border-zinc-200 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-zinc-800 dark:text-red-400 dark:hover:bg-red-950/40"
                                >
                                    Sair da conta
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
