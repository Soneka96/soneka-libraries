import { NonErrorThrownError } from '#src/diagnostics/non-error-thrown.error';

import { ErrorClassification } from './enums.ts';

// #region Localization

/**
 * A named placeholder of a catalog text, whose first group captures the name.
 *
 * The pattern is global, so use it with `String.replace()` or `String.matchAll()` and never with `test()` or `exec()`.
 */
export const CATALOG_PLACEHOLDER_PATTERN: RegExp = /\{(\w+)\}/g;

// #endregion

// #region Diagnostic logging

/** Error kinds that the classifier trusts, each with the classification it is logged as. */
export const TRUSTED_ERROR_KINDS: readonly (readonly [
    abstract new (...args: never[]) => Error,
    ErrorClassification,
])[] = [
    [NonErrorThrownError, ErrorClassification.NonError],
    [AggregateError, ErrorClassification.AggregateError],
    [EvalError, ErrorClassification.EvalError],
    [RangeError, ErrorClassification.RangeError],
    [ReferenceError, ErrorClassification.ReferenceError],
    [SyntaxError, ErrorClassification.SyntaxError],
    [TypeError, ErrorClassification.TypeError],
    [URIError, ErrorClassification.UriError],
];

// #endregion
