# General engineering conventions

## Principles

- Think before coding: inspect actual code, tests and approved contracts.
- Implement the smallest complete, secure and correct solution.
- Do not add speculative features, layers, dependencies, empty scaffolding or flexibility.
- Every changed line SHALL trace to scope.
- Each step has an observable verification.
- A bug fix protects its regression, and a behavior-preserving refactor proves before and after behavior.
- Approved conventions SHALL be followed even where legacy code differs.
- Ask for owner approval before changing a rule or expanding scope.

## Rule authority and conformity

- The owner approves changes to standing rules, scope and exceptions.
- Existing nonconforming code SHALL NOT establish a convention.
- Passing tests SHALL NOT establish compliance with a rule they do not enforce.
- An alignment task SHALL inventory and correct every applicable violation in scope.
- Do not use lint suppressions or legacy labels to excuse violations.
- An exception records the rule, symbols, reproducible constraint, alternative and owner approval.

## Convention enforcement

- Developers and agents SHALL read the owning rules before implementation and review their work against them.
- Use standard compiler, formatter, lint and test tooling for automated verification.
- Do not build custom analysis for documentation, naming or declaration organization.
- Do not create a custom convention test suite.
- A new custom check requires a concrete technical justification and owner approval.

## Source ownership

- Each independently meaningful class, interface, component or contract SHALL own one file.
- A class MAY contain its owning schema and inseparable private helpers.
- Related behavior SHALL remain with its owning class.
- Do not create classes solely to wrap expressions or reduce another class's length.
- Do not create empty folders, speculative abstractions, forwarding wrappers or catch-all helper folders.
- A package SHALL own one reusable technical capability and expose it through explicit contracts.
- A package SHALL NOT contain application business behavior, branding, deployment identity or product content.
- Circular dependencies SHALL NOT exist.
- Do not commit secrets, tokens, machine-local configuration or generated build output.

## Constants and enums

- Each package SHALL keep named constants in `src/constants/constants.ts` and enums in `src/constants/enums.ts`.
- These files MAY import the enums and error classes that they reference and SHALL NOT import other behavior.
- Tests and tool configuration MAY declare locally owned constants.
- Document every constant and enum member under [source documentation](source-documentation.md).
- Domain value sets SHALL use enums.
- Do not create empty central files.

## Dependencies

- Check existing SDKs and maintained packages before implementing infrastructure.
- Obtain approval before adding a dependency.
- Check runtime compatibility, pinned versions, licenses, vulnerabilities, bundle impact and maintenance.
- Separate runtime, peer and development dependencies.
- Remove unused dependencies within scope.
- Preserve reproducible lockfiles.

## Tests

- Unit tests SHALL mirror source and isolate one primary subject.
- Tests SHALL cover meaningful owned behavior and distinct failure branches.
- Do not test mechanical declarations, trivial delegation or framework internals.
- Do not manufacture tests without meaningful assertions.
- Follow [TypeScript testing](typescript-testing.md) and [verification](verify-commands.md).

## Forbidden operations

- Never read or commit `.env` secrets, private credentials or registry tokens.
- Never commit generated package archives or build output.
- Never commit a machine-specific `file:` dependency path.
- Never publish a package, configure a registry, push, merge or deploy without explicit owner approval.
- Never delete or overwrite unrelated local work.
- Never import a consuming application from a package.
- Never change an approved rule in an unrelated task.
