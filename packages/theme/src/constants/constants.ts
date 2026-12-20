// #region Stylesheet

/** The point between a lowercase letter or digit and a capital, where a CSS name takes a hyphen. */
export const CSS_CAMEL_CASE_BOUNDARY_PATTERN: RegExp = /(?<=[a-z0-9])(?=[A-Z])/g;

/** A custom property name: two hyphens and a name of letters, digits, hyphens and underscores. */
export const CSS_CUSTOM_PROPERTY_NAME_PATTERN: RegExp = /^--[\w-]+$/;

/** A WOFF2 file name without a folder, a quote or a bracket, so that it stays inside the fonts folder and the url. */
export const WOFF2_FILE_NAME_PATTERN: RegExp = /^[\w.-]+\.woff2$/;

/** A character that ends a quoted CSS string early or cannot be written inside one, including every CSS newline. */
export const CSS_UNQUOTABLE_CHARACTER_PATTERN: RegExp = /["\\\r\n\f]/;

// #endregion
