# @soneka/theme

Semantic theme contracts, deterministic stylesheet generation and shared component recipes.

## Experimental — v0.x

This package is an early-stage part of Soneka Libraries.
Public APIs may change between releases.
The software is provided as-is, without warranty.
Evaluate suitability before you rely on it in production.
The experimental status is not a stability guarantee.
This notice is not a software license.

## Entry points

| Import | Capability |
| --- | --- |
| `@soneka/theme/contracts` | Semantic color roles and theme definitions |
| `@soneka/theme/style` | Typography, spacing, geometry and decoration contracts |
| `@soneka/theme/stylesheet` | Stylesheet factory that renders semantic CSS |
| `@soneka/theme/contrast` | WCAG contrast measurement |
| `@soneka/theme/recipes.css` | Shared component recipes |

Install an exact version, for example `npm install @soneka/theme@0.1.0 --save-exact`.
The package ships ES modules and TypeScript declarations and requires Node.js 22.22.0 or later.
Import `recipes.css` through a bundler that keeps stylesheets.

## License

MIT. See the `LICENSE` file.
