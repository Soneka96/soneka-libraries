import { CATALOG_PLACEHOLDER_PATTERN } from '#src/constants/constants';

/** Checks that a text catalog is complete and that its placeholders match their declaration. */
export class CatalogValidator {
    /**
     * Asserts that every text is non-blank and holds exactly its declared placeholders.
     *
     * @param params.catalog - Tree of objects and lists whose leaves are texts.
     * @param params.placeholders - Placeholder names of each text that takes values, keyed by dotted path.
     * @throws If a group or list is empty, a leaf is not a text, a text is blank, a brace is unmatched, the
     * placeholders of a text differ from its declaration, or a declared path holds no text.
     */
    public static assertValid({
        catalog,
        placeholders,
    }: {
        catalog: unknown;
        placeholders: Readonly<Record<string, readonly string[]>>;
    }): void {
        const texts: Map<string, string> = new Map(CatalogValidator.collectTexts({ node: catalog, path: '' }));

        for (const [path, text] of texts) {
            if (text.trim() === '') {
                throw new Error(`Catalog text "${path}" is blank.`);
            }
            if (/[{}]/.test(text.replace(CATALOG_PLACEHOLDER_PATTERN, ''))) {
                throw new Error(`Catalog text "${path}" has an unmatched brace.`);
            }
            const found: string[] = Array.from(text.matchAll(CATALOG_PLACEHOLDER_PATTERN), (match) => String(match[1]));
            const declared: readonly string[] =
                (Object.hasOwn(placeholders, path) ? placeholders[path] : undefined) ?? [];
            if (CatalogValidator.describeNames(found) !== CatalogValidator.describeNames(declared)) {
                throw new Error(`Catalog text "${path}" does not hold its declared placeholders.`);
            }
        }

        for (const path of Object.keys(placeholders)) {
            if (!texts.has(path)) {
                throw new Error(`Catalog declares placeholders for the missing text "${path}".`);
            }
        }
    }

    /** Lists the dotted path and value of every text below one node, in catalog order. */
    private static collectTexts({ node, path }: { node: unknown; path: string }): [string, string][] {
        if (typeof node === 'string') {
            return [[path, node]];
        }
        if (typeof node !== 'object' || node === null) {
            throw new Error(`Catalog entry "${path}" is not a text.`);
        }
        const entries: [string, unknown][] = Object.entries(node);
        if (entries.length === 0) {
            throw new Error(`Catalog group "${path}" is empty.`);
        }

        return entries.flatMap(([key, child]) =>
            CatalogValidator.collectTexts({ node: child, path: path ? `${path}.${key}` : key }),
        );
    }

    /** Describes a set of placeholder names independently of their order and repetition. */
    private static describeNames(names: readonly string[]): string {
        return [...new Set(names)].sort().join(',');
    }
}
