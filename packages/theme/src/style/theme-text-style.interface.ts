/** One typography role: every property that text of that role takes. */
export interface ThemeTextStyle {
    /** Font family stack. */
    readonly family: string;
    /** Font size, which may be fluid between a narrow and a wide viewport. */
    readonly size: string;
    /** Font weight. */
    readonly weight: string;
    /** Line height. */
    readonly lineHeight: string;
    /** Letter spacing of a tracked role. Absent keeps the spacing of the typeface. */
    readonly letterSpacing?: string;
    /** Slant, such as `italic`. Absent sets upright text. */
    readonly fontStyle?: string;
    /** Capitalization, such as `uppercase`. Absent keeps the text as written. */
    readonly textTransform?: string;
}
