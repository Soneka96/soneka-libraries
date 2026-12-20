import { describe, expect, expectTypeOf, it } from 'vitest';

import { ThemeBrightness } from '#src/constants/enums';
import type { ThemeDefinition } from '#src/contracts/theme-definition.interface';
import type { ThemeTokens } from '#src/contracts/theme-tokens.interface';
import type { ThemeDecorationPreset } from '#src/style/theme-decoration-preset';
import type { ThemeStylePreset } from '#src/style/theme-style-preset.interface';
import type { ThemeSurfaceTone } from '#src/style/theme-surface-tone.interface';
import type { ThemeTextStyle } from '#src/style/theme-text-style.interface';
import { ThemeStylesheetFactory } from '#src/stylesheet/theme-stylesheet.factory';
import { buildSurfaceTone, buildThemeStylePreset } from '#testing/build-theme-style-preset';
import { buildThemeTokens } from '#testing/build-theme-tokens';

/** Decorative slots that the synthetic application names. */
type TestSlot =
    | 'notice'
    | 'feature'
    | 'closing'
    | 'legal'
    | 'landing'
    | 'about'
    | 'story'
    | 'gallery'
    | 'sidePanel'
    | 'header'
    | 'footer';

/** A decoration that deliberately draws on no slot and keeps every boundary straight. */
const noDecoration: ThemeDecorationPreset<TestSlot> = {
    notice: null,
    feature: null,
    closing: null,
    legal: null,
    landing: null,
    about: null,
    story: null,
    gallery: null,
    sidePanel: null,
    header: null,
    footer: null,
    edges: { opening: null, closing: null, footer: null },
};

/** Width at which the synthetic application takes compact decorations. */
const COMPACT_MAX_WIDTH: string = '48rem';

/** A synthetic definition, style preset and no decoration. */
function setup(): {
    definition: ThemeDefinition;
    preset: ThemeStylePreset;
    decoration: ThemeDecorationPreset<TestSlot>;
    compactMaxWidth: string;
} {
    return {
        definition: { brightness: ThemeBrightness.Light, colors: buildThemeTokens() },
        preset: buildThemeStylePreset(),
        decoration: noDecoration,
        compactMaxWidth: COMPACT_MAX_WIDTH,
    };
}

/** Reads the custom properties of the first root rule. */
function readRootVariables(css: string): Map<string, string> {
    const rootRule: string = css.slice(0, css.indexOf('}'));

    return new Map(
        Array.from(rootRule.matchAll(/(--[\w-]+): ([^;]+);/g), (match): [string, string] => [
            String(match[1]),
            String(match[2]),
        ]),
    );
}

describe('Method build() behaves correctly', () => {
    it('Method build() returns one color variable with its own value for every semantic role', () => {
        const { definition, preset, decoration, compactMaxWidth } = setup();

        const variables: Map<string, string> = readRootVariables(
            ThemeStylesheetFactory.build({ definition, preset, decoration, compactMaxWidth }),
        );

        const colorValues: string[] = [...variables]
            .filter(([name]) => name.startsWith('--color-'))
            .map(([, value]) => value);
        expect(colorValues).toEqual(Object.values(definition.colors));
        expect(new Set(colorValues).size).toBe(55);
    });

    it('Method build() returns the typography and geometry of the preset', () => {
        const { definition, preset, decoration, compactMaxWidth } = setup();

        const variables: Map<string, string> = readRootVariables(
            ThemeStylesheetFactory.build({ definition, preset, decoration, compactMaxWidth }),
        );

        expect(variables.get('--text-display-large')).toBe('900 9rem/2 Synthetic Serif');
        expect(variables.get('--tracking-display-large')).toBe('1px');
        expect(variables.get('--space-4')).toBe(preset.space[4]);
        expect(variables.get('--radius-surface')).toBe(preset.radius.surface);
        expect(variables.get('--container-width-wide')).toBe(preset.containerWidth.wide);
        expect(variables.get('--focus-ring-width')).toBe(preset.outline.focusRingWidth);
        expect(variables.get('--control-prominent-height')).toBe(preset.control.prominentHeight);
        expect(variables.get('--layout-split-gap')).toBe(preset.layout.splitGap);
    });

    it('Method build() returns the shared motion configuration', () => {
        const variables: Map<string, string> = readRootVariables(ThemeStylesheetFactory.build(setup()));

        expect(variables.get('--motion-duration-quick')).toBe('180ms');
        expect(variables.get('--motion-duration-reduced')).toBe('0.01ms');
        expect(variables.get('--motion-easing-settle')).toBe('ease-out');
    });

    it('Method build() returns shadows composed from the scrim color and the preset geometry', () => {
        const { definition, preset, decoration, compactMaxWidth } = setup();

        const variables: Map<string, string> = readRootVariables(
            ThemeStylesheetFactory.build({ definition, preset, decoration, compactMaxWidth }),
        );

        const { scrim } = definition.colors;
        expect(variables.get('--shadow-overlay')).toBe(`0 1px 2px color-mix(in srgb, ${scrim} 18%, transparent)`);
        expect(variables.get('--shadow-raised')).toBe(`0 4px 12px color-mix(in srgb, ${scrim} 24%, transparent)`);
        expect(variables.get('--shadow-lifted')).toBe(`0 8px 20px color-mix(in srgb, ${scrim} 32%, transparent)`);
    });

    it.each(['', '  '])('Method build() throws when a theme value is "%s"', (blank) => {
        const { definition, preset, decoration, compactMaxWidth } = setup();

        /** Builds a theme with a blank canvas color. */
        const build = (): string =>
            ThemeStylesheetFactory.build({
                definition: { ...definition, colors: { ...definition.colors, canvas: blank } },
                preset,
                decoration,
                compactMaxWidth,
            });

        expect(build).toThrow('Theme value "--color-canvas" of ":root" is blank.');
    });

    it.each([
        ['--color-canvas', 'canvas'],
        ['--color-on-accent-container', 'onAccentContainer'],
        ['--color-surface-inverse-elevated', 'surfaceInverseElevated'],
        ['--color-text-inverse-secondary', 'textInverseSecondary'],
        ['--color-focus-inverse', 'focusInverse'],
    ] as const)('Method build() returns %s from the %s role', (name, role) => {
        const { definition, preset, decoration, compactMaxWidth } = setup();

        const variables: Map<string, string> = readRootVariables(
            ThemeStylesheetFactory.build({ definition, preset, decoration, compactMaxWidth }),
        );

        expect(variables.get(name)).toBe(definition.colors[role]);
    });

    it.each([
        [ThemeBrightness.Light, ThemeBrightness.Dark],
        [ThemeBrightness.Dark, ThemeBrightness.Light],
    ])('Method build() returns the %s brightness with %s inverse surfaces', (brightness, inverseBrightness) => {
        const { definition, preset, decoration, compactMaxWidth } = setup();

        const variables: Map<string, string> = readRootVariables(
            ThemeStylesheetFactory.build({
                definition: { ...definition, brightness },
                preset,
                decoration,
                compactMaxWidth,
            }),
        );

        expect(variables.get('--theme-brightness')).toBe(brightness);
        expect(variables.get('--theme-inverse-brightness')).toBe(inverseBrightness);
    });

    it('Method build() returns no tracking variable for a role without letter spacing', () => {
        const variables: Map<string, string> = readRootVariables(ThemeStylesheetFactory.build(setup()));

        expect(variables.has('--tracking-body-medium')).toBe(false);
    });

    it.each(['family', 'size', 'weight', 'lineHeight'] as const)(
        'Method build() throws when the %s of a text style is blank',
        (part) => {
            const { definition, preset, decoration, compactMaxWidth } = setup();
            const bodyMedium: ThemeTextStyle = { ...preset.textTheme.bodyMedium, [part]: ' ' };

            /** Builds a theme with an incomplete body text style. */
            const build = (): string =>
                ThemeStylesheetFactory.build({
                    definition,
                    compactMaxWidth,
                    preset: { ...preset, textTheme: { ...preset.textTheme, bodyMedium } },
                    decoration,
                });

            expect(build).toThrow('Theme value "--text-body-medium" of ":root" is blank.');
        },
    );

    it('Method build() returns one font shorthand for every text role', () => {
        const { definition, preset, decoration, compactMaxWidth } = setup();

        const variables: Map<string, string> = readRootVariables(
            ThemeStylesheetFactory.build({ definition, preset, decoration, compactMaxWidth }),
        );

        const fontNames: string[] = [...variables.keys()].filter((name) => name.startsWith('--text-'));
        expect(fontNames).toHaveLength(Object.keys(preset.textTheme).length);
        expect(variables.get('--text-label-small')).toContain(preset.textTheme.labelSmall.family);
    });

    it('Method build() returns the fixed variables after the generated variables of the root rule', () => {
        const fixedVariables: Record<string, string> = { '--integration-brand-fill': '#25D366' };

        const css: string = ThemeStylesheetFactory.build({ ...setup(), fixedVariables });

        const names: string[] = [...readRootVariables(css).keys()];
        expect(readRootVariables(css).get('--integration-brand-fill')).toBe('#25D366');
        expect(names.at(-1)).toBe('--integration-brand-fill');
    });

    it('Method build() throws when a fixed variable is blank', () => {
        /** Builds a theme with a blank fixed variable. */
        const build = (): string =>
            ThemeStylesheetFactory.build({ ...setup(), fixedVariables: { '--integration-brand-fill': ' ' } });

        expect(build).toThrow('Theme value "--integration-brand-fill" of ":root" is blank.');
    });

    it('Method build() returns the compact media rule for the width that the application names', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = {
            ...noDecoration,
            closing: {
                layers: [{ image: 'url(wide.svg)', position: 'top', size: '3rem', repeat: 'no-repeat' }],
                opacity: '1',
                compact: {
                    layers: [{ image: 'url(narrow.svg)', position: 'bottom', size: '1rem', repeat: 'no-repeat' }],
                    opacity: '0.2',
                },
            },
        };

        const css: string = ThemeStylesheetFactory.build({ ...setup(), decoration, compactMaxWidth: '30rem' });

        expect(css).toContain('@media (max-width: 30rem) {');
        expect(css).not.toContain('@media (max-width: 48rem)');
    });

    it('Method build() returns the button appearance of the preset', () => {
        const variables: Map<string, string> = readRootVariables(ThemeStylesheetFactory.build(setup()));

        expect(variables.get('--button-radius')).toBe('0');
        expect(variables.get('--button-prominent-radius')).toBe('3px');
        expect(variables.get('--button-text-transform')).toBe('uppercase');
        expect(variables.get('--button-letter-spacing')).toBe('2px');
        expect(variables.get('--button-trailing-content')).toBe('none');
    });

    it('Method build() returns the page surface on the document root and a class for every other surface', () => {
        const css: string = ThemeStylesheetFactory.build(setup());

        const selectors: string[] = Array.from(
            css.matchAll(/^([:.][^{\n]+) \{\n {4}(?:background|color):/gm),
            (match) => String(match[1]),
        );
        expect(selectors).toEqual([
            ':root',
            '.surface-brand',
            '.surface-inverse',
            '.surface-inverse-elevated',
            '.surface-feature',
            '.surface-closing',
        ]);
    });

    it('Method build() returns every color and control variable of a surface tone', () => {
        const css: string = ThemeStylesheetFactory.build(setup());

        expect(css).toContain(
            [
                '.surface-feature {',
                '    background: fill;',
                '    --surface-fill: fill;',
                '    color: text;',
                '    color-scheme: light;',
                '    --surface-text-secondary: text-secondary;',
                '    --surface-eyebrow: eyebrow;',
                '    --surface-emphasis: emphasis;',
                '    --surface-border: border;',
                '    --focus-color: focus;',
                '    --action-fill: action-fill;',
                '    --action-fill-hover: action-fill-hover;',
                '    --action-fill-pressed: action-fill-pressed;',
                '    --action-text: action-text;',
                '    --outline-text: outline-text;',
                '    --outline-border: outline-border;',
                '    --outline-hover: outline-hover;',
                '    --outline-pressed: outline-pressed;',
                '    --surface-marker: marker;',
                '    --surface-marker-text: marker-text;',
                '}',
            ].join('\n'),
        );
    });

    it('Method build() returns no background for a surface tone without a fill', () => {
        const css: string = ThemeStylesheetFactory.build(setup());

        const brandRule: string = String(css.match(/\.surface-brand \{[^}]+\}/)?.[0]);
        expect(brandRule).toContain('color: ');
        expect(brandRule).not.toContain('background:');
        expect(brandRule).not.toContain('--surface-fill:');
    });

    it('Method build() throws when a surface value is blank', () => {
        const { definition, preset, decoration, compactMaxWidth } = setup();
        const feature: ThemeSurfaceTone = { ...buildSurfaceTone(), focus: ' ' };

        /** Builds a theme whose feature surface has no focus color. */
        const build = (): string =>
            ThemeStylesheetFactory.build({
                definition,
                compactMaxWidth,
                preset: { ...preset, surfaces: { ...preset.surfaces, feature } },
                decoration,
            });

        expect(build).toThrow('Theme value "--focus-color" of ".surface-feature" is blank.');
    });

    it('Method build() returns no decoration rule when every slot is null', () => {
        const css: string = ThemeStylesheetFactory.build(setup());

        expect(css).not.toContain('.decoration-');
    });

    it('Method build() returns an inert overlay with the layers of a decorated slot in order', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = {
            ...noDecoration,
            feature: {
                layers: [
                    { image: 'url(first.svg)', position: 'top left', size: '2rem', repeat: 'no-repeat' },
                    { image: 'linear-gradient(red, blue)', position: 'center', size: 'cover', repeat: 'repeat' },
                ],
                opacity: '0.5',
            },
        };

        const css: string = ThemeStylesheetFactory.build({ ...setup(), decoration });

        expect(css).toContain(
            [
                '.decoration-feature::after {',
                "    content: '';",
                '    position: absolute;',
                '    inset: 0;',
                '    z-index: var(--decoration-feature-layer, -1);',
                '    border-radius: inherit;',
                '    pointer-events: none;',
                '    background: url(first.svg) top left / 2rem no-repeat, linear-gradient(red, blue) center / cover repeat;',
                '    opacity: 0.5;',
                '}',
            ].join('\n'),
        );
        expect(css.match(/\.decoration-/g)).toHaveLength(1);
    });

    it('Method build() returns the overlay and compact layers of a multi-word slot under its kebab-case name', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = {
            ...noDecoration,
            sidePanel: {
                layers: [{ image: 'url(wide.svg)', position: 'top', size: '3rem', repeat: 'no-repeat' }],
                opacity: '1',
                compact: {
                    layers: [{ image: 'url(narrow.svg)', position: 'bottom', size: '1rem', repeat: 'no-repeat' }],
                    opacity: '0.4',
                },
            },
        };

        const css: string = ThemeStylesheetFactory.build({ ...setup(), decoration });

        expect(css).toContain('.decoration-side-panel::after {');
        expect(css).toContain('    z-index: var(--decoration-side-panel-layer, -1);');
        expect(css.match(/\.decoration-[a-z-]+/g)).toEqual(['.decoration-side-panel', '.decoration-side-panel']);
    });

    it('Method build() throws when a decorated slot has no layer', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = { ...noDecoration, closing: { layers: [], opacity: '1' } };

        /** Builds a theme whose closing decoration draws nothing. */
        const build = (): string => ThemeStylesheetFactory.build({ ...setup(), decoration });

        expect(build).toThrow('Theme value "background" of ".decoration-closing::after" is blank.');
    });

    it('Method build() returns one font face rule for each face of the preset, in order', () => {
        const { definition, preset, decoration, compactMaxWidth } = setup();
        const fontFaces: ThemeStylePreset['fontFaces'] = [
            {
                family: '"First"',
                file: 'first.woff2',
                weight: '300 800',
                style: 'normal',
                isCritical: true,
                fallbackFamily: '"First Fallback"',
                fallbackFaces: [],
            },
            {
                family: '"Second"',
                file: 'second.woff2',
                weight: '400',
                style: 'italic',
                isCritical: false,
                fallbackFamily: '"Second Fallback"',
                fallbackFaces: [],
            },
        ];

        const css: string = ThemeStylesheetFactory.build({
            definition,
            compactMaxWidth,
            preset: { ...preset, fontFaces },
            decoration,
        });

        expect(css).toContain(
            [
                '@font-face {',
                '    font-family: "First";',
                "    src: url('./fonts/first.woff2') format('woff2');",
                '    font-weight: 300 800;',
                '    font-style: normal;',
                '    font-display: swap;',
                '}',
                '',
                '@font-face {',
                '    font-family: "Second";',
            ].join('\n'),
        );
        expect(css.match(/@font-face/g)).toHaveLength(2);
    });

    it('Method build() returns a resized local rule for each fallback face, after the face that it stands in for', () => {
        const { definition, preset, decoration, compactMaxWidth } = setup();
        const fontFaces: ThemeStylePreset['fontFaces'] = [
            {
                family: '"Served"',
                file: 'served.woff2',
                weight: '400 700',
                style: 'italic',
                isCritical: true,
                fallbackFamily: '"Served Fallback"',
                fallbackFaces: [
                    {
                        localName: 'Installed Bold',
                        weight: '500 700',
                        sizeAdjust: '91%',
                        ascentOverride: '109%',
                        descentOverride: '29%',
                        lineGapOverride: '1%',
                    },
                ],
            },
        ];

        const css: string = ThemeStylesheetFactory.build({
            definition,
            compactMaxWidth,
            preset: { ...preset, fontFaces },
            decoration,
        });

        expect(css).toContain(
            [
                "    src: url('./fonts/served.woff2') format('woff2');",
                '    font-weight: 400 700;',
                '    font-style: italic;',
                '    font-display: swap;',
                '}',
                '',
                '@font-face {',
                '    font-family: "Served Fallback";',
                '    src: local("Installed Bold");',
                '    font-weight: 500 700;',
                '    font-style: italic;',
                '    size-adjust: 91%;',
                '    ascent-override: 109%;',
                '    descent-override: 29%;',
                '    line-gap-override: 1%;',
                '}',
            ].join('\n'),
        );
    });

    it.each(['file', 'localName'] as const)('Method build() throws when the %s of a font face is blank', (part) => {
        const { definition, preset, decoration, compactMaxWidth } = setup();
        const fontFaces: ThemeStylePreset['fontFaces'] = [
            {
                family: '"Served"',
                file: part === 'file' ? ' ' : 'served.woff2',
                weight: '400',
                style: 'normal',
                isCritical: true,
                fallbackFamily: '"Served Fallback"',
                fallbackFaces: [
                    {
                        localName: part === 'localName' ? ' ' : 'Installed',
                        weight: '400',
                        sizeAdjust: '100%',
                        ascentOverride: '100%',
                        descentOverride: '25%',
                        lineGapOverride: '0%',
                    },
                ],
            },
        ];

        /** Builds a theme with an incomplete font face. */
        const build = (): string =>
            ThemeStylesheetFactory.build({ definition, preset: { ...preset, fontFaces }, decoration, compactMaxWidth });

        expect(build).toThrow('Theme value "src" of "@font-face" is blank.');
    });

    it('Method build() returns no font face rule for a preset without faces', () => {
        const { definition, preset, decoration, compactMaxWidth } = setup();

        const css: string = ThemeStylesheetFactory.build({
            definition,
            compactMaxWidth,
            preset: { ...preset, fontFaces: [] },
            decoration,
        });

        expect(css).not.toContain('@font-face');
    });

    it('Method build() returns the marker geometry of the preset', () => {
        const variables: Map<string, string> = readRootVariables(ThemeStylesheetFactory.build(setup()));

        expect(variables.get('--marker-icon-size')).toBe('9px');
        expect(variables.get('--marker-icon-frame-size')).toBe('10px');
        expect(variables.get('--marker-icon-ring-width')).toBe('3px');
        expect(variables.get('--marker-step-size')).toBe('11px');
        expect(variables.get('--marker-step-ring-width')).toBe('4px');
        expect(variables.get('--marker-radius')).toBe('2px');
    });

    it('Method build() returns the compact layers and opacity of a slot below the compact width', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = {
            ...noDecoration,
            closing: {
                layers: [{ image: 'url(wide.svg)', position: 'top', size: '3rem', repeat: 'no-repeat' }],
                opacity: '1',
                compact: {
                    layers: [{ image: 'url(narrow.svg)', position: 'bottom', size: '1rem', repeat: 'no-repeat' }],
                    opacity: '0.2',
                },
            },
        };

        const css: string = ThemeStylesheetFactory.build({ ...setup(), decoration });

        expect(css.slice(css.indexOf('@media (max-width: 48rem)'))).toContain(
            [
                '.decoration-closing::after {',
                '    background: url(narrow.svg) bottom / 1rem no-repeat;',
                '    opacity: 0.2;',
                '}',
            ].join('\n'),
        );
        expect(css.match(/\.decoration-[a-z]+/g)).toEqual(['.decoration-closing', '.decoration-closing']);
    });

    it('Method build() returns no compact media rule when no slot sets compact values', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = {
            ...noDecoration,
            closing: {
                layers: [{ image: 'url(wide.svg)', position: 'top', size: '3rem', repeat: 'no-repeat' }],
                opacity: '1',
            },
        };

        const css: string = ThemeStylesheetFactory.build({ ...setup(), decoration });

        expect(css).not.toContain('@media');
    });

    it('Method build() returns a decoration for no photographic opening other than the one that sets it', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = {
            ...noDecoration,
            about: {
                layers: [{ image: 'url(about.svg)', position: 'top', size: '3rem', repeat: 'no-repeat' }],
                opacity: '1',
            },
        };

        const css: string = ThemeStylesheetFactory.build({ ...setup(), decoration });

        const images: [string, string][] = Array.from(
            css.matchAll(/\.decoration-([a-z]+)::after \{[^}]*?background: url\(([a-z]+)\.svg\)/g),
            (match): [string, string] => [String(match[1]), String(match[2])],
        );
        expect(Object.fromEntries(images)).toEqual({ about: 'about' });
    });

    it('Method build() returns an opening edge that reaches over the section below without moving it', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = {
            ...noDecoration,
            edges: {
                opening: { shape: 'url(edge.svg)', height: '4rem', compactHeight: '2rem' },
                closing: null,
                footer: null,
            },
        };

        const css: string = ThemeStylesheetFactory.build({ ...setup(), decoration });

        expect(css).toContain(
            [
                '.edge-opening {',
                '    margin-block-end: calc(-1 * 4rem);',
                '    border-block-end: 4rem solid transparent;',
                '    mask: linear-gradient(#000 0 0) top / 100% calc(100% - 4rem + 1px) no-repeat, url(edge.svg) bottom / 100% 4rem no-repeat;',
                '}',
            ].join('\n'),
        );
        expect(css.slice(css.indexOf('@media (max-width: 48rem)'))).toContain('url(edge.svg) bottom / 100% 2rem');
        expect(css).not.toContain('.edge-closing');
        expect(css).not.toContain('.edge-footer');
    });

    it.each(['closing', 'footer'] as const)(
        'Method build() returns a %s edge that reaches over the section above without moving it',
        (slot) => {
            const decoration: ThemeDecorationPreset<TestSlot> = {
                ...noDecoration,
                edges: {
                    ...noDecoration.edges,
                    [slot]: { shape: 'url(edge.svg)', height: '3rem', compactHeight: '1.5rem' },
                },
            };

            const css: string = ThemeStylesheetFactory.build({ ...setup(), decoration });

            expect(css).toContain(
                [
                    `.edge-${slot} {`,
                    '    margin-block-start: calc(-1 * 3rem);',
                    '    border-block-start: 3rem solid transparent;',
                    '    mask: url(edge.svg) top / 100% 3rem no-repeat, linear-gradient(#000 0 0) bottom / 100% calc(100% - 3rem + 1px) no-repeat;',
                    '}',
                ].join('\n'),
            );
            expect(css.slice(css.indexOf('@media (max-width: 48rem)'))).toContain(
                'border-block-start: 1.5rem solid transparent;',
            );
            expect(css.match(/\.edge-[a-z]+/g)).toEqual([`.edge-${slot}`, `.edge-${slot}`]);
        },
    );

    it('Method build() returns no edge rule and no decoration slot named edges when every edge is null', () => {
        const css: string = ThemeStylesheetFactory.build(setup());

        expect(css).not.toContain('.edge-');
        expect(css).not.toContain('.decoration-edges');
    });

    it('Method build() returns the slant and capitalization of a text style that sets them', () => {
        const { definition, preset, decoration, compactMaxWidth } = setup();
        const displayLarge: ThemeTextStyle = {
            ...preset.textTheme.displayLarge,
            fontStyle: 'italic',
            textTransform: 'uppercase',
        };

        const variables: Map<string, string> = readRootVariables(
            ThemeStylesheetFactory.build({
                definition,
                compactMaxWidth,
                preset: { ...preset, textTheme: { ...preset.textTheme, displayLarge } },
                decoration,
            }),
        );

        expect(variables.get('--text-display-large')).toBe('italic 900 9rem/2 Synthetic Serif');
        expect(variables.get('--text-transform-display-large')).toBe('uppercase');
        expect(variables.has('--text-transform-headline-large')).toBe(false);
    });

    it.each(['color', 'integration-brand-fill', '-integration', '--', '--a: red; --b'])(
        'Method build() throws when the fixed variable "%s" is not a custom property name',
        (name) => {
            /** Builds a theme with a fixed variable that would override an ordinary property. */
            const build = (): string => ThemeStylesheetFactory.build({ ...setup(), fixedVariables: { [name]: 'red' } });

            expect(build).toThrow(`Theme fixed variable "${name}" is not a custom property name.`);
        },
    );

    it('Method build() throws when the compact width is blank and a slot sets compact values', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = {
            ...noDecoration,
            closing: {
                layers: [{ image: 'url(wide.svg)', position: 'top', size: '3rem', repeat: 'no-repeat' }],
                opacity: '1',
                compact: {
                    layers: [{ image: 'url(narrow.svg)', position: 'bottom', size: '1rem', repeat: 'no-repeat' }],
                    opacity: '0.2',
                },
            },
        };

        /** Builds a theme whose compact rules have no width to apply at. */
        const build = (): string => ThemeStylesheetFactory.build({ ...setup(), decoration, compactMaxWidth: ' ' });

        expect(build).toThrow('Theme compact width is blank.');
    });

    it('Method build() returns no compact media rule and no error when the compact width is blank but unused', () => {
        const css: string = ThemeStylesheetFactory.build({ ...setup(), compactMaxWidth: '' });

        expect(css).not.toContain('@media');
    });

    it.each(['../served.woff2', "served'.woff2", 'fonts/served.woff2', 'served.woff', 'served.woff2)'])(
        'Method build() throws when the font file "%s" is not a plain WOFF2 file name',
        (file) => {
            const { definition, preset, decoration, compactMaxWidth } = setup();
            const fontFaces: ThemeStylePreset['fontFaces'] = [
                {
                    family: '"Served"',
                    file,
                    weight: '400',
                    style: 'normal',
                    isCritical: true,
                    fallbackFamily: '"Served Fallback"',
                    fallbackFaces: [],
                },
            ];

            /** Builds a theme whose font file could leave the fonts folder or the url. */
            const build = (): string =>
                ThemeStylesheetFactory.build({
                    definition,
                    preset: { ...preset, fontFaces },
                    decoration,
                    compactMaxWidth,
                });

            expect(build).toThrow(`Theme font file "${file}" is not a plain WOFF2 file name.`);
        },
    );

    it.each(['Installed"; src: url(x)', 'Installed\\', 'Installed\nFace', 'Installed\rFace', 'Installed\fFace'])(
        'Method build() throws when the installed font name %j cannot be quoted',
        (localName) => {
            const { definition, preset, decoration, compactMaxWidth } = setup();
            const fontFaces: ThemeStylePreset['fontFaces'] = [
                {
                    family: '"Served"',
                    file: 'served.woff2',
                    weight: '400',
                    style: 'normal',
                    isCritical: true,
                    fallbackFamily: '"Served Fallback"',
                    fallbackFaces: [
                        {
                            localName,
                            weight: '400',
                            sizeAdjust: '100%',
                            ascentOverride: '100%',
                            descentOverride: '25%',
                            lineGapOverride: '0%',
                        },
                    ],
                },
            ];

            /** Builds a theme whose installed font name would end its quotes early. */
            const build = (): string =>
                ThemeStylesheetFactory.build({
                    definition,
                    preset: { ...preset, fontFaces },
                    decoration,
                    compactMaxWidth,
                });

            expect(build).toThrow(`Theme installed font name ${JSON.stringify(localName)} cannot be quoted.`);
        },
    );

    it('Method build() throws when the compact width is blank and an edge sets compact height', () => {
        const decoration: ThemeDecorationPreset<TestSlot> = {
            ...noDecoration,
            edges: {
                opening: { shape: 'url(edge.svg)', height: '3rem', compactHeight: '1rem' },
                closing: null,
                footer: null,
            },
        };

        /** Builds a theme whose compact edges have no width to apply at. */
        const build = (): string => ThemeStylesheetFactory.build({ ...setup(), decoration, compactMaxWidth: '' });

        expect(build).toThrow('Theme compact width is blank.');
    });

    it('Method build() requires every semantic role, a brightness and a decision for every named slot', () => {
        expectTypeOf<Required<ThemeTokens>>().toEqualTypeOf<ThemeTokens>();
        expectTypeOf<ThemeDefinition['brightness']>().toEqualTypeOf<ThemeBrightness>();
        // @ts-expect-error A named slot without a decision leaves the compiler to report it.
        const missingSlot: ThemeDecorationPreset<'header' | 'footer'> = { header: null, edges: noDecoration.edges };
        // @ts-expect-error A brightness is one of the two ThemeBrightness values.
        const unsupportedBrightness: ThemeDefinition = { brightness: 'dim', colors: buildThemeTokens() };

        expect([missingSlot, unsupportedBrightness]).toHaveLength(2);
    });

    it('Method build() infers its slots from the decoration so that a stray slot name is rejected', () => {
        const { definition, preset, compactMaxWidth } = setup();
        const decoration: ThemeDecorationPreset<'header'> = { header: null, edges: noDecoration.edges };

        ThemeStylesheetFactory.build({ definition, preset, decoration, compactMaxWidth });
        // @ts-expect-error The slot is fixed by the first decoration, so a different set of slots is rejected.
        ThemeStylesheetFactory.build<'footer'>({ definition, preset, decoration, compactMaxWidth });
    });
});
