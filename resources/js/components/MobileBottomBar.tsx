import { Link, router } from '@inertiajs/react';
import {
    BookOpenIcon,
    ChevronRightIcon,
    DownloadIcon,
    LogInIcon,
    LogOutIcon,
    MapPinIcon,
    MoonIcon,
    PackageIcon,
    ShieldCheckIcon,
    ShoppingBagIcon,
    ShoppingCartIcon,
    StoreIcon,
    SunIcon,
    UserIcon,
    UserPlusIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { usePwaInstall } from '@/lib/pwa';
import { cn } from '@/lib/utils';
import type { User } from '@/types/store';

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
    const { canInstall, isStandalone, isIos, promptInstall } = usePwaInstall();

    useEffect(() => {
        setAccountOpen(false);
    }, [currentUrl]);

    const pathname = currentUrl.split('?')[0] || '/';
    const isHome = pathname === '/' || pathname.startsWith('/products');
    const isCart = pathname === '/cart';
    const isCheckout = pathname === '/checkout';
    const isOrders = pathname.startsWith('/orders');
    const isAccountRoute = pathname.startsWith('/addresses') || pathname.startsWith('/admin');

    const initials = user?.name
        ? user.name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() ?? '')
              .join('')
        : '';

    const centerGradient =
        themePreset === 'natal'
            ? 'from-brand via-rose-600 to-emerald-600'
            : themePreset === 'black_friday'
              ? 'from-amber-500 to-orange-600'
              : 'from-brand to-orange-600';

    return (
        <>
            <nav
                aria-label="Navegação mobile"
                className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 px-3 md:hidden"
            >
                <div className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 items-end rounded-[28px] border border-border/90 bg-background/92 px-1.5 py-1.5 shadow-xl backdrop-blur-xl">
                    <Link
                        href="/"
                        className={cn(
                            'flex min-h-12 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-semibold transition active:scale-95',
                            isHome ? 'text-brand' : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        <span
                            className={cn(
                                'flex h-7 w-10 items-center justify-center rounded-full transition',
                                isHome && 'bg-brand/10',
                            )}
                        >
                            <StoreIcon className="size-5" />
                        </span>
                        <span>Vitrine</span>
                    </Link>

                    <Link
                        href="/orders"
                        className={cn(
                            'flex min-h-12 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-semibold transition active:scale-95',
                            isOrders ? 'text-brand' : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        <span
                            className={cn(
                                'flex h-7 w-10 items-center justify-center rounded-full transition',
                                isOrders && 'bg-brand/10',
                            )}
                        >
                            <PackageIcon className="size-5" />
                        </span>
                        <span>Pedidos</span>
                    </Link>

                    <Link
                        href="/checkout"
                        aria-label="Ir para o Checkout"
                        className="relative flex min-h-12 touch-manipulation flex-col items-center justify-end gap-1 pb-1 text-[10px] font-bold transition active:scale-95"
                    >
                        <span
                            className={cn(
                                'relative -mt-7 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ring-4 ring-background transition',
                                centerGradient,
                                isCheckout && 'scale-105 ring-success',
                            )}
                        >
                            <ShoppingBagIcon className="size-6" />
                            {cartCount > 0 && (
                                <span
                                    aria-hidden="true"
                                    className="bg-success absolute -top-1 -right-1 size-3.5 rounded-full border-2 border-background"
                                />
                            )}
                        </span>
                        <span className={cn(isCheckout ? 'text-brand' : 'text-foreground')}>Checkout</span>
                    </Link>

                    <Link
                        href="/cart"
                        data-cart-target="mobile"
                        className={cn(
                            'relative flex min-h-12 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-semibold transition active:scale-95',
                            isCart ? 'text-brand' : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        <span
                            className={cn(
                                'relative flex h-7 w-10 items-center justify-center rounded-full transition',
                                isCart && 'bg-brand/10',
                            )}
                        >
                            <ShoppingCartIcon className="size-5" />
                            {cartCount > 0 && (
                                <Badge className="bg-brand text-brand-foreground absolute -top-1 -right-1 h-4.5 min-w-4.5 px-1 text-[10px]">
                                    {cartCount > 99 ? '99+' : cartCount}
                                </Badge>
                            )}
                        </span>
                        <span>Carrinho</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setAccountOpen(true)}
                        aria-expanded={accountOpen}
                        aria-label="Abrir menu da conta"
                        className={cn(
                            'flex min-h-12 cursor-pointer touch-manipulation flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[10px] font-semibold transition active:scale-95',
                            accountOpen || isAccountRoute
                                ? 'text-brand'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        <Avatar size="sm" className="size-7">
                            <AvatarFallback
                                className={cn(
                                    'text-[11px] font-bold',
                                    user?.is_admin
                                        ? 'bg-brand/15 text-brand'
                                        : user
                                          ? 'bg-primary text-primary-foreground'
                                          : 'bg-muted text-muted-foreground',
                                )}
                            >
                                {user ? initials || 'U' : <UserIcon className="size-4" />}
                            </AvatarFallback>
                            {user && <AvatarBadge className="bg-success" />}
                        </Avatar>
                        <span>Conta</span>
                    </button>
                </div>
            </nav>

            <Sheet open={accountOpen} onOpenChange={setAccountOpen}>
                <SheetContent
                    side="bottom"
                    className="mx-auto max-w-md rounded-t-3xl pb-[max(1.25rem,env(safe-area-inset-bottom))]"
                >
                    <SheetHeader>
                        <div className="mb-1 flex justify-center">
                            <span className="h-1.5 w-11 rounded-full bg-muted" />
                        </div>
                        {user ? (
                            <div className="flex items-center gap-3">
                                <Avatar size="lg">
                                    <AvatarFallback className="bg-brand text-brand-foreground font-bold">
                                        {initials || 'LR'}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <SheetTitle className="truncate">{user.name}</SheetTitle>
                                        {user.is_admin && (
                                            <Badge className="bg-brand text-brand-foreground">Admin</Badge>
                                        )}
                                    </div>
                                    <SheetDescription className="truncate">{user.email}</SheetDescription>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <SheetTitle>Sua Conta LojaRust</SheetTitle>
                                <SheetDescription>
                                    Entre para salvar endereços, acompanhar pedidos ou acessar o Admin.
                                </SheetDescription>
                            </div>
                        )}
                    </SheetHeader>

                    <div className="flex flex-col gap-3 px-4">
                        {user ? (
                            <div className="flex flex-col gap-2">
                                <Button variant="outline" size="lg" className="h-12 justify-between" asChild>
                                    <Link href="/orders" onClick={() => setAccountOpen(false)}>
                                        <span className="inline-flex items-center gap-2">
                                            <PackageIcon />
                                            Meus Pedidos
                                        </span>
                                        <ChevronRightIcon className="text-muted-foreground" />
                                    </Link>
                                </Button>

                                <Button variant="outline" size="lg" className="h-12 justify-between" asChild>
                                    <Link href="/addresses" onClick={() => setAccountOpen(false)}>
                                        <span className="inline-flex items-center gap-2">
                                            <MapPinIcon />
                                            Endereços de Entrega
                                        </span>
                                        <ChevronRightIcon className="text-muted-foreground" />
                                    </Link>
                                </Button>

                                {user.is_admin && (
                                    <Button
                                        variant="secondary"
                                        size="lg"
                                        className="border-brand/30 bg-brand/10 text-brand hover:bg-brand/15 h-12 justify-between border"
                                        asChild
                                    >
                                        <Link href="/admin" onClick={() => setAccountOpen(false)}>
                                            <span className="inline-flex items-center gap-2 font-semibold">
                                                <ShieldCheckIcon />
                                                Painel Admin
                                            </span>
                                            <ChevronRightIcon />
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2.5">
                                <Button size="lg" className="h-12" asChild>
                                    <Link href="/login" onClick={() => setAccountOpen(false)}>
                                        <LogInIcon data-icon="inline-start" />
                                        Entrar
                                    </Link>
                                </Button>
                                <Button variant="outline" size="lg" className="h-12" asChild>
                                    <Link href="/register" onClick={() => setAccountOpen(false)}>
                                        <UserPlusIcon data-icon="inline-start" />
                                        Criar conta
                                    </Link>
                                </Button>
                            </div>
                        )}

                        <Separator />

                        <Button variant="outline" size="lg" className="h-12 justify-between" asChild>
                            <Link href="/ciclo-de-vida" onClick={() => setAccountOpen(false)}>
                                <span className="inline-flex items-center gap-2">
                                    <BookOpenIcon />
                                    Ciclo de Vida (Rust + Laravel)
                                </span>
                                <ChevronRightIcon className="text-muted-foreground" />
                            </Link>
                        </Button>

                        <Field orientation="horizontal" className="justify-between rounded-xl border px-3.5 py-3">
                            <FieldLabel htmlFor="mobile-theme-switch" className="font-medium">
                                {isDark ? <MoonIcon className="size-4" /> : <SunIcon className="size-4" />}
                                <span>{isDark ? 'Modo escuro ativado' : 'Modo claro ativado'}</span>
                            </FieldLabel>
                            <Switch id="mobile-theme-switch" checked={isDark} onCheckedChange={onToggleTheme} />
                        </Field>

                        {canInstall ? (
                            <Button
                                type="button"
                                size="lg"
                                onClick={() => void promptInstall()}
                                className="bg-success text-success-foreground hover:bg-success/90 h-12 w-full"
                            >
                                <DownloadIcon data-icon="inline-start" />
                                Instalar App LojaRust (PWA)
                            </Button>
                        ) : isStandalone ? (
                            <Badge variant="secondary" className="h-9 w-full justify-center">
                                Rodando no modo App (PWA Standalone)
                            </Badge>
                        ) : isIos ? (
                            <p className="rounded-xl bg-muted px-3.5 py-2.5 text-xs text-muted-foreground">
                                No iPhone/iPad: toque em <strong>Compartilhar</strong> e depois{' '}
                                <strong>Adicionar à Tela de Início</strong>.
                            </p>
                        ) : null}

                        {user && (
                            <Button
                                type="button"
                                variant="destructive"
                                size="lg"
                                className="h-12 w-full"
                                onClick={() => {
                                    setAccountOpen(false);
                                    router.post('/logout');
                                }}
                            >
                                <LogOutIcon data-icon="inline-start" />
                                Sair da conta
                            </Button>
                        )}
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
}
