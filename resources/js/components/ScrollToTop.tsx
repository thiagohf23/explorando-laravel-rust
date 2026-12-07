import { ArrowUpIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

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
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="icon-lg"
                    aria-label="Voltar ao topo"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className={cn(
                        'fixed right-4 z-30 size-11 touch-manipulation rounded-full bg-background/95 shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-0.5 md:right-5 md:bottom-5',
                        hasBottomBar ? 'bottom-[calc(6.25rem+env(safe-area-inset-bottom))]' : 'bottom-5',
                        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
                    )}
                >
                    <ArrowUpIcon />
                </Button>
            </TooltipTrigger>
            <TooltipContent side="left">Voltar ao topo</TooltipContent>
        </Tooltip>
    );
}
