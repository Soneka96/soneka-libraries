import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

/** The shared recipes stylesheet that the package publishes. */
const recipes: string = readFileSync(resolve(import.meta.dirname, '../../src/recipes/theme-recipes.css'), 'utf8');

/** Returns the declarations of the first rule that starts a line with a selector. */
function readRule(selector: string): string {
    const start: number = recipes.indexOf(`\n${selector} {`);
    expect(start).toBeGreaterThanOrEqual(0);

    return recipes.slice(start, recipes.indexOf('}', start));
}

describe('Focus indicator behaves correctly', () => {
    it('Focus indicator outlines every keyboard-focused control with the theme focus ring', () => {
        const rule: string = readRule(':focus-visible');

        expect(rule).toContain('outline: var(--focus-ring-width) solid var(--focus-color);');
        expect(rule).toContain('outline-offset: var(--focus-ring-offset);');
    });
});

describe('Shared recipes behave correctly', () => {
    it('Shared recipes hide visually hidden content without removing it from assistive technology', () => {
        const rule: string = readRule('.visually-hidden');

        expect(rule).toContain('position: absolute;');
        expect(rule).toContain('clip: rect(0, 0, 0, 0);');
        expect(rule).not.toMatch(/display:\s*none|visibility:\s*hidden/);
    });

    it('Shared recipes keep link underlines clear of the text', () => {
        const rule: string = readRule('a');

        expect(rule).toContain('text-underline-offset: 0.2em;');
        expect(rule).toContain('text-decoration-thickness: var(--border-width);');
    });

    it('Shared recipes tint a panel with the marker color of its surface', () => {
        const rule: string = readRule('.tinted');

        expect(rule).toContain('background: color-mix(in srgb, var(--surface-marker) 8%, transparent);');
    });
});

describe('Global reduced motion override behaves correctly', () => {
    it('Global reduced motion override shortens every transition and animation when reduced motion is preferred', () => {
        const override: string = recipes.slice(recipes.indexOf('@media (prefers-reduced-motion: reduce)'));

        expect(override).toContain('transition-duration: var(--motion-duration-reduced) !important;');
        expect(override).toContain('animation-duration: var(--motion-duration-reduced) !important;');
        expect(override).toContain('animation-iteration-count: 1 !important;');
    });
});

describe('Action recipes behave correctly', () => {
    it('Action recipes give every text action the control target and one label style', () => {
        const rule: string = readRule('.action');

        expect(rule).toContain('min-height: var(--control-min-height);');
        expect(rule).toContain('font: var(--text-label-large);');
    });

    it.each([
        ['.action-primary', 'background: var(--action-fill);'],
        ['.action-primary', 'color: var(--action-text);'],
        ['.action-primary:hover', 'background: var(--action-fill-hover);'],
        ['.action-primary:active', 'background: var(--action-fill-pressed);'],
        ['.action-secondary', 'border-color: var(--outline-border);'],
        ['.action-secondary', 'color: var(--outline-text);'],
        ['.action-secondary:hover', 'background: var(--outline-hover);'],
        ['.action-secondary:active', 'background: var(--outline-pressed);'],
        ['.action-prominent', 'min-height: var(--control-prominent-height);'],
        [
            '.action-prominent',
            'border-radius: min(var(--button-prominent-radius), var(--control-prominent-height) / 2);',
        ],
        ['.icon-action', 'width: var(--control-min-height);'],
        ['.icon-action', 'height: var(--control-min-height);'],
        ['.icon-action:hover', 'background: var(--outline-hover);'],
        ['.icon-action:active', 'background: var(--outline-pressed);'],
        ['.action-primary', 'box-shadow: var(--button-shadow);'],
    ])('Action recipes give %s the declaration "%s"', (selector, declaration) => {
        const rule: string = readRule(selector);

        expect(rule).toContain(declaration);
    });

    it.each([
        ['border-radius: var(--button-radius);'],
        ['letter-spacing: var(--button-letter-spacing);'],
        ['text-transform: var(--button-text-transform);'],
    ])('Action recipes shape every text action with "%s"', (declaration) => {
        const rule: string = readRule('.action');

        expect(rule).toContain(declaration);
    });

    it('Action recipes follow a main action with the mark that the preset sets', () => {
        const rule: string = readRule('.action-prominent::after');

        expect(rule).toContain('content: var(--button-trailing-content);');
    });

    it('Action recipes drop the trailing mark of a main action where enlarged text meets a narrow screen', () => {
        const narrowScreens: string = recipes.slice(recipes.indexOf('@media (max-width: 19.9rem)'));

        expect(narrowScreens.slice(0, narrowScreens.indexOf('\n}'))).toContain(
            '.action-prominent::after {\n        content: none;\n    }',
        );
    });
});
