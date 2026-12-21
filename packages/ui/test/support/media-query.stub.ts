import { vi } from 'vitest';

/** The parts of a media query list that the hooks use. */
type MediaQueryListStub = Pick<MediaQueryList, 'matches'> & {
    /** Subscribes a listener to the changes of the match. */
    addEventListener: (type: string, listener: () => void) => void;
    /** Unsubscribes a listener from the changes of the match. */
    removeEventListener: (type: string, listener: () => void) => void;
};

/** A screen that matches or leaves one media query, which jsdom does not evaluate, and reports each change. */
export class MediaQueryStub {
    /** Listeners that the hooks subscribed, which every change of the match calls. */
    private readonly listeners: Set<() => void> = new Set();
    /** The only query that the stubbed screen can match. */
    private readonly query: string;
    /** Whether the screen matches the stubbed query. */
    private isMatching: boolean = false;

    /** Creates the stub of one query, which starts without a match. */
    private constructor(query: string) {
        this.query = query;
    }

    /** Replaces `matchMedia` until `vi.unstubAllGlobals()`, with a screen that does not match the query. */
    public static install(query: string): MediaQueryStub {
        const stub: MediaQueryStub = new MediaQueryStub(query);
        vi.stubGlobal('matchMedia', (requested: string): MediaQueryListStub => stub.listFor(requested));

        return stub;
    }

    /** Changes whether the screen matches, and tells every listener. */
    public setMatches(isMatching: boolean): void {
        this.isMatching = isMatching;
        this.listeners.forEach((listener) => listener());
    }

    /** Returns the list of one query, which matches only as the stubbed query does. */
    private listFor(requested: string): MediaQueryListStub {
        const isMatch: () => boolean = (): boolean => requested === this.query && this.isMatching;

        return {
            get matches(): boolean {
                return isMatch();
            },
            addEventListener: (_type: string, listener: () => void): void => {
                this.listeners.add(listener);
            },
            removeEventListener: (_type: string, listener: () => void): void => {
                this.listeners.delete(listener);
            },
        };
    }
}
