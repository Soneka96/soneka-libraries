/** Durations and easing curves, which every theme shares. */
export class ThemeMotion {
    /** Duration of each kind of motion. */
    public static readonly duration: Readonly<{
        /** Color changes and fading placeholders. */
        quick: string;
        /** Raised controls and their tooltips. */
        standard: string;
        /** One pass of a loading highlight. */
        shimmer: string;
        /** Effectively instant duration for visitors who prefer reduced motion. */
        reduced: string;
    }> = { quick: '180ms', standard: '200ms', shimmer: '1.6s', reduced: '0.01ms' };

    /** Easing curve of each kind of motion. */
    public static readonly easing: Readonly<{
        /** Ordinary transitions. */
        standard: string;
        /** Motion that settles into place. */
        settle: string;
        /** Continuous motion. */
        continuous: string;
    }> = { standard: 'ease', settle: 'ease-out', continuous: 'linear' };
}
