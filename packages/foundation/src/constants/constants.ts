// #region Localization

/**
 * A named placeholder of a catalog text, whose first group captures the name.
 *
 * The pattern is global, so use it with `String.replace()` or `String.matchAll()` and never with `test()` or `exec()`.
 */
export const CATALOG_PLACEHOLDER_PATTERN: RegExp = /\{(\w+)\}/g;

// #endregion
