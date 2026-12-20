/**
 * Immutable semantic colors of a theme, one CSS color per role.
 *
 * Each foreground role names the surfaces that it is readable on. The theme has two polarities: the ordinary surfaces,
 * and the inverse surfaces, whose roles carry `Inverse` in their names.
 */
export interface ThemeTokens {
    /** Main page background. */
    readonly canvas: string;
    /** Default content surface, which alternates with the canvas. */
    readonly surface: string;
    /** Raised menus, tooltips and floating content. */
    readonly surfaceElevated: string;
    /** Contrasting editorial sections and panels; pair with {@link ThemeTokens.textInverse}. */
    readonly surfaceInverse: string;
    /** Background of hovered neutral controls; pair with {@link ThemeTokens.textPrimary}. */
    readonly surfaceHover: string;
    /** High-emphasis text on the canvas, ordinary, raised, recessed, hovered, pressed and selected surfaces. */
    readonly textPrimary: string;
    /** Supporting text on the canvas, ordinary, raised and recessed surfaces. */
    readonly textSecondary: string;
    /**
     * High-emphasis text on {@link ThemeTokens.surfaceInverse},
     * {@link ThemeTokens.surfaceInverseElevated} and their hovered and pressed controls.
     */
    readonly textInverse: string;
    /** Brand identity text, such as eyebrows, on the canvas, ordinary, recessed and accent container surfaces. */
    readonly textBrand: string;
    /** Primary action fill and interactive foreground on ordinary surfaces. */
    readonly accent: string;
    /** Text on the accent fill, including its hovered and pressed fills. */
    readonly onAccent: string;
    /** Visible outline of enabled controls on ordinary surfaces. */
    readonly border: string;
    /** Quiet dividers and card outlines on the inverse surfaces. */
    readonly borderInverse: string;
    /** Keyboard focus outline on ordinary and accent container surfaces. */
    readonly focus: string;
    /** Warning icon, text or solid feedback fill. */
    readonly warning: string;
    /** Text on {@link ThemeTokens.warning}. */
    readonly onWarning: string;
    /** Error text, invalid control outline or solid feedback fill. */
    readonly error: string;
    /** Text on {@link ThemeTokens.error}. */
    readonly onError: string;
    /** Occlusion over photographs, and the color of cast shadows. */
    readonly scrim: string;
    /** Recessed sections without interaction meaning, such as the footer. */
    readonly surfaceMuted: string;
    /** Background of pressed neutral controls; pair with {@link ThemeTokens.textPrimary}. */
    readonly surfacePressed: string;
    /** Background of selected neutral items; pair with {@link ThemeTokens.textPrimary}. */
    readonly surfaceSelected: string;
    /** Background of unavailable controls; pair with {@link ThemeTokens.textDisabled}. */
    readonly surfaceDisabled: string;
    /** Branded decorative strokes and fills on the canvas and ordinary surfaces; never text or controls. */
    readonly brandDecoration: string;
    /** Foreground of unavailable controls; never supporting body copy. */
    readonly textDisabled: string;
    /**
     * Primary action fill, branded headings and branded control text on the inverse surfaces, including their hovered
     * and pressed controls.
     */
    readonly accentInverse: string;
    /** Branded sections and low-emphasis branded selection; pair with {@link ThemeTokens.onAccentContainer}. */
    readonly accentContainer: string;
    /** Text and icons on {@link ThemeTokens.accentContainer}. */
    readonly onAccentContainer: string;
    /** Fill of a hovered primary action. */
    readonly accentHover: string;
    /** Fill of a pressed primary action. */
    readonly accentPressed: string;
    /** Quiet dividers on ordinary surfaces, without control-boundary responsibility. */
    readonly borderSubtle: string;
    /** Outline of unavailable controls. */
    readonly borderDisabled: string;
    /** Success icon, text or solid feedback fill. */
    readonly success: string;
    /** Text on {@link ThemeTokens.success}. */
    readonly onSuccess: string;
    /** Low-emphasis successful-result background. */
    readonly successContainer: string;
    /** Content on {@link ThemeTokens.successContainer}. */
    readonly onSuccessContainer: string;
    /** Low-emphasis caution background. */
    readonly warningContainer: string;
    /** Content on {@link ThemeTokens.warningContainer}. */
    readonly onWarningContainer: string;
    /** Low-emphasis error background. */
    readonly errorContainer: string;
    /** Content on {@link ThemeTokens.errorContainer}. */
    readonly onErrorContainer: string;
    /** Informational icon, text or solid feedback fill. */
    readonly information: string;
    /** Text on {@link ThemeTokens.information}. */
    readonly onInformation: string;
    /** Low-emphasis informational background. */
    readonly informationContainer: string;
    /** Content on {@link ThemeTokens.informationContainer}. */
    readonly onInformationContainer: string;
    /** Raised surface of the inverse polarity, such as dialogs, forms and their cards. */
    readonly surfaceInverseElevated: string;
    /** Background of a hovered neutral control on an inverse surface. */
    readonly surfaceInverseHover: string;
    /** Background of a pressed neutral control on an inverse surface. */
    readonly surfaceInversePressed: string;
    /**
     * Supporting text on {@link ThemeTokens.surfaceInverse} and
     * {@link ThemeTokens.surfaceInverseElevated}.
     */
    readonly textInverseSecondary: string;
    /** Text on the {@link ThemeTokens.accentInverse} fill, including its hovered and pressed fills. */
    readonly onAccentInverse: string;
    /** Fill of a hovered primary action on an inverse surface. */
    readonly accentInverseHover: string;
    /** Fill of a pressed primary action on an inverse surface. */
    readonly accentInversePressed: string;
    /** Keyboard focus outline on the inverse surfaces. */
    readonly focusInverse: string;
    /** Branded decorative symbols and strokes on {@link ThemeTokens.surfaceInverse}; never text or controls. */
    readonly brandDecorationInverse: string;
    /** Neutral occlusion behind a modal dialog, and the surface of the full-screen photograph viewer. */
    readonly backdrop: string;
    /** Text, controls and focus outline on {@link ThemeTokens.backdrop}. */
    readonly onBackdrop: string;
}
