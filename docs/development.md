# Development

## Local development

Use the Node.js version in `.nvmrc`.
Run every command from the repository root.

| Task | Command |
| --- | --- |
| Install locked dependencies | `npm ci` |
| Format | `npm run format` |
| Check formatting | `npm run format:check` |
| Lint | `npm run lint` |
| Check types | `npm run typecheck` |
| Run tests | `npm run test` |
| Build every package | `npm run build` |
| Run the complete check | `npm run check` |
| Audit production dependencies | `npm run security:audit` |
| Run one package script | `npm run <script> --workspace @soneka/<name>` |

Replace `<name>` with `foundation`, `theme` or `ui`.
See [verification](../specs/technical-rules/verify-commands.md) for the required evidence.

### Package verification

1. Run `npm run build`.
2. Run `npm pack --dry-run --workspace @soneka/<name>` and confirm the expected files.
3. Pack the archive into an empty directory outside the repository with `npm pack --workspace @soneka/<name> --pack-destination <directory>`.
4. Install the archive into a clean directory and import each public export.

A locally packed archive proves local integration only.
Never commit an archive or a `file:` path.

## Manual npm publishing

The owner publishes each package manually to the public npm registry under the `@soneka` scope.
No workflow publishes, and a push or pull request never publishes.
Publication is version specific and irreversible.
See [packaging](../specs/technical-rules/packaging.md) for the metadata requirements.

### Prerequisites

- Use the Node.js version in `.nvmrc`.
- Check out the approved commit with a clean working tree.
- Sign in with `npm login` and confirm the account with `npm whoami`.
- Use an account with two-factor authentication that owns the `@soneka` scope.
- Never store a token in the repository, a `.npmrc` file or a log.

### Procedure

Publish one package at a time.

1. Confirm the source. `git status --short` prints nothing, and `git rev-parse HEAD` equals the approved commit.
2. Run `npm ci` and `npm run check`.
3. Read the version with `node -p "require('./packages/<name>/package.json').version"` and confirm it is the approved version.
4. Confirm the version is new. `npm view @soneka/<name>@<version> version` fails with E404.
5. Create the archive with `npm pack --workspace @soneka/<name> --pack-destination <empty directory outside the repository>`.
6. List the archive with `tar -tzf <archive>`. It contains only `package.json`, `README.md`, `LICENSE` and `dist`.
7. Confirm the archive holds no source map, test, local path, credential or registry configuration.
8. Confirm `LICENSE` is the MIT license and names the copyright holder without a `PENDING` marker.
9. Publish the inspected archive with `npm publish <archive> --access public --registry https://registry.npmjs.org/`.
10. Verify the result with `npm view @soneka/<name>@<version> version dist.integrity`.
11. Install the published version into a clean directory and import each public export.

### Failure recovery

- A published version cannot be replaced or reused. Fix the source and publish a new version.
- Mark a faulty version with `npm deprecate @soneka/<name>@<version> "<reason>"`.
- Unpublish only within the npm policy window.
- When a publication stops partway, run `npm view` for the version before any retry.
- Roll a consumer back by pinning the previous exact version.

Version 0.x releases are experimental, and each package README states the notice.
