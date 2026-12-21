/** Public npm registry that every package publishes to. */
export const REGISTRY_URL = 'https://registry.npmjs.org/';

/** Scope that every published package name starts with. */
export const PACKAGE_SCOPE = '@soneka/';

/** Number of registry reads that confirm a publication before the version counts as missing. */
export const DEFAULT_VERIFICATION_ATTEMPTS = 6;

/** Milliseconds between the registry reads that confirm a publication. */
export const DEFAULT_VERIFICATION_DELAY_MS = 10_000;
