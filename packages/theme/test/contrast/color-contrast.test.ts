import { describe, expect, it } from 'vitest';

import { ColorContrast } from '#src/contrast/color-contrast';
import type { RgbaColor } from '#src/contrast/rgba-color.interface';

/** Measures the contrast of two CSS color values. */
function getRatio({
    foreground,
    background,
    underlay,
}: {
    foreground: string;
    background: string;
    underlay?: string;
}): number {
    return ColorContrast.getContrastRatio({
        foreground: ColorContrast.parseCssColor(foreground),
        background: ColorContrast.parseCssColor(background),
        ...(underlay === undefined ? {} : { underlay: ColorContrast.parseCssColor(underlay) }),
    });
}

describe('Method parseCssColor() behaves correctly', () => {
    it.each([
        ['#abc', { red: 170, green: 187, blue: 204, alpha: 1 }],
        ['#1F3D2B', { red: 31, green: 61, blue: 43, alpha: 1 }],
        ['#1234', { red: 17, green: 34, blue: 51, alpha: 0x44 / 255 }],
        ['#1f3d2b80', { red: 31, green: 61, blue: 43, alpha: 0x80 / 255 }],
        ['rgba(245, 241, 230, 0.16)', { red: 245, green: 241, blue: 230, alpha: 0.16 }],
        ['rgb(245 241 230 / 0.5)', { red: 245, green: 241, blue: 230, alpha: 0.5 }],
        ['  rgb(31 61 43)  ', { red: 31, green: 61, blue: 43, alpha: 1 }],
        ['transparent', { red: 0, green: 0, blue: 0, alpha: 0 }],
        ['color-mix(in srgb, #000000 25%, #ffffff)', { red: 191.25, green: 191.25, blue: 191.25, alpha: 1 }],
        ['color-mix(in srgb, #204020 50%, transparent)', { red: 32, green: 64, blue: 32, alpha: 0.5 }],
        ['color-mix(in srgb, transparent 50%, transparent)', { red: 0, green: 0, blue: 0, alpha: 0 }],
    ])('Method parseCssColor() returns the channels of %j', (value, channels) => {
        const color: RgbaColor = ColorContrast.parseCssColor(value);

        expect(color).toEqual(channels);
    });

    it.each([
        'rgba(300, 0, 0, 1)',
        'rgba(-1, 0, 0, 1)',
        'rgba(0, 0, 0, 2)',
        'rgba(0, 0, 0, -0.1)',
        'var(--color-brand)',
        'color-mix(in srgb, var(--color-brand) 8%, #ffffff)',
    ])('Method parseCssColor() throws when the value is %s', (value) => {
        /** Parses the value of the scenario. */
        const parse = (): RgbaColor => ColorContrast.parseCssColor(value);

        expect(parse).toThrow(/Unsupported CSS color value/);
    });
});

describe('Method getContrastRatio() behaves correctly', () => {
    it.each([
        ['#000000', '#ffffff'],
        ['#ffffff', '#000000'],
    ])('Method getContrastRatio() returns 21 when %s is on %s', (foreground, background) => {
        const ratio: number = getRatio({ foreground, background });

        expect(ratio).toBeCloseTo(21, 5);
    });

    it('Method getContrastRatio() returns less contrast when the foreground is translucent', () => {
        const ratio: number = getRatio({ foreground: 'rgba(0, 0, 0, 0.5)', background: '#ffffff' });

        expect(ratio).toBeLessThan(getRatio({ foreground: '#000000', background: '#ffffff' }));
    });

    it('Method getContrastRatio() returns the ratio against the underlay when the background is transparent', () => {
        const ratio: number = getRatio({ foreground: '#ffffff', background: 'rgba(0, 0, 0, 0)', underlay: '#000000' });

        expect(ratio).toBeCloseTo(21, 5);
    });

    it('Method getContrastRatio() returns the ratio of the composited translucent background', () => {
        const ratio: number = getRatio({
            foreground: '#FFFFFF',
            background: 'rgba(0, 0, 255, 0.5)',
            underlay: '#000000',
        });

        expect(ratio).toBeCloseTo(16, 0);
    });

    it('Method getContrastRatio() returns 1 when both colors and the underlay are transparent', () => {
        const ratio: number = getRatio({
            foreground: 'rgba(0, 0, 0, 0)',
            background: 'rgba(0, 0, 0, 0)',
            underlay: 'rgba(0, 0, 0, 0)',
        });

        expect(ratio).toBe(1);
    });
});
