# Contributing

Follow the [implementation workflow](specs/technical-rules/implementation.md) and the [verification rules](specs/technical-rules/verify-commands.md). The owner controls scope, merge, publication and registry configuration. The [independent review workflow](specs/technical-rules/review-focus-areas.md) defines review evidence.

Use one focused branch and PR targeting main. Never enable auto-merge. Repository settings are owner-managed.

## Development

Use the Node.js version in `.nvmrc`.

| Task | Command |
| --- | --- |
| Install locked dependencies | `npm ci` |
| Format | `npm run format` |
| Check everything | `npm run check` |
| Build packages | `npm run build` |
| Run one package command | `npm run <script> --workspace @soneka96/<name>` |

## Release

The owner publishes each package manually to the public npm registry.
No workflow publishes. A push or a pull request never publishes.
Publication is deliberate, version specific and irreversible.

### Prerequisites

- Use the Node.js version in `.nvmrc`.
- Run every command from the repository root, on a clean checkout of the approved commit.
- Sign in with `npm login` and confirm the account with `npm whoami`.
- Use an account with two-factor authentication that owns the `@soneka96` scope.
- Never store a token in the repository, a `.npmrc` file or a log.

### Procedure

Replace `<name>` with `foundation`, `theme` or `ui`. Publish one package at a time.

1. Verify the source revision. `git status --short` prints nothing, and `git rev-parse HEAD` equals the approved commit.
2. Run `npm ci` and `npm run check`.
3. Read the version with `node -p "require('./packages/<name>/package.json').version"` and confirm that it is the approved version.
4. Confirm the version is new. `npm view @soneka96/<name>@<version> version` SHALL fail with E404.
5. Build the artifact with `npm pack --workspace @soneka96/<name> --pack-destination <empty directory outside the repository>`.
6. Inspect the archive with `tar -tzf <archive>`. It contains only `package.json`, `README.md`, `LICENSE` and `dist`.
7. Confirm that no source map, test, local path, credential or other registry configuration is present.
8. Confirm that the archive contains `LICENSE` and that it names the copyright holder without any `PENDING` marker.
9. Publish the inspected archive with `npm publish <archive> --access public --registry https://registry.npmjs.org/`.
10. Verify the result with `npm view @soneka96/<name>@<version> version dist.integrity`.
11. Install the published version into a clean directory and import each public export.

### Failure recovery and immutable versions

- A published version SHALL NOT be replaced or reused. The registry rejects a republished version.
- Fix a defect in the source and publish a new version.
- Mark a faulty version with `npm deprecate @soneka96/<name>@<version> "<reason>"`.
- Unpublish only within the registry policy window and only with owner approval.
- When a publication stops partway, run `npm view` for the version to learn whether it exists before any retry.
- Roll back a consumer by pinning the previous exact version.

### Experimental status

Version 0.x releases are experimental.
Each package README states the notice, and the notice is not a software license.
