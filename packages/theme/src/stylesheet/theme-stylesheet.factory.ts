import {
    CSS_CAMEL_CASE_BOUNDARY_PATTERN,
    CSS_CUSTOM_PROPERTY_NAME_PATTERN,
    CSS_UNQUOTABLE_CHARACTER_PATTERN,
    WOFF2_FILE_NAME_PATTERN,
} from '#src/constants/constants';
import { ThemeBrightness } from '#src/constants/enums';
import type { ThemeDefinition } from '#src/contracts/theme-definition.interface';
import type { ThemeTokens } from '#src/contracts/theme-tokens.interface';
import type { ThemeDecorationEdges, ThemeDecorationPreset } from '#src/style/theme-decoration-preset';
import type { ThemeDecoration } from '#src/style/theme-decoration.interface';
import type { ThemeEdge } from '#src/style/theme-edge.interface';
import type { ThemeFontFace } from '#src/style/theme-font-face.interface';
import { ThemeMotion } from '#src/style/theme-motion';
import type { ThemeStylePreset } from '#src/style/theme-style-preset.interface';
import type { ThemeSurfaceTone } from '#src/style/theme-surface-tone.interface';
import type { ThemeTextStyle } from '#src/style/theme-text-style.interface';

/** Combines a theme definition, a style preset and decorations into the semantic CSS that stylesheets consume. */
export class ThemeStylesheetFactory {
    /** Mask layer that keeps the straight part of a section beside its shaped edge. The theme owns raw values. */
    private static readonly solidMask: string = 'linear-gradient(#000 0 0)';

    /**
     * Builds the root custom properties of a theme, the rules of its font faces, surfaces and decorations, and the
     * compact decorations of narrow viewports.
     *
     * @param params.compactMaxWidth - Largest viewport width, as a CSS length, at which a decoration or an edge takes
     * its compact values. Stylesheet media queries of the application repeat the same width.
     * @param params.fixedVariables - Custom properties that no theme or preset changes, such as the fixed colors of
     * third-party integrations, written to the root rule after the generated ones.
     * @throws If any value of the theme is blank, a fixed variable is not named like a custom property, a font file
     * is not a plain WOFF2 file name, an installed font name cannot be quoted, or compact rules have no width.
     */
    public static build<Slot extends string>({
        definition,
        preset,
        decoration,
        compactMaxWidth,
        fixedVariables = {},
    }: {
        definition: ThemeDefinition;
        preset: ThemeStylePreset;
        decoration: ThemeDecorationPreset<Slot>;
        compactMaxWidth: string;
        fixedVariables?: Readonly<Record<string, string>>;
    }): string {
        for (const name of Object.keys(fixedVariables)) {
            if (!CSS_CUSTOM_PROPERTY_NAME_PATTERN.test(name)) {
                throw new Error(`Theme fixed variable "${name}" is not a custom property name.`);
            }
        }
        const rootBlock: string = ThemeStylesheetFactory.renderRule({
            selector: ':root',
            declarations: {
                ...ThemeStylesheetFactory.buildBrightnessVariables(definition.brightness),
                ...ThemeStylesheetFactory.buildColorVariables(definition.colors),
                ...ThemeStylesheetFactory.buildStyleVariables(preset),
                ...ThemeStylesheetFactory.buildMotionVariables(),
                ...ThemeStylesheetFactory.buildShadowVariables({ colors: definition.colors, preset }),
                ...fixedVariables,
            },
        });
        const compactRules: string[] = [
            ...ThemeStylesheetFactory.buildCompactDecorationRules(decoration),
            ...ThemeStylesheetFactory.buildEdgeRules({ edges: decoration.edges, isCompact: true }),
        ];
        if (compactRules.length > 0 && compactMaxWidth.trim() === '') {
            throw new Error('Theme compact width is blank.');
        }
        const compactBlocks: string[] =
            compactRules.length === 0
                ? []
                : [`@media (max-width: ${compactMaxWidth}) {\n${compactRules.join('\n')}\n}`];

        return [
            rootBlock,
            ...ThemeStylesheetFactory.buildFontFaceRules(preset.fontFaces),
            ...ThemeStylesheetFactory.buildSurfaceRules(preset.surfaces),
            ...ThemeStylesheetFactory.buildDecorationRules(decoration),
            ...ThemeStylesheetFactory.buildEdgeRules({ edges: decoration.edges, isCompact: false }),
            ...compactBlocks,
        ].join('\n\n');
    }

    /**
     * Renders one rule for each self-hosted face, followed by the rules of its resized fallback faces. Text shows a
     * fallback typeface until the file arrives. A blank file or installed name leaves the source blank.
     */
    private static buildFontFaceRules(fontFaces: readonly ThemeFontFace[]): string[] {
        return fontFaces.flatMap(({ family, file, weight, style, fallbackFamily, fallbackFaces }) => [
            ThemeStylesheetFactory.renderRule({
                selector: '@font-face',
                declarations: {
                    'font-family': family,
                    src: ThemeStylesheetFactory.buildFontFileSource(file),
                    'font-weight': weight,
                    'font-style': style,
                    'font-display': 'swap',
                },
            }),
            ...fallbackFaces.map((fallback) =>
                ThemeStylesheetFactory.renderRule({
                    selector: '@font-face',
                    declarations: {
                        'font-family': fallbackFamily,
                        src: ThemeStylesheetFactory.buildInstalledFontSource(fallback.localName),
                        'font-weight': fallback.weight,
                        'font-style': style,
                        'size-adjust': fallback.sizeAdjust,
                        'ascent-override': fallback.ascentOverride,
                        'descent-override': fallback.descentOverride,
                        'line-gap-override': fallback.lineGapOverride,
                    },
                }),
            ),
        ]);
    }

    /** Maps every semantic color role to its custom property. */
    private static buildColorVariables(colors: ThemeTokens): Record<string, string> {
        return ThemeStylesheetFactory.toVariables({ prefix: 'color', values: { ...colors } });
    }

    /** Maps the typography and geometry of a preset to custom properties. */
    private static buildStyleVariables(preset: ThemeStylePreset): Record<string, string> {
        return {
            ...ThemeStylesheetFactory.toVariables({ prefix: 'space', values: preset.space }),
            ...ThemeStylesheetFactory.toVariables({ prefix: 'radius', values: preset.radius }),
            ...ThemeStylesheetFactory.toVariables({ prefix: 'container-width', values: preset.containerWidth }),
            '--border-width': preset.outline.borderWidth,
            '--focus-ring-width': preset.outline.focusRingWidth,
            '--focus-ring-offset': preset.outline.focusRingOffset,
            ...ThemeStylesheetFactory.buildTextVariables(preset.textTheme),
            ...ThemeStylesheetFactory.toVariables({ prefix: 'control', values: preset.control }),
            ...ThemeStylesheetFactory.toVariables({ prefix: 'layout', values: preset.layout }),
            ...ThemeStylesheetFactory.toVariables({ prefix: 'button', values: preset.button }),
            ...ThemeStylesheetFactory.toVariables({ prefix: 'marker', values: preset.marker }),
        };
    }

    /** Maps the shared motion configuration to custom properties. */
    private static buildMotionVariables(): Record<string, string> {
        return {
            ...ThemeStylesheetFactory.toVariables({ prefix: 'motion-duration', values: ThemeMotion.duration }),
            ...ThemeStylesheetFactory.toVariables({ prefix: 'motion-easing', values: ThemeMotion.easing }),
        };
    }

    /** Composes the shared shadows from the scrim color of a theme and the geometry of a preset. */
    private static buildShadowVariables({
        colors,
        preset,
    }: {
        colors: ThemeTokens;
        preset: ThemeStylePreset;
    }): Record<string, string> {
        /** Casts the scrim color at a percentage of its opacity. */
        const castShadow = (percentage: number): string =>
            `color-mix(in srgb, ${colors.scrim} ${percentage}%, transparent)`;

        return {
            '--shadow-overlay': `${preset.elevation.overlay} ${castShadow(18)}`,
            '--shadow-raised': `${preset.elevation.raised} ${castShadow(24)}`,
            '--shadow-lifted': `${preset.elevation.lifted} ${castShadow(32)}`,
        };
    }

    /** Names each value `--{prefix}-{kebab-case-key}`. */
    private static toVariables({
        prefix,
        values,
    }: {
        prefix: string;
        values: Readonly<Record<string, string>>;
    }): Record<string, string> {
        return Object.fromEntries(
            Object.entries(values).map(([key, value]) => [
                `--${prefix}-${ThemeStylesheetFactory.toCssName(key)}`,
                value,
            ]),
        );
    }

    /** Renders the declarations of one rule, rejecting a blank value. */
    private static renderRule({
        selector,
        declarations,
    }: {
        selector: string;
        declarations: Record<string, string>;
    }): string {
        const lines: string[] = Object.entries(declarations).map(([name, value]) => {
            if (value.trim() === '') {
                throw new Error(`Theme value "${name}" of "${selector}" is blank.`);
            }

            return `    ${name}: ${value};`;
        });

        return `${selector} {\n${lines.join('\n')}\n}`;
    }

    /** Names the brightness of the ordinary surfaces and the opposite brightness of the inverse surfaces. */
    private static buildBrightnessVariables(brightness: ThemeBrightness): Record<string, string> {
        return {
            '--theme-brightness': brightness,
            '--theme-inverse-brightness':
                brightness === ThemeBrightness.Dark ? ThemeBrightness.Light : ThemeBrightness.Dark,
        };
    }

    /**
     * Maps each typography role to a font shorthand, a tracked role also to its letter spacing, and a capitalized role
     * to its capitalization. A blank part leaves the shorthand blank.
     */
    private static buildTextVariables(textTheme: ThemeStylePreset['textTheme']): Record<string, string> {
        const roles: [string, ThemeTextStyle][] = Object.entries(textTheme);
        const fonts: Record<string, string> = Object.fromEntries(
            roles.map(([role, { family, size, weight, lineHeight, fontStyle }]) => {
                const isComplete: boolean = [family, size, weight, lineHeight].every((part) => part.trim() !== '');
                const slant: string = fontStyle === undefined ? '' : `${fontStyle} `;

                return [role, isComplete ? `${slant}${weight} ${size}/${lineHeight} ${family}` : ''];
            }),
        );
        const trackings: Record<string, string> = Object.fromEntries(
            roles.flatMap(([role, { letterSpacing }]) => (letterSpacing === undefined ? [] : [[role, letterSpacing]])),
        );
        const transforms: Record<string, string> = Object.fromEntries(
            roles.flatMap(([role, { textTransform }]) => (textTransform === undefined ? [] : [[role, textTransform]])),
        );

        return {
            ...ThemeStylesheetFactory.toVariables({ prefix: 'text', values: fonts }),
            ...ThemeStylesheetFactory.toVariables({ prefix: 'tracking', values: trackings }),
            ...ThemeStylesheetFactory.toVariables({ prefix: 'text-transform', values: transforms }),
        };
    }

    /** Renders one rule for each surface. The page surface applies to the whole document. */
    private static buildSurfaceRules(surfaces: ThemeStylePreset['surfaces']): string[] {
        const tones: [string, ThemeSurfaceTone][] = Object.entries(surfaces);

        return tones.map(([surface, tone]) =>
            ThemeStylesheetFactory.renderRule({
                selector: surface === 'page' ? ':root' : `.surface-${ThemeStylesheetFactory.toCssName(surface)}`,
                declarations: ThemeStylesheetFactory.buildToneDeclarations(tone),
            }),
        );
    }

    /** Maps a surface tone to the text, color scheme and control variables that components consume. */
    private static buildToneDeclarations(tone: ThemeSurfaceTone): Record<string, string> {
        const fill: Record<string, string> =
            tone.fill === undefined ? {} : { background: tone.fill, '--surface-fill': tone.fill };

        return {
            ...fill,
            color: tone.text,
            'color-scheme': tone.scheme,
            '--surface-text-secondary': tone.textSecondary,
            '--surface-eyebrow': tone.eyebrow,
            '--surface-emphasis': tone.emphasis,
            '--surface-border': tone.border,
            '--focus-color': tone.focus,
            '--action-fill': tone.actionFill,
            '--action-fill-hover': tone.actionFillHover,
            '--action-fill-pressed': tone.actionFillPressed,
            '--action-text': tone.actionText,
            '--outline-text': tone.outlineText,
            '--outline-border': tone.outlineBorder,
            '--outline-hover': tone.outlineHover,
            '--outline-pressed': tone.outlinePressed,
            '--surface-marker': tone.marker,
            '--surface-marker-text': tone.markerText,
        };
    }

    /**
     * Renders one overlay rule for each slot with a decoration, which never takes pointer input. A `null` slot renders
     * none.
     */
    private static buildDecorationRules(decoration: ThemeDecorationPreset<string>): string[] {
        return ThemeStylesheetFactory.resolveDecorations(decoration).map(([slot, content]) =>
            ThemeStylesheetFactory.renderRule({
                selector: `.decoration-${ThemeStylesheetFactory.toCssName(slot)}::after`,
                declarations: {
                    content: "''",
                    position: 'absolute',
                    inset: '0',
                    'z-index': `var(--decoration-${ThemeStylesheetFactory.toCssName(slot)}-layer, -1)`,
                    'border-radius': 'inherit',
                    'pointer-events': 'none',
                    ...ThemeStylesheetFactory.buildLayerDeclarations(content),
                },
            }),
        );
    }

    /**
     * Renders the mask of each shaped edge. A photographic opening is shaped at its foot, and the closing band and the
     * footer at their top. A transparent border of the edge height extends the background of the section over its
     * neighbor, and an equal negative margin keeps every other position unchanged. A `null` edge renders no rule.
     */
    private static buildEdgeRules({ edges, isCompact }: { edges: ThemeDecorationEdges; isCompact: boolean }): string[] {
        const solid: string = ThemeStylesheetFactory.solidMask;
        /** Chooses the height of an edge for the viewport width. */
        const heightOf = (edge: ThemeEdge): string => (isCompact ? edge.compactHeight : edge.height);
        const rules: string[] = [];

        if (edges.opening !== null) {
            const height: string = heightOf(edges.opening);
            rules.push(
                ThemeStylesheetFactory.renderRule({
                    selector: '.edge-opening',
                    declarations: {
                        'margin-block-end': `calc(-1 * ${height})`,
                        'border-block-end': `${height} solid transparent`,
                        mask: `${solid} top / 100% calc(100% - ${height} + 1px) no-repeat, ${edges.opening.shape} bottom / 100% ${height} no-repeat`,
                    },
                }),
            );
        }
        for (const slot of ['closing', 'footer'] as const) {
            const edge: ThemeEdge | null = edges[slot];
            if (edge === null) continue;

            const height: string = heightOf(edge);
            rules.push(
                ThemeStylesheetFactory.renderRule({
                    selector: `.edge-${slot}`,
                    declarations: {
                        'margin-block-start': `calc(-1 * ${height})`,
                        'border-block-start': `${height} solid transparent`,
                        mask: `${edge.shape} top / 100% ${height} no-repeat, ${solid} bottom / 100% calc(100% - ${height} + 1px) no-repeat`,
                    },
                }),
            );
        }

        return rules;
    }

    /** Spells a camel-case key as a kebab-case CSS name. */
    private static toCssName(key: string): string {
        return key.replace(CSS_CAMEL_CASE_BOUNDARY_PATTERN, '-').toLowerCase();
    }

    /** Replaces the layers of each slot that sets compact values. */
    private static buildCompactDecorationRules(decoration: ThemeDecorationPreset<string>): string[] {
        return ThemeStylesheetFactory.resolveDecorations(decoration).flatMap(([slot, content]) => {
            if (content.compact === undefined) return [];

            return [
                ThemeStylesheetFactory.renderRule({
                    selector: `.decoration-${ThemeStylesheetFactory.toCssName(slot)}::after`,
                    declarations: ThemeStylesheetFactory.buildLayerDeclarations(content.compact),
                }),
            ];
        });
    }

    /** Maps the layers and opacity of a decoration to the background of its overlay. */
    private static buildLayerDeclarations({
        layers,
        opacity,
    }: Pick<ThemeDecoration, 'layers' | 'opacity'>): Record<string, string> {
        const backgrounds: string[] = layers.map(
            ({ image, position, size, repeat }) => `${image} ${position} / ${size} ${repeat}`,
        );

        return { background: backgrounds.join(', '), opacity };
    }

    /**
     * Lists the decoration of every slot that draws, in the order that the preset declares them. A slot set to `null`
     * draws nothing, and no slot takes the decoration of another.
     */
    private static resolveDecorations(decoration: ThemeDecorationPreset<string>): [string, ThemeDecoration][] {
        const { edges: _edges, ...slots } = decoration;
        const resolved: [string, ThemeDecoration | null][] = Object.entries(slots);

        return resolved.filter((entry): entry is [string, ThemeDecoration] => entry[1] !== null);
    }

    /** Names the served file of a font face. A blank file stays blank, which the rule then rejects, and any other must be a plain WOFF2 file name. */
    private static buildFontFileSource(file: string): string {
        if (file.trim() === '') return '';
        if (!WOFF2_FILE_NAME_PATTERN.test(file)) {
            throw new Error(`Theme font file "${file}" is not a plain WOFF2 file name.`);
        }

        return `url('./fonts/${file}') format('woff2')`;
    }

    /** Names the installed face that a fallback face resizes. A blank name stays blank, which the rule then rejects, and any other must be quotable. */
    private static buildInstalledFontSource(localName: string): string {
        if (localName.trim() === '') return '';
        if (CSS_UNQUOTABLE_CHARACTER_PATTERN.test(localName)) {
            throw new Error(`Theme installed font name ${JSON.stringify(localName)} cannot be quoted.`);
        }

        return `local("${localName}")`;
    }
}
