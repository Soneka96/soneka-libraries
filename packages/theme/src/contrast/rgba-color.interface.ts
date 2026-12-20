/** A CSS color represented as RGB channels plus opacity. */
export interface RgbaColor {
    /** Red channel from 0 to 255. */
    red: number;
    /** Green channel from 0 to 255. */
    green: number;
    /** Blue channel from 0 to 255. */
    blue: number;
    /** Opacity from 0 to 1. */
    alpha: number;
}
