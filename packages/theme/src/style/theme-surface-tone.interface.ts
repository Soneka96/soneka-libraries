/**
 * Colors that one surface gives its content and controls. Each value is a CSS expression built from semantic color
 * variables, so a tone follows whichever theme definition is published.
 */
export interface ThemeSurfaceTone {
    /** Color scheme of native controls on the surface. */
    readonly scheme: string;
    /** Background that the surface paints. Absent leaves the background to the component. */
    readonly fill?: string;
    /** Running text and headings. */
    readonly text: string;
    /** Supporting text. */
    readonly textSecondary: string;
    /** Eyebrows above headings. */
    readonly eyebrow: string;
    /** Accented part of a headline. */
    readonly emphasis: string;
    /** Edge of a panel that sits on the surface. */
    readonly border: string;
    /** Keyboard focus outline. */
    readonly focus: string;
    /** Fill of a primary action. */
    readonly actionFill: string;
    /** Fill of a hovered primary action. */
    readonly actionFillHover: string;
    /** Fill of a pressed primary action. */
    readonly actionFillPressed: string;
    /** Text on a primary action. */
    readonly actionText: string;
    /** Text and icon of a secondary or icon action. */
    readonly outlineText: string;
    /** Border of a secondary action. */
    readonly outlineBorder: string;
    /** Fill of a hovered secondary or icon action. */
    readonly outlineHover: string;
    /** Fill of a pressed secondary or icon action. */
    readonly outlinePressed: string;
    /** Decorative symbols and the rings of numbered steps. */
    readonly marker: string;
    /** Number inside a step ring. */
    readonly markerText: string;
}
