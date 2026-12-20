import { CatalogValidator } from './catalog.validator.ts';

/** Combines a base text catalog with a restricted set of overriding texts. */
export class CatalogResolver {
    /**
     * Returns a copy of the base catalog that holds the overriding texts. The base stays unchanged.
     *
     * @param params.base - Complete catalog that supplies every text without an override.
     * @param params.overrides - Groups of replacement texts, nested like the part of the base that they replace.
     * @param params.allowedKeys - Dotted paths of the texts that may be replaced.
     * @param params.placeholders - Placeholder names of each text that takes values, keyed by dotted path.
     * @throws If an override is unknown or may not be replaced, puts a group or another value where the base has a
     * text, or leaves the catalog with a blank text or other placeholders than declared.
     */
    public static resolve<Catalog extends object>({
        base,
        overrides,
        allowedKeys,
        placeholders,
    }: {
        base: Catalog;
        overrides: unknown;
        allowedKeys: readonly string[];
        placeholders: Readonly<Record<string, readonly string[]>>;
    }): Catalog {
        const catalog: Catalog = structuredClone(base);
        for (const [path, text] of CatalogResolver.collectOverrides({ node: overrides, path: '', allowedKeys })) {
            CatalogResolver.replaceText({ catalog, path, text });
        }
        CatalogValidator.assertValid({ catalog, placeholders });

        return catalog;
    }

    /** Lists the dotted path and text of every override below one group, rejecting what may not be replaced. */
    private static collectOverrides({
        node,
        path,
        allowedKeys,
    }: {
        node: unknown;
        path: string;
        allowedKeys: readonly string[];
    }): [string, string][] {
        if (typeof node !== 'object' || node === null || Array.isArray(node)) {
            throw new Error(`Content override "${path}" is not a group.`);
        }

        return Object.entries(node).flatMap(([key, child]): [string, string][] => {
            const childPath: string = path ? `${path}.${key}` : key;
            if (allowedKeys.includes(childPath)) {
                if (typeof child !== 'string') {
                    throw new Error(`Content override "${childPath}" is not a text.`);
                }

                return [[childPath, child]];
            }
            if (!allowedKeys.some((allowedKey) => allowedKey.startsWith(`${childPath}.`))) {
                throw new Error(`Content override "${childPath}" is not a promotional text.`);
            }

            return CatalogResolver.collectOverrides({ node: child, path: childPath, allowedKeys });
        });
    }

    /** Replaces the text at one dotted path, which the catalog must already hold. */
    private static replaceText({ catalog, path, text }: { catalog: object; path: string; text: string }): void {
        const keys: string[] = path.split('.');
        let group: object = catalog;
        for (const [index, key] of keys.entries()) {
            const member: unknown = Reflect.get(group, key);
            if (index === keys.length - 1 && typeof member === 'string') {
                Reflect.set(group, key, text);
                return;
            }
            if (typeof member !== 'object' || member === null) break;
            group = member;
        }

        throw new Error(`Content override "${path}" has no base text.`);
    }
}
