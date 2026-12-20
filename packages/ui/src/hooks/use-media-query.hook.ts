import { useCallback, useSyncExternalStore } from 'react';

/** Follows whether the screen matches a media query; the static page and its hydration take no match. */
export function useMediaQuery({ query }: { query: string }): boolean {
    const subscribe: (onChange: () => void) => () => void = useCallback(
        (onChange: () => void): (() => void) => {
            const list: MediaQueryList = window.matchMedia(query);
            list.addEventListener('change', onChange);

            return () => list.removeEventListener('change', onChange);
        },
        [query],
    );

    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(query).matches,
        () => false,
    );
}
