
import { useState, useEffect, useRef, useCallback } from 'react';

/** Smoothly animates a number from its current value to the target. */
export function useAnimatedValue(target: number, duration: number = 400): number {
    const [current, setCurrent] = useState(target);
    const startRef = useRef(target);
    const startTimeRef = useRef(0);
    const rafRef = useRef<number>(0);

    useEffect(() => {
        startRef.current = current;
        startTimeRef.current = performance.now();

        const animate = (now: number) => {
            const elapsed = now - startTimeRef.current;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = startRef.current + (target - startRef.current) * eased;
            setCurrent(value);
            if (progress < 1) {
                rafRef.current = requestAnimationFrame(animate);
            }
        };

        rafRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(rafRef.current);
    }, [target, duration]);

    return current;
}

/** Tracks the last N values of a metric for sparkline display. */
export function useMetricsHistory(value: number, maxLength: number = 25): number[] {
    const historyRef = useRef<number[]>([]);
    const [history, setHistory] = useState<number[]>([]);

    useEffect(() => {
        historyRef.current = [...historyRef.current.slice(-(maxLength - 1)), value];
        setHistory([...historyRef.current]);
    }, [value, maxLength]);

    return history;
}
