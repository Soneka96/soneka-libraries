/** A font file that the application serves itself, whose family the text styles of a preset may name. */
export interface ThemeFontFace {
    /** Quoted family name, as text styles write it. */
    readonly family: string;
    /** Name of the WOFF2 file in the `fonts/` folder of the theme. */
    readonly file: string;
    /** Weight, or range of weights, that the file holds. */
    readonly weight: string;
    /** Font style that the file holds. */
    readonly style: string;
    /** Whether text of a first screen uses the face, so that a preset listing it preloads the file. */
    readonly isCritical: boolean;
    /** Quoted family name of the resized local faces, which a font stack lists right after the family. */
    readonly fallbackFamily: string;
    /**
     * Installed faces that are resized to take the space of this face, so that text keeps its lines while the file
     * loads. An empty list adds none, and a device without a listed face continues down the font stack.
     */
    readonly fallbackFaces: ReadonlyArray<
        Readonly<{
            /** Full name of the installed face. */
            localName: string;
            /** Weight, or range of weights, that the face stands in for. */
            weight: string;
            /** Glyph scale that gives the installed face the text width of this face. */
            sizeAdjust: string;
            /** Height above the baseline, as a share of the resized font size. */
            ascentOverride: string;
            /** Depth below the baseline, as a share of the resized font size. */
            descentOverride: string;
            /** Extra space between lines, as a share of the resized font size. */
            lineGapOverride: string;
        }>
    >;
}
