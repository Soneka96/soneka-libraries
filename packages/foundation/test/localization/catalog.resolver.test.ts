import { describe, expect, expectTypeOf, it } from 'vitest';

import { CatalogResolver } from '#src/localization/catalog.resolver';

/** A catalog with one group that may be reworded and one that may not. */
interface SyntheticCatalog {
    /** Texts that may be replaced. */
    hero: { title: string; lead: string };
    /** Text that may not be replaced. */
    legal: { notice: string };
}

/** Inputs of one resolution, with no override yet. */
function setup(): {
    base: SyntheticCatalog;
    overrides: unknown;
    allowedKeys: string[];
    placeholders: Record<string, string[]>;
} {
    return {
        base: {
            hero: { title: 'Base title', lead: 'Base lead for {brandName}' },
            legal: { notice: 'Base notice' },
        },
        overrides: {},
        allowedKeys: ['hero.title', 'hero.lead'],
        placeholders: { 'hero.lead': ['brandName'] },
    };
}

describe('Method resolve() behaves correctly', () => {
    it('Method resolve() returns the overriding text and every other base text', () => {
        const input: ReturnType<typeof setup> = setup();

        const catalog: SyntheticCatalog = CatalogResolver.resolve({
            ...input,
            overrides: { hero: { title: 'New title' } },
        });

        expect(catalog).toEqual({ ...input.base, hero: { ...input.base.hero, title: 'New title' } });
    });

    it('Method resolve() preserves the base catalog', () => {
        const input: ReturnType<typeof setup> = setup();

        CatalogResolver.resolve({ ...input, overrides: { hero: { title: 'New title' } } });

        expect(input.base).toEqual(setup().base);
    });

    it.each([{}, { hero: {} }])('Method resolve() returns the base wording for the overrides %j', (overrides) => {
        const input: ReturnType<typeof setup> = setup();

        const catalog: SyntheticCatalog = CatalogResolver.resolve({ ...input, overrides });

        expect(catalog).toEqual(input.base);
    });

    it.each([
        [{ legal: { notice: 'New notice' } }, 'legal'],
        [{ hero: { unknown: 'New text' } }, 'hero.unknown'],
        [{ extra: 'New text' }, 'extra'],
    ])('Method resolve() throws when the overrides %j name a text that may not be replaced', (overrides, path) => {
        const input: ReturnType<typeof setup> = setup();

        expect(() => CatalogResolver.resolve({ ...input, overrides })).toThrow(
            `Content override "${path}" is not a promotional text.`,
        );
    });

    it('Method resolve() throws when a group only begins the name of a group with allowed texts', () => {
        const input: ReturnType<typeof setup> = setup();

        expect(() =>
            CatalogResolver.resolve({
                ...input,
                allowedKeys: ['heroBanner.title'],
                overrides: { hero: { title: 'New title' } },
            }),
        ).toThrow('Content override "hero" is not a promotional text.');
    });

    it.each([1, null, undefined, ['New title'], { text: 'New title' }])(
        'Method resolve() throws when the override of a text is %j',
        (title) => {
            const input: ReturnType<typeof setup> = setup();

            expect(() => CatalogResolver.resolve({ ...input, overrides: { hero: { title } } })).toThrow(
                'Content override "hero.title" is not a text.',
            );
        },
    );

    it.each(['New title', null, ['New title']])(
        'Method resolve() throws when the override of a group is %j',
        (hero) => {
            const input: ReturnType<typeof setup> = setup();

            expect(() => CatalogResolver.resolve({ ...input, overrides: { hero } })).toThrow(
                'Content override "hero" is not a group.',
            );
        },
    );

    it('Method resolve() throws when an override is blank', () => {
        const input: ReturnType<typeof setup> = setup();

        expect(() => CatalogResolver.resolve({ ...input, overrides: { hero: { title: ' ' } } })).toThrow(
            'Catalog text "hero.title" is blank.',
        );
    });

    it.each(['Lead without a name', 'Lead for {name}'])(
        'Method resolve() throws when the override "%s" changes the declared placeholders',
        (lead) => {
            const input: ReturnType<typeof setup> = setup();

            expect(() => CatalogResolver.resolve({ ...input, overrides: { hero: { lead } } })).toThrow(
                'Catalog text "hero.lead" does not hold its declared placeholders.',
            );
        },
    );

    it('Method resolve() throws when an allowed text is missing from the base catalog', () => {
        const input: ReturnType<typeof setup> = setup();

        expect(() =>
            CatalogResolver.resolve({
                ...input,
                allowedKeys: ['hero.missing'],
                overrides: { hero: { missing: 'New text' } },
            }),
        ).toThrow('Content override "hero.missing" has no base text.');
    });

    it('Method resolve() returns the type of the base catalog and accepts only an object as a catalog', () => {
        expectTypeOf(CatalogResolver.resolve<SyntheticCatalog>).returns.toEqualTypeOf<SyntheticCatalog>();
        // @ts-expect-error A catalog must be an object, never a text.
        expectTypeOf(CatalogResolver.resolve<string>).toBeFunction();
    });
});
