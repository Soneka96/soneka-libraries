import type { RgbaColor } from './rgba-color.interface.ts';

/** Opaque white, the default surface under translucent colors. */
const WHITE: RgbaColor = { red: 255, green: 255, blue: 255, alpha: 1 };
/** An sRGB `color-mix()` of two colors, which captures the first color, its percentage and the second color. */
const COLOR_MIX_PATTERN: RegExp = /^color-mix\(in srgb,\s*(.+?)\s+([\d.]+)%,\s*(.+)\)$/i;

/** Measures WCAG contrast of the CSS color forms that semantic theme tokens use. */
export class ColorContrast {
    /** Parses the supported hex, rgba, transparent and sRGB mix forms used by the design tokens. */
    public static parseCssColor(value: string): RgbaColor {
        const normalizedValue: string = value.trim();
        if (normalizedValue.toLowerCase() === 'transparent') return { red: 0, green: 0, blue: 0, alpha: 0 };

        const mix: RegExpMatchArray | null = normalizedValue.match(COLOR_MIX_PATTERN);
        if (mix) {
            return ColorContrast.mixColors({
                first: ColorContrast.parseCssColor(String(mix[1])),
                weight: Number(mix[2]) / 100,
                second: ColorContrast.parseCssColor(String(mix[3])),
            });
        }

        const hex: string = normalizedValue.replace(/^#/, '');

        if (/^[\da-f]{3,4}$/i.test(hex)) {
            const channels: number[] = [...hex].map((channel) => Number.parseInt(`${channel}${channel}`, 16));
            return {
                red: channels[0] ?? 0,
                green: channels[1] ?? 0,
                blue: channels[2] ?? 0,
                alpha: hex.length === 4 ? (channels[3] ?? 255) / 255 : 1,
            };
        }

        if (/^[\da-f]{6,8}$/i.test(hex)) {
            return {
                red: Number.parseInt(hex.slice(0, 2), 16),
                green: Number.parseInt(hex.slice(2, 4), 16),
                blue: Number.parseInt(hex.slice(4, 6), 16),
                alpha: hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) / 255 : 1,
            };
        }

        const rgba: RegExpMatchArray | null = normalizedValue.match(
            /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)$/i,
        );
        if (rgba) {
            const color: RgbaColor = {
                red: Number(rgba[1]),
                green: Number(rgba[2]),
                blue: Number(rgba[3]),
                alpha: rgba[4] === undefined ? 1 : Number(rgba[4]),
            };

            if (
                ![color.red, color.green, color.blue].every(
                    (channel) => Number.isFinite(channel) && channel >= 0 && channel <= 255,
                ) ||
                !Number.isFinite(color.alpha) ||
                color.alpha < 0 ||
                color.alpha > 1
            ) {
                throw new Error(`Unsupported CSS color value "${value}".`);
            }

            return color;
        }

        throw new Error(`Unsupported CSS color value "${value}".`);
    }

    /** Calculates WCAG contrast after compositing transparent colors over an underlay. */
    public static getContrastRatio({
        foreground,
        background,
        underlay = WHITE,
    }: {
        foreground: RgbaColor;
        background: RgbaColor;
        underlay?: RgbaColor;
    }): number {
        const resolvedBackground: RgbaColor = ColorContrast.compositeColor({
            foreground: background,
            background: underlay,
        });
        const resolvedForeground: RgbaColor = ColorContrast.compositeColor({
            foreground,
            background: resolvedBackground,
        });
        const lighter: number = Math.max(
            ColorContrast.getRelativeLuminance(resolvedForeground),
            ColorContrast.getRelativeLuminance(resolvedBackground),
        );
        const darker: number = Math.min(
            ColorContrast.getRelativeLuminance(resolvedForeground),
            ColorContrast.getRelativeLuminance(resolvedBackground),
        );
        return (lighter + 0.05) / (darker + 0.05);
    }

    /** Mixes two colors in sRGB with premultiplied alpha, as `color-mix()` does. */
    private static mixColors({
        first,
        second,
        weight,
    }: {
        first: RgbaColor;
        second: RgbaColor;
        weight: number;
    }): RgbaColor {
        const alpha: number = first.alpha * weight + second.alpha * (1 - weight);
        if (alpha === 0) return { red: 0, green: 0, blue: 0, alpha: 0 };
        /** Mixes one channel in proportion to each color's alpha and weight. */
        const mixChannel = (from: number, to: number): number =>
            (from * first.alpha * weight + to * second.alpha * (1 - weight)) / alpha;

        return {
            red: mixChannel(first.red, second.red),
            green: mixChannel(first.green, second.green),
            blue: mixChannel(first.blue, second.blue),
            alpha,
        };
    }

    /** Blends a foreground color over a background color. */
    private static compositeColor({
        foreground,
        background,
    }: {
        foreground: RgbaColor;
        background: RgbaColor;
    }): RgbaColor {
        const alpha: number = foreground.alpha + background.alpha * (1 - foreground.alpha);
        if (alpha === 0) return { red: 0, green: 0, blue: 0, alpha: 0 };

        return {
            red:
                (foreground.red * foreground.alpha + background.red * background.alpha * (1 - foreground.alpha)) /
                alpha,
            green:
                (foreground.green * foreground.alpha + background.green * background.alpha * (1 - foreground.alpha)) /
                alpha,
            blue:
                (foreground.blue * foreground.alpha + background.blue * background.alpha * (1 - foreground.alpha)) /
                alpha,
            alpha,
        };
    }

    /** Computes the WCAG relative luminance of an opaque color. */
    private static getRelativeLuminance(color: RgbaColor): number {
        const channels: number[] = [color.red, color.green, color.blue].map((channel) => {
            const normalized: number = channel / 255;
            return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        });

        return 0.2126 * (channels[0] ?? 0) + 0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0);
    }
}
