import { useEffect, useState } from 'react';

export default function ScrollToTop({ hasBottomBar = true }: { hasBottomBar?: boolean }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        function handleScroll() {
            setVisible(window.scrollY > 240);
        }

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <button
            type="button"
            aria-label="Voltar ao topo"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={`fixed right-4 z-30 inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-zinc-200 bg-white/95 text-zinc-800 shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-zinc-900 hover:text-white md:right-5 md:bottom-5 dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-100 dark:hover:bg-[#F53003] ${
                hasBottomBar ? 'bottom-[calc(6.25rem+env(safe-area-inset-bottom))]' : 'bottom-5'
            } ${visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
        >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
            </svg>
        </button>
    );
}
