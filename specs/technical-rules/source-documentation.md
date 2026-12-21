# Source documentation

## Scope

These rules apply to authored package source, repository tooling and test helpers.
They apply to every authored class member, including data-only members.
Generated code and third-party source are exempt.

## Coverage

| Declaration | Requirement |
| --- | --- |
| Class, interface, enum and named type alias | Document its responsibility. |
| Constructor and named factory | Document initialization or construction. |
| Every method and named function | Document its behavior or owned operation. |
| Every class field, getter, setter and callback member | Document purpose, state or observable meaning. |
| Every interface member and named structural contract member | Document its contract. |
| Every static member and private dependency | Document purpose, lifecycle or constraints. |
| Named module-level constant, variable and enum member | Document its meaning. |
| Hook and component | Document the presentation or projection responsibility. |
| Runtime schema | Document the validation contract. |
| Named test helper and fixture builder | Document its responsibility. |
| Test case | Use its scenario name instead of a documentation comment. |

Every listed declaration SHALL carry its own nonempty documentation comment.
A class summary SHALL NOT substitute for member documentation.
Ordinary local variables, inline callbacks and anonymous expressions need no comments.
Inline parameter shapes need no repeated comments when their owning declaration documents the contract.

## Content

- Start with one short summary sentence.
- Describe what the declaration owns, returns, guarantees or changes.
- Document significant preconditions, invariants, side effects and failures.
- Document meaningful null, empty-result, ordering and lifecycle guarantees.
- Do not repeat types or narrate the implementation.
- Write in English, active voice and present tense.
- Do not include task IDs, implementation history or temporary debugging notes.

## Symbol references

TypeScript SHALL use `/** ... */` and `{@link ClassName}` or `{@link ClassName.member}`.
Member links SHALL identify their owning class.
A documentation reference SHALL NOT introduce an invalid import or circular dependency.
Keep the valid inward reference and omit a reverse link that crosses a boundary.
Do not suppress unused imports solely to manufacture links.

## Contract documentation

- A dependency contract SHALL own its observable behavior documentation.
- Each implemented member SHALL carry its own comment that references the contract member.
- Document additional constraints owned by the implementation.
- Use `@inheritDoc` only when the tooling resolves it.
- Use parameter, return and exception tags only for semantics that types do not express.
- Document actual failures, not hypothetical exceptions.

## Maintenance and enforcement

Update comments in the same change as their contracts.
Agents SHALL inspect each applicable declaration during review.
Do not introduce custom presence or reference analysis.
Resolve documentation omissions before approval.
