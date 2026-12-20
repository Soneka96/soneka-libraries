// @vitest-environment jsdom
import { renderHook, type RenderHookResult } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useDocumentScrollLock } from '#src/hooks/use-document-scroll-lock.hook';

/** Reads the scroll styles of the document root and body. */
function readOverflow(): [string, string] {
    return [document.documentElement.style.overflow, document.body.style.overflow];
}

/** Mounts the hook with one lock state. */
function mountScrollLock({ isLocked }: { isLocked: boolean }): RenderHookResult<void, { isLocked: boolean }> {
    return renderHook((props: { isLocked: boolean }) => useDocumentScrollLock({ isLocked: props.isLocked }), {
        initialProps: { isLocked },
    });
}

beforeEach(() => {
    document.documentElement.style.overflow = 'scroll';
    document.body.style.overflow = 'auto';
});

describe('Function useDocumentScrollLock() behaves correctly', () => {
    it('Function useDocumentScrollLock() preserves the scroll styles while unlocked', () => {
        mountScrollLock({ isLocked: false });

        expect(readOverflow()).toEqual(['scroll', 'auto']);
    });

    it('Function useDocumentScrollLock() hides document overflow while locked', () => {
        mountScrollLock({ isLocked: true });

        expect(readOverflow()).toEqual(['hidden', 'hidden']);
    });

    it('Function useDocumentScrollLock() restores the previous styles when unlocked', () => {
        const hook: RenderHookResult<void, { isLocked: boolean }> = mountScrollLock({ isLocked: true });

        hook.rerender({ isLocked: false });

        expect(readOverflow()).toEqual(['scroll', 'auto']);
    });

    it('Function useDocumentScrollLock() restores unset scroll styles when unlocked', () => {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        const hook: RenderHookResult<void, { isLocked: boolean }> = mountScrollLock({ isLocked: true });

        hook.rerender({ isLocked: false });

        expect(readOverflow()).toEqual(['', '']);
    });

    it('Function useDocumentScrollLock() restores the previous styles when unmounted while locked', () => {
        const hook: RenderHookResult<void, { isLocked: boolean }> = mountScrollLock({ isLocked: true });

        hook.unmount();

        expect(readOverflow()).toEqual(['scroll', 'auto']);
    });

    it.each([
        ['in reverse opening order', [1, 0]],
        ['in opening order', [0, 1]],
    ])('Function useDocumentScrollLock() stays locked until the last of two locks releases %s', (_, order) => {
        const hooks: RenderHookResult<void, { isLocked: boolean }>[] = [
            mountScrollLock({ isLocked: true }),
            mountScrollLock({ isLocked: true }),
        ];
        const readings: [string, string][] = [];

        for (const position of order) {
            hooks[position]?.rerender({ isLocked: false });
            readings.push(readOverflow());
        }

        expect(readings).toEqual([
            ['hidden', 'hidden'],
            ['scroll', 'auto'],
        ]);
    });

    it('Function useDocumentScrollLock() takes the styles of the moment when it locks again after a release', () => {
        const hook: RenderHookResult<void, { isLocked: boolean }> = mountScrollLock({ isLocked: true });
        hook.rerender({ isLocked: false });
        document.body.style.overflow = 'clip';

        hook.rerender({ isLocked: true });
        hook.rerender({ isLocked: false });

        expect(readOverflow()).toEqual(['scroll', 'clip']);
    });
});
