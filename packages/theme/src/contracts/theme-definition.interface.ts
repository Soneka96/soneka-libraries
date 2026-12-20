import type { ThemeBrightness } from '#src/constants/enums';

import type { ThemeTokens } from './theme-tokens.interface.ts';

/** Semantic colors and brightness of one theme, independent of its presentation style. */
export interface ThemeDefinition {
    /** Overall lightness that the colors are designed for. */
    readonly brightness: ThemeBrightness;
    /** Semantic color roles of the theme. */
    readonly colors: ThemeTokens;
}
