/**
 * A shaped edge, such as a curve or a diagonal, that a preset gives a section instead of a straight one. The shape is a
 * mask: its filled area keeps the section and its empty area shows what lies beyond the edge.
 */
export interface ThemeEdge {
    /** CSS image of the mask, stretched across the full width of the section, usually local SVG artwork. */
    readonly shape: string;
    /** Height of the shaped band above the compact width. */
    readonly height: string;
    /** Height of the shaped band up to the compact width. */
    readonly compactHeight: string;
}
