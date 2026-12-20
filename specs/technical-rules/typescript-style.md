# TypeScript engineering conventions

**Authority:** authored TypeScript in every package, its tests and repository tooling.
[General](general.md) owns shared constants and enums.
[Testing](typescript-testing.md) owns test organization.

These rules use named role-based declarations and explicit contracts.
Generated files and necessary type-level constructs keep their required form.

## Language

TypeScript is the language for all authored JavaScript-compatible code, including tests and tool configuration.
Use only erasable syntax without enums, namespaces or parameter properties in files that Node runs by removing their types.
Package source that `tsc` compiles MAY declare enums for domain value sets.
Name the `.ts` file in relative imports and mark type-only imports.
Do not add `tsx`, `ts-node` or another loader without approval.
`eslint.config.mjs` stays JavaScript, because ESLint loads a TypeScript configuration only with an extra dependency.

## File, declaration and operation names

| Responsibility | Declaration | File |
| --- | --- | --- |
| Dependency contract | ILogger | i_logger.ts |
| Implementation | ConsoleLogger | console.logger.ts |
| Value object | ErrorLogEntry | error-log-entry.value-object.ts |
| Validator | CatalogValidator | catalog.validator.ts |
| Error | NonErrorThrownError | non-error-thrown.error.ts |
| Hook | useMediaQuery | use-media-query.hook.ts |

- Use kebab-case files and folders, except the dependency contract prefix `i_`.
- Use PascalCase classes, interfaces and enum members.
- Use camelCase fields, parameters, locals and methods.
- Use UPPER_SNAKE_CASE for ordinary named constants.
- Preserve explicit serialized enum values.
- Use full responsibility names and boolean predicates.

## Dependency contracts

- Dependency contracts SHALL use the I prefix and the `i_` filename prefix.
- Implementations SHALL omit both prefixes.
- Contracts and implementations SHALL occupy separate files.
- Do not use `.interface.ts`, `.impl.ts`, `.utils.ts` or `.util.ts`.
- Structural data interfaces SHALL NOT use the I prefix.
- Do not create an interface without a real dependency or structural contract.
- Consumers SHALL depend on contracts.
- Do not add catch-all barrels, compatibility exports or default exports.
  The package entry point is the one permitted barrel and SHALL list its public exports explicitly.

## Classes and contracts

- Business models, value objects, operation inputs and results SHALL be named classes.
- Structural parameter objects, props and configuration shapes MAY use interfaces or inline types.
- Technical aliases MAY represent schema inference, generics, conditional types, mapped types, callbacks or discriminated unions.
- A named factory SHALL validate untrusted input before construction.
- Use named object inputs for data constructors and explicit typed field assignment.
- Use positional constructor injection for dependencies.
- Use readonly fields except for owned mutable state.
- Do not use indiscriminate `Object.assign()`, unsafe casts or raw record spreading.
- Follow [declaration ordering](declaration-order.md) and [source documentation](source-documentation.md).

## Types, expressions and language

- Use strict TypeScript.
- Do not author `any`, unchecked assertions or broad `unknown` casts.
- Use `unknown` at trust boundaries and narrow it.
- Declare explicit return, parameter, field and exported contract types.
- Use `const` unless reassigned.
- Write typed intermediate values for meaningful conditions.
- Prefer early returns for distinct failure paths.
- Distinguish empty, unavailable, rejected and successful results.
- Avoid non-null assertions.
- Preserve an error cause internally without exposing sensitive details.
- Do not extract a helper that only forwards to another call.
- Use named object parameters for two or more meaningful values and avoid positional boolean flags.
- Do not log with `console` outside an approved logger.
- Log structured, bounded, non-sensitive context only.

## Imports and formatting

- A relative import SHALL stay in the same folder or descend.
- A cross-folder import inside a package SHALL use that package's `#` subpath import.
- Import another package only through its public entry points.
- Use type-only imports where appropriate.
- Prettier orders imports through `@ianvs/prettier-plugin-sort-imports` and the root `.prettierrc.json`.
- The root configuration sets four-space indentation, single quotes, semicolons, trailing commas and 120 columns.
- A side-effect import is a boundary that no import moves across.
- A module SHALL NOT depend on an earlier import for its initialization.
- Prettier formats TypeScript, JavaScript, JSON, CSS and YAML.
- Markdown and lockfiles are not formatted.
- Use ESLint for unused imports, correctness and zero warnings.
- A leading underscore marks a binding that is unused on purpose.
- Do not add file-wide lint disables, broad casts or type-check suppressions.
