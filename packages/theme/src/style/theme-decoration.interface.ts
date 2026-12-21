/** Optional artwork and highlights drawn over one decorative slot, above its background and below its content. */
export interface ThemeDecoration {
    /** Background layers, with the first one on top. */
    readonly layers: ReadonlyArray<
        Readonly<{
            /** CSS image: a gradient built from semantic color variables, or local artwork. */
            image: string;
            /** Position of the image within the slot. */
            position: string;
            /** Rendered size of the image. */
            size: string;
            /** Repetition of the image. */
            repeat: string;
        }>
    >;
    /** Opacity of the whole decoration. */
    readonly opacity: string;
    /**
     * Layers and opacity up to the compact decoration width, where artwork may otherwise reach behind text.
     * Absent keeps the values above.
     */
    readonly compact?: Readonly<Pick<ThemeDecoration, 'layers' | 'opacity'>>;
}
