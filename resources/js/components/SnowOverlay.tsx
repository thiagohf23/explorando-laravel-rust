import { SnowflakeIcon } from 'lucide-react';

const FLAKES = [
    { left: '4%', delay: '0s', duration: '11s', sizeClass: 'size-3.5' },
    { left: '11%', delay: '2.5s', duration: '14s', sizeClass: 'size-3' },
    { left: '19%', delay: '1.1s', duration: '12s', sizeClass: 'size-4' },
    { left: '28%', delay: '4.2s', duration: '15s', sizeClass: 'size-3' },
    { left: '37%', delay: '0.6s', duration: '13s', sizeClass: 'size-3.5' },
    { left: '46%', delay: '3.4s', duration: '10.5s', sizeClass: 'size-3' },
    { left: '55%', delay: '1.8s', duration: '14.5s', sizeClass: 'size-4' },
    { left: '64%', delay: '5.1s', duration: '12.5s', sizeClass: 'size-3' },
    { left: '73%', delay: '2.2s', duration: '11.5s', sizeClass: 'size-3.5' },
    { left: '82%', delay: '3.9s', duration: '13.5s', sizeClass: 'size-3' },
    { left: '91%', delay: '1.3s', duration: '12s', sizeClass: 'size-3.5' },
    { left: '96%', delay: '4.7s', duration: '15s', sizeClass: 'size-3' },
];

export default function SnowOverlay({ enabled }: { enabled: boolean }) {
    if (!enabled) {
        return null;
    }

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none">
            {FLAKES.map((flake, index) => (
                <SnowflakeIcon
                    key={index}
                    style={{
                        left: flake.left,
                        animationDelay: flake.delay,
                        animationDuration: flake.duration,
                    }}
                    className={`loja-snowflake absolute -top-6 text-sky-400/50 dark:text-sky-200/40 ${flake.sizeClass}`}
                />
            ))}
        </div>
    );
}
