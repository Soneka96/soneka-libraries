import { useEffect } from 'react';

/** Number of mounted locks, so that overlapping surfaces share one lock and release it in any order. */
let heldLocks: number = 0;
/** Overflow styles that the first lock found, which the last release restores. */
let unlockedOverflow: { root: string; body: string } = { root: '', body: '' };

/**
 * Locks background scrolling while a modal surface is open. The document stays locked until every surface that holds a
 * lock has released it, and then takes back the styles that it had before the first one.
 */
export function useDocumentScrollLock({ isLocked }: { isLocked: boolean }): void {
    useEffect(() => {
        if (!isLocked) return;

        const rootStyle: CSSStyleDeclaration = document.documentElement.style;
        const bodyStyle: CSSStyleDeclaration = document.body.style;
        if (heldLocks === 0) unlockedOverflow = { root: rootStyle.overflow, body: bodyStyle.overflow };
        heldLocks += 1;
        rootStyle.overflow = 'hidden';
        bodyStyle.overflow = 'hidden';

        return () => {
            heldLocks -= 1;
            if (heldLocks > 0) return;
            rootStyle.overflow = unlockedOverflow.root;
            bodyStyle.overflow = unlockedOverflow.body;
        };
    }, [isLocked]);
}
