import type { ThemeStylePreset } from '#src/style/theme-style-preset.interface';
import type { ThemeSurfaceTone } from '#src/style/theme-surface-tone.interface';
import type { ThemeTextStyle } from '#src/style/theme-text-style.interface';

/** Builds a surface tone whose every value names its own property. */
export function buildSurfaceTone(): ThemeSurfaceTone {
    return {
        scheme: 'light',
        fill: 'fill',
        text: 'text',
        textSecondary: 'text-secondary',
        eyebrow: 'eyebrow',
        emphasis: 'emphasis',
        border: 'border',
        focus: 'focus',
        actionFill: 'action-fill',
        actionFillHover: 'action-fill-hover',
        actionFillPressed: 'action-fill-pressed',
        actionText: 'action-text',
        outlineText: 'outline-text',
        outlineBorder: 'outline-border',
        outlineHover: 'outline-hover',
        outlinePressed: 'outline-pressed',
        marker: 'marker',
        markerText: 'marker-text',
    };
}

/** Builds a text style with a family, size, weight and line height. */
function buildTextStyle(family: string): ThemeTextStyle {
    return { family, size: '1rem', weight: '400', lineHeight: '1.5' };
}

/** Builds a complete style preset with synthetic values and no font face. */
export function buildThemeStylePreset(): ThemeStylePreset {
    const { fill: _fill, ...brand } = buildSurfaceTone();

    return {
        fontFaces: [],
        space: { 1: '1px', 2: '2px', 3: '3px', 4: '4px', 5: '5px', 6: '6px', 7: '7px', 8: '8px' },
        radius: { control: '2px', surface: '6px' },
        containerWidth: { narrow: '40rem', standard: '60rem', wide: '80rem' },
        outline: { borderWidth: '1px', focusRingWidth: '3px', focusRingOffset: '2px' },
        elevation: { overlay: '0 1px 2px', raised: '0 4px 12px', lifted: '0 8px 20px' },
        textTheme: {
            displayLarge: {
                ...buildTextStyle('Synthetic Serif'),
                size: '9rem',
                weight: '900',
                lineHeight: '2',
                letterSpacing: '1px',
            },
            displayNumeral: buildTextStyle('Synthetic Serif'),
            headlineLarge: buildTextStyle('Synthetic Serif'),
            headlineSmall: buildTextStyle('Synthetic Serif'),
            pullQuote: buildTextStyle('Synthetic Serif'),
            titleMedium: buildTextStyle('Synthetic Sans'),
            bodyLarge: buildTextStyle('Synthetic Sans'),
            bodyMedium: buildTextStyle('Synthetic Sans'),
            bodySmall: buildTextStyle('Synthetic Sans'),
            labelLarge: buildTextStyle('Synthetic Sans'),
            labelMedium: buildTextStyle('Synthetic Sans'),
            labelSmall: buildTextStyle('Synthetic Sans'),
        },
        control: { minHeight: '44px', prominentHeight: '56px', padding: '8px 16px' },
        layout: { pageGutter: '20px', sectionPadding: '64px', gridGap: '24px', splitGap: '48px' },
        button: {
            radius: '0',
            prominentRadius: '3px',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            trailingContent: 'none',
            shadow: '0 0 7px',
        },
        surfaces: {
            page: buildSurfaceTone(),
            brand,
            inverse: buildSurfaceTone(),
            inverseElevated: buildSurfaceTone(),
            feature: buildSurfaceTone(),
            closing: buildSurfaceTone(),
        },
        marker: {
            iconSize: '9px',
            iconFrameSize: '10px',
            iconRingWidth: '3px',
            stepSize: '11px',
            stepRingWidth: '4px',
            radius: '2px',
        },
    };
}
