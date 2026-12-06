const FLAKES = [
    { left: '4%', delay: '0s', duration: '11s', size: 'text-sm' },
    { left: '11%', delay: '2.5s', duration: '14s', size: 'text-xs' },
    { left: '19%', delay: '1.1s', duration: '12s', size: 'text-base' },
    { left: '28%', delay: '4.2s', duration: '15s', size: 'text-xs' },
    { left: '37%', delay: '0.6s', duration: '13s', size: 'text-sm' },
    { left: '46%', delay: '3.4s', duration: '10.5s', size: 'text-xs' },
    { left: '55%', delay: '1.8s', duration: '14.5s', size: 'text-base' },
    { left: '64%', delay: '5.1s', duration: '12.5s', size: 'text-xs' },
    { left: '73%', delay: '2.2s', duration: '11.5s', size: 'text-sm' },
    { left: '82%', delay: '3.9s', duration: '13.5s', size: 'text-xs' },
    { left: '91%', delay: '1.3s', duration: '12s', size: 'text-sm' },
    { left: '96%', delay: '4.7s', duration: '15s', size: 'text-xs' },
];

export default function SnowOverlay({ enabled }: { enabled: boolean }) {
    if (!enabled) {
        return null;
    }

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none">
            {FLAKES.map((flake, index) => (
                <span
                    key={index}
                    style={{
                        left: flake.left,
                        animationDelay: flake.delay,
                        animationDuration: flake.duration,
                    }}
                    className={`loja-snowflake absolute -top-6 text-sky-400/55 dark:text-sky-200/45 ${flake.size}`}
                >
                    ❄
                </span>
            ))}
        </div>
    );
}
