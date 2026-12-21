# @soneka96/ui

Accessible React hooks and components for maintainable applications.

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
| `@soneka96/ui/hooks` | Media query, scroll lock and modal backdrop dismissal hooks |
| `@soneka96/ui/components` | `Container` and `Heading` components |

Install an exact version, for example `npm install @soneka96/ui@0.1.0 --save-exact`.
React 19 is a peer dependency.
The package ships ES modules, TypeScript declarations and CSS Modules.
Bundle it with a tool that loads CSS Modules.
A Vite consumer lists the package in `ssr.noExternal` and, for tests, in `test.server.deps.inline`.
Components style themselves with the semantic custom properties that `@soneka96/theme` generates.

## License

MIT. See the `LICENSE` file.
