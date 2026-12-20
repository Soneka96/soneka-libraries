# Declaration ordering

## General order

- Place imports before local technical contracts and the primary declaration.
- Place private file-level helpers after their owner.
- Append new declarations to their owning section.
- Preserve existing relative order within each section.
- Do not reorder declarations alphabetically or insert them beside related declarations.
- Preserve execution and initialization order.

Chronological order applies to fields, constructor parameters, methods, enum members and registrations.
It also applies to mocks and test scenarios.

## Class sections

1. Static fields, constants and owning schemas.
2. Public instance properties and callback fields.
3. Constructors.
4. Private and protected instance properties, including injected dependencies.
5. Named factories.
6. Getters and setters.
7. Public methods.
8. Protected methods.
9. Private methods.

Omit empty sections.
Separate occupied sections with whitespace.
Do not introduce section banners, regions or artificial members to enforce the order.
Constructor parameters keep their required initialization and chronological order.
Classify static factories by their construction responsibility.
Other static methods follow their visibility's method section.
Keep factories, accessors and public methods in separate sections.

## Contracts and lifecycle

- Interface members SHALL follow chronological order.
- Implementations SHALL preserve interface order within each applicable member section.
- Implementation-only members SHALL follow the class section order.
- Initialization methods SHALL come first within their method section.
- Complete teardown methods SHALL come last within their method section.
- A partial state reset SHALL remain an ordinary operation.

Contract order and framework requirements take precedence over cosmetic order.

## React functions

1. Hooks and dependencies.
2. Local state and references.
3. Derived values.
4. Event handlers.
5. Lifecycle effects.
6. Rendered JSX.

Preserve hook execution and behavior-dependent order.
Do not convert simple expressions into handlers solely to satisfy ordering.

## Test files

- Place local mocks, fixture builders and setup before their consuming groups.
- Test groups SHALL follow source declaration order.
- Append scenarios to the owning method or behavior group.
- Groups SHALL NOT contain nested groups.
- Do not reorder unrelated tests.

## Exceptions and verification

Generated code and framework-required order are exempt.
Initialization and execution dependencies take precedence.
Agents SHALL inspect class sections, contract order and lifecycle placement during review.
Compare chronological additions against the Git diff.
Do not build custom declaration ordering analysis.
