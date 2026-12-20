import { describe, expect, it } from 'vitest';

import { CatalogValidator } from '#src/localization/catalog.validator';

/** Inputs of one validation, with a valid catalog that takes one value. */
function setup(): { catalog: Record<string, unknown>; placeholders: Record<string, string[]> } {
    return {
        catalog: { group: { greeting: 'Hello {name}', lines: ['One', 'Two'] } },
        placeholders: { 'group.greeting': ['name'] },
    };
}

describe('Method assertValid() behaves correctly', () => {
    it('Method assertValid() accepts complete texts with their declared placeholders', () => {
        const input: ReturnType<typeof setup> = setup();

        expect(() => CatalogValidator.assertValid(input)).not.toThrow();
    });

    it('Method assertValid() accepts a declared placeholder that a text repeats', () => {
        const { placeholders } = setup();

        expect(() =>
            CatalogValidator.assertValid({ catalog: { group: { greeting: '{name}, {name}' } }, placeholders }),
        ).not.toThrow();
    });

    it.each(['', '   '])('Method assertValid() throws when a listed text is "%s"', (blank) => {
        const catalog: Record<string, unknown> = { group: { lines: ['One', blank] } };

        expect(() => CatalogValidator.assertValid({ catalog, placeholders: {} })).toThrow(
            'Catalog text "group.lines.1" is blank.',
        );
    });

    it.each([{}, []])('Method assertValid() throws when a group or list is empty', (empty) => {
        expect(() => CatalogValidator.assertValid({ catalog: { group: empty }, placeholders: {} })).toThrow(
            'Catalog group "group" is empty.',
        );
    });

    it.each([1, true, null])('Method assertValid() throws when a leaf is %s instead of a text', (leaf) => {
        expect(() => CatalogValidator.assertValid({ catalog: { group: leaf }, placeholders: {} })).toThrow(
            'Catalog entry "group" is not a text.',
        );
    });

    it.each(['Hello {name', 'Hello name}', 'Hello {the name}'])(
        'Method assertValid() throws for the unmatched brace in "%s"',
        (text) => {
            expect(() => CatalogValidator.assertValid({ catalog: { greeting: text }, placeholders: {} })).toThrow(
                'Catalog text "greeting" has an unmatched brace.',
            );
        },
    );

    it.each([
        { text: 'Hello {name}', declared: [] },
        { text: 'Hello', declared: ['name'] },
        { text: 'Hello {nme}', declared: ['name'] },
    ])('Method assertValid() throws when "$text" does not hold the placeholders $declared', ({ text, declared }) => {
        expect(() =>
            CatalogValidator.assertValid({ catalog: { greeting: text }, placeholders: { greeting: declared } }),
        ).toThrow('Catalog text "greeting" does not hold its declared placeholders.');
    });

    it.each(['constructor', 'toString', '__proto__'])(
        'Method assertValid() accepts a text named "%s" that declares no placeholders',
        (name) => {
            const catalog: Record<string, unknown> = JSON.parse(`{ "${name}": "Plain text" }`) as Record<
                string,
                unknown
            >;

            expect(() => CatalogValidator.assertValid({ catalog, placeholders: {} })).not.toThrow();
        },
    );

    it('Method assertValid() accepts a text named "toString" that holds its own declared placeholder', () => {
        expect(() =>
            CatalogValidator.assertValid({
                catalog: { toString: 'Hello {name}' },
                placeholders: { toString: ['name'] },
            }),
        ).not.toThrow();
    });

    it('Method assertValid() throws when a text named "toString" holds a placeholder that is not declared', () => {
        expect(() => CatalogValidator.assertValid({ catalog: { toString: 'Hello {name}' }, placeholders: {} })).toThrow(
            'Catalog text "toString" does not hold its declared placeholders.',
        );
    });

    it('Method assertValid() throws when placeholders are declared for a missing text', () => {
        const { catalog, placeholders } = setup();

        expect(() =>
            CatalogValidator.assertValid({ catalog, placeholders: { ...placeholders, 'group.absent': ['name'] } }),
        ).toThrow('Catalog declares placeholders for the missing text "group.absent".');
    });
});
