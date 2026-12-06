function findVisibleCartTarget(): HTMLElement | null {
    const candidates = document.querySelectorAll<HTMLElement>('[data-cart-target]');
    for (const el of candidates) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
            return el;
        }
    }
    return null;
}

function pulseCartTarget(target: HTMLElement) {
    target.classList.remove('loja-cart-bounce');
    // Force reflow so rapid consecutive clicks replay the spring bounce cleanly.
    void target.offsetWidth;
    target.classList.add('loja-cart-bounce');
    window.setTimeout(() => target.classList.remove('loja-cart-bounce'), 460);

    try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(12);
        }
    } catch {}
}

export function triggerFlyToCart(sourceEl: HTMLElement | null, emoji = '🛍️') {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !sourceEl) {
        return;
    }

    const target = findVisibleCartTarget();
    if (!target) {
        return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof sourceEl.animate !== 'function') {
        pulseCartTarget(target);
        return;
    }

    const startRect = sourceEl.getBoundingClientRect();
    const endRect = target.getBoundingClientRect();

    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const endX = endRect.left + endRect.width / 2;
    const endY = endRect.top + endRect.height / 2;

    const deltaX = endX - startX;
    const deltaY = endY - startY;
    // Lift the mid-point slightly above both endpoints for a smooth parabolic arc.
    const arcY = Math.min(0, deltaY) - 56;

    const chip = document.createElement('div');
    chip.setAttribute('aria-hidden', 'true');
    chip.className =
        'pointer-events-none fixed top-0 left-0 z-[70] flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#F53003] text-sm font-bold text-white shadow-xl dark:border-zinc-900';
    chip.style.transform = `translate3d(${startX - 20}px, ${startY - 20}px, 0)`;
    chip.textContent = emoji;
    document.body.appendChild(chip);

    const animation = chip.animate(
        [
            {
                transform: `translate3d(${startX - 20}px, ${startY - 20}px, 0) scale(0.75)`,
                opacity: 0.95,
            },
            {
                transform: `translate3d(${startX + deltaX * 0.42 - 20}px, ${startY + arcY - 20}px, 0) scale(1.12)`,
                opacity: 1,
                offset: 0.42,
            },
            {
                transform: `translate3d(${endX - 20}px, ${endY - 20}px, 0) scale(0.32)`,
                opacity: 0.25,
            },
        ],
        {
            duration: 580,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
        },
    );

    void animation.finished
        .then(() => {
            pulseCartTarget(target);
        })
        .catch(() => undefined)
        .finally(() => {
            chip.remove();
        });
}
