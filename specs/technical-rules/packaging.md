# Packaging and distribution

## Artifacts

Every package SHALL publish a consumable artifact built from its source.
The artifact SHALL contain:

- JavaScript modules compiled from the source.
- TypeScript declarations for every public export.
- Required CSS and runtime assets.
- Package version metadata.

Consumers SHALL NOT need access to source or internal paths.
A package SHALL list its public entry points in an explicit `exports` map.
A package SHALL list shipped files in `files`.
A package SHALL NOT ship tests, build configuration or source maps that reference absent source.

## Metadata

- A package SHALL set `type`, `exports`, `files`, `engines` and `version`.
- A package SHALL declare external runtime dependencies in `dependencies` or `peerDependencies`.
- A package SHALL NOT depend on a development tool at runtime.
- A package SHALL NOT claim a registry scope that the owner has not approved.
- A package SHALL use the `@soneka` scope and publish publicly to the npm registry through `publishConfig`.
- `publishConfig` SHALL set `access` to `public` and `registry` to `https://registry.npmjs.org/`.
- A published archive is public, so a package SHALL ship only content that the owner approves for public distribution.
- A package SHALL set `license` to `MIT` and ship a `LICENSE` file that matches the repository `LICENSE`.
- A public package SHALL set `repository.type` to `git` and `repository.url` to `git+https://github.com/Soneka96/soneka-libraries.git` for npm Trusted Publishing and provenance.
- A package SHALL NOT expose private application repositories, internal issue trackers or confidential URLs in its metadata.
- The `LICENSE` file SHALL name the copyright holder that the owner confirms before publication.
- Packages in the 0.x range are experimental, and a public API MAY change between releases.

## Versioning

- Each package versions independently, starting in the 0.x range.
- A breaking change to a public export SHALL raise the minor version while the package is 0.x.
- Consumers SHALL pin an exact version.

## Verification

- `npm run build` SHALL produce the artifact in `dist`.
- `npm pack` SHALL list the expected contents.
- The packed artifact SHALL install into a clean directory and resolve each public export and declaration.

## CSS Modules

A component package SHALL ship each CSS Module beside its compiled component, with the same relative path.
The package SHALL list `**/*.css` in `sideEffects` so that a bundler keeps the stylesheet.
A consumer SHALL bundle the package with a tool that loads CSS Modules.
A Vite consumer SHALL list the package in `ssr.noExternal` and, for tests, in `test.server.deps.inline`.
A component SHALL style itself only with the semantic custom properties that `@soneka/theme` generates.

## Consumer integration

- A consumer installs a package by exact version.
- A consumer SHALL NOT commit a developer-specific `file:` path or a package archive.
- Local development MAY install a locally packed archive without committing it.
- Durable installation by CI and Cloudflare builds uses the public npm registry at `https://registry.npmjs.org/` without credentials.
- A consumer lockfile SHALL record the registry URL and integrity hash of each installed package.
- The owner approves publication, credentials, package access and registry configuration.
- A published version SHALL NOT be replaced or reused.
- Rolling back means pinning the previous exact version in the consumer.
