# TypeScript and Vitest testing

## Placement and ownership

Tests mirror source under each package's `test/` directory.
`packages/foundation/src/localization/catalog.validator.ts` maps to `packages/foundation/test/localization/catalog.validator.test.ts`.
Each file has one primary source subject.
Do not create a miscellaneous package-wide unit file.
Repository tooling tests live under the root `test/` directory when tooling exists.

Every source file with meaningful testable behavior SHALL have an owned test file.
Test every distinct meaningful owned behavior, not every declared member.
Exercise each independent guard, throw and error branch.
Do not test mechanical constructors, trivial getters, constants, enums or data-only classes.
Do not duplicate one branch with arbitrary alternate data.

Import test support through the package `#testing/*` subpath, never through an upward relative path.
A test that needs a browser environment starts with `// @vitest-environment jsdom`.

## Proportionate coverage

A unit test verifies the responsibilities of its subject, not its collaborators.
Test each behavior at its owning layer and do not repeat it through consumers.
Use a real implementation when it makes the test simpler.
Never mock the behavior that the test verifies.
Do not assert incidental implementation such as CSS-module class names or pixel dimensions.
Report coverage without inventing a numeric threshold.

## Deterministic names

- Each tested method has one flat top-level group named `Method name() behaves correctly`.
- A constructor or class gets its own flat group named `Class Name behaves correctly`.
- A property gets a group named `Property name behaves correctly`.
- Groups SHALL NOT nest, and no test sits outside a group.
- Match source declaration order and append new scenarios to their group.
- Name each case with the real method, a present-tense observable verb and the real condition.
- Do not use vague names such as "works" or "handles correctly".

## Setup

- Use typed `vi.fn()` and `vi.mocked()` for injected collaborators.
- Use `vi.mock()` only for module boundaries that cannot be injected.
- Give each case fresh isolated mocks and valid baseline inputs.
- Use a group-local `beforeEach` or a file-local `setup()` only when it avoids repeated setup.
- Override only the relevant input before the act.
- Do not share mutable state between cases.

## Anatomy and assertions

- Order a file as imports, local types, builders and setup, then groups.
- Separate arrange, act and assert with blank lines, not narrating comments.
- Declare every local type explicitly except contextual short callbacks.
- Give distinct observable scenarios their own cases.
- Use typed synthetic fixtures and share builders in `test/support` only when several files consume them.
- Name mocks after the collaborator, spies with the Spy suffix and callbacks with the Callback suffix.
- Verify every changed test title against its assertions.
- Never access production data, real credentials or a real registry.
