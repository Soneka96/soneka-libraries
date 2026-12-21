/** Whether an exact package version exists in the registry. */
export type RegistryVersionState = 'published' | 'unpublished';

/** Reads and writes package versions in the public npm registry. */
export interface IRegistry {
    /** Returns whether the exact version exists. Throws a `RegistryError` for any answer other than found or not found. */
    view(name: string, version: string): RegistryVersionState;

    /** Publishes the archive publicly. Throws a `RegistryError` when the registry or authentication rejects it. */
    publish(tarballPath: string): void;

    /** Returns the integrity of a published version, or `null` when the version is absent. */
    readIntegrity(name: string, version: string): string | null;
}
