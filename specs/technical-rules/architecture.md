# Package architecture

Soneka Libraries is an npm workspace of independently versioned packages.
Each package owns one reusable technical capability.
Consuming applications own their business behavior, branding, content and deployment.

## Packages

| Package | Ownership | Runtime dependencies |
| --- | --- | --- |
| `@soneka/foundation` | Framework-independent technical capabilities such as catalog validation and diagnostics | None on Theme, UI, React or an application |
| `@soneka/theme` | Semantic color contracts, theme definitions, style contracts and deterministic CSS generation | None on UI, React or an application |
| `@soneka/ui` | React hooks and presentation components | React as a peer dependency, Foundation and Theme only when a component needs them |

The identities are candidates until the owner approves a registry scope.
A package exists only when it owns an implemented capability.
Do not create an empty package.

## Foundation entry points

| Entry point | Responsibility |
| --- | --- |
| `@soneka/foundation/localization` | Validates text catalogs and placeholders, and resolves allowed content overrides without changing the base catalog |
| `@soneka/foundation/diagnostics` | Structured failure logging, kind-based error classification and safe unexpected-error reporting |

Diagnostic contracts SHALL carry bounded, non-sensitive facts only.
They SHALL NOT carry an error name, message or stack, a request body, a URL, a header or an identity.
Classification SHALL read the kind of an error and never its text.

## Theme entry points

| Entry point | Responsibility |
| --- | --- |
| `@soneka/theme/contracts` | The 55-role semantic color contract `ThemeTokens`, `ThemeDefinition` and `ThemeBrightness` |
| `@soneka/theme/style` | Typography, spacing, geometry, surface tone, font face, motion, decoration and edge contracts, and the decoration slots that an application names |
| `@soneka/theme/stylesheet` | `ThemeStylesheetFactory`, which renders a definition, a style preset and a decoration preset to deterministic semantic CSS |
| `@soneka/theme/recipes.css` | Shared component recipes for actions, focus indicator, tint, modal veil and reduced motion, which consume the variables that the stylesheet factory renders |
| `@soneka/theme/contrast` | WCAG contrast measurement of the CSS color forms that semantic roles use |

A theme definition maps every role to a color and states its brightness.
A theme package SHALL NOT contain a brand palette, a concrete theme or a website preset.

## UI entry points

| Entry point | Responsibility |
| --- | --- |
| `@soneka/ui/hooks` | Media query observation, document scroll locking and modal backdrop dismissal |
| `@soneka/ui/components` | `Container`, the page width tiers, and `Heading`, one semantic heading level with its shared text style |

A component or hook SHALL NOT depend on a router.
A capability that needs a router, such as focus after navigation, belongs to the application until an explicit router boundary exists.

## Dependency direction

- Foundation SHALL NOT depend on Theme, UI, React or an application.
- Theme SHALL NOT depend on UI, React or an application.
- UI MAY depend on Foundation and Theme when an implemented component requires them.
- UI SHALL declare React as a peer dependency.
- A router-specific capability SHALL live behind an explicit dependency boundary so that other UI consumers do not require the router.
- Packages SHALL NOT import another package through internal paths.
- Circular package dependencies SHALL NOT exist.

## Retained by applications

An application keeps:

- Concrete brand definitions, palettes, artwork and fonts.
- Concrete localization catalogs, supported languages and product wording.
- Product routes, domain models, business validation and operational policy.
- HTTP boundaries and framework integration.
- Deployment configuration.
