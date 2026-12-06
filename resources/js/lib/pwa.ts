import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let serviceWorkerRegistered = false;

export function registerPwaServiceWorker() {
    if (serviceWorkerRegistered || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
        return;
    }
    serviceWorkerRegistered = true;

    window.addEventListener(
        'load',
        () => {
            void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
        },
        { once: true },
    );
}

export function usePwaInstall() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [isStandalone, setIsStandalone] = useState(false);
    const [isIos, setIsIos] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        const standalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
        setIsStandalone(standalone);

        const ua = window.navigator.userAgent.toLowerCase();
        setIsIos(/iphone|ipad|ipod/.test(ua));

        function handleBeforeInstallPrompt(event: Event) {
            event.preventDefault();
            setDeferredPrompt(event as BeforeInstallPromptEvent);
        }

        function handleAppInstalled() {
            setDeferredPrompt(null);
            setIsStandalone(true);
        }

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    async function promptInstall(): Promise<boolean> {
        if (!deferredPrompt) {
            return false;
        }
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        setDeferredPrompt(null);
        return choice.outcome === 'accepted';
    }

    return {
        canInstall: Boolean(deferredPrompt) && !isStandalone,
        isStandalone,
        isIos,
        promptInstall,
    };
}
