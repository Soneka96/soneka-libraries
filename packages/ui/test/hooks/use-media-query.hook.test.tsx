// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';

import { useMediaQuery } from '#src/hooks/use-media-query.hook';
import { MediaQueryStub } from '#testing/media-query.stub';

/** A synthetic query, which only the stubbed screen evaluates. */
const query: string = '(max-width: 10rem)';

/** Shows what the hook reports, for the static rendering. */
function Probe(): string {
    return String(useMediaQuery({ query }));
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('Hook useMediaQuery() returns the correct value', () => {
    it('Hook useMediaQuery() returns true when the screen matches the query', () => {
        MediaQueryStub.install(query).setMatches(true);

        const { result } = renderHook(() => useMediaQuery({ query }));

        expect(result.current).toBe(true);
    });

    it('Hook useMediaQuery() returns the new match after the screen changes', () => {
        const media: MediaQueryStub = MediaQueryStub.install(query);
        const { result } = renderHook(() => useMediaQuery({ query }));

        act(() => media.setMatches(true));

        expect(result.current).toBe(true);
    });

    it('Hook useMediaQuery() returns no further match after it unmounts', () => {
        const media: MediaQueryStub = MediaQueryStub.install(query);
        const renderCallback: Mock<(isMatch: boolean) => void> = vi.fn();
        const { unmount } = renderHook(() => renderCallback(useMediaQuery({ query })));
        unmount();
        renderCallback.mockClear();

        act(() => media.setMatches(true));

        expect(renderCallback).not.toHaveBeenCalled();
    });

    it('Hook useMediaQuery() returns false in the static page, whatever the screen', () => {
        MediaQueryStub.install(query).setMatches(true);

        expect(renderToString(<Probe />)).toBe('false');
    });
});
