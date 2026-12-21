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

## npm publishing

The owner publishes each package to the public npm registry under the `@soneka` scope.
A push, pull request or merge never publishes.
Publication is version specific and irreversible.
See [packaging](../specs/technical-rules/packaging.md) for the metadata requirements.

### Publish through GitHub Actions

Each package versions independently.
Run these steps from the owner account after the first publication below.

1. Raise `version` in the manifest of each package to publish, and merge the approved change to `main`.
2. Start the `Publish` workflow on `main` with `gh workflow run publish.yml --ref main`, or from the Actions tab.
3. Read the run summary. It lists each package as published, skipped or failed.
4. After a failure, correct the cause and start the workflow again.

The workflow `.github/workflows/publish.yml` uses `workflow_dispatch` only and runs on GitHub-hosted runners.
Its `guard` step rejects any run that is not on `main` or not started by the repository owner.
One run publishes at a time, and the `verify` job holds no publishing permission.
Only the `publish` job holds `id-token: write`, and it holds no npm token.

The `verify` job runs `npm run check` and `npm run security:audit`.
The `publish` job runs `scripts/publish/publish-packages.ts`, which follows these rules:

- Read each name and version from `packages/*/package.json`.
- Query the registry for the exact version, and skip a version that exists.
- Fail on any registry, network or authentication answer other than found or not found.
- Build, pack and validate every unpublished package before it publishes any package.
- Allow only `package.json`, `README.md`, `LICENSE` and `dist` in the archive.
- Reject a source map, test, local path or credential.
- Validate the metadata, the export targets, the declarations, the stylesheets and the MIT `LICENSE`.
- Install each archive into a clean directory and import each export.
- Publish in package order and stop at the first failure.
- Read each published version back and compare its integrity with the archive.

A run that stops partway leaves the earlier packages published.
Start the workflow again, and it skips them.

### Trusted Publishing requirements

The workflow authenticates to npm with OpenID Connect and needs no token.
See the npm documentation on [trusted publishing](https://docs.npmjs.com/trusted-publishers/).

| Requirement | Value |
| --- | --- |
| npm CLI | 11.5.1 or later, which the workflow installs |
| Node.js | 22.14.0 or later, which `.nvmrc` provides |
| Runner | GitHub-hosted |
| Workflow permission | `id-token: write` on the `publish` job |
| Package manifest | `repository.url` equals `git+https://github.com/Soneka96/soneka-libraries.git` |
| npm trusted publisher | User `Soneka96`, repository `soneka-libraries`, workflow filename `publish.yml` |
| Allowed action | `npm publish` |

Configure the trusted publisher on npmjs.com under each package, in Settings and Trusted publishing.
A package must exist before it can have a trusted publisher.
A newly created Trusted Publisher configuration expires unless its first successful OIDC publication occurs within two days. Bootstrap the three packages first, and configure each publisher only when a later version is ready to publish through Actions within that window. If expired, remove and recreate the configuration.
The public source repository enables automatic npm provenance attestations for Trusted Publishing.
The ordinary CI workflow also rehearses actual package archives and clean installs without invoking npm publish.

The packages declare their public GitHub source through `repository.url`.
The source repository is public. Review its history and Actions logs for sensitive material before finalizing the release.
Repository visibility is set by the owner in GitHub Settings and is not changed by the publication workflow.
Public GitHub source and npm Trusted Publishing allow npm to attach provenance to later automated releases.

After the first workflow publication succeeds, open each package on npmjs.com.
Select "Require two-factor authentication and disallow tokens" under Publishing access.

### First publication

Publish each package manually the first time, because a trusted publisher needs an existing package.
Use an owner account with two-factor authentication and no stored token.
Publish one package at a time.

1. Use the Node.js version in `.nvmrc`, and check out the approved commit after review of the public-source history.
2. Confirm that `git status --short` prints nothing.
3. Sign in with `npm login`, and confirm the account with `npm whoami`.
4. Run `npm ci` and `npm run check`.
5. Read the version with `node -p "require('./packages/<name>/package.json').version"` and confirm it is the approved version.
6. Confirm the version is new. `npm view @soneka/<name>@<version> version` fails with E404.
7. Create the archive with `npm pack --workspace @soneka/<name> --pack-destination <empty directory outside the repository>`.
8. List the archive with `tar -tzf <archive>`. It contains only `package.json`, `README.md`, `LICENSE` and `dist`.
9. Confirm that the archive holds no source map, test, local path, credential or registry configuration.
10. Confirm that `LICENSE` is the MIT license and names the copyright holder without a `PENDING` marker.
11. Publish the inspected archive with `npm publish <archive> --access public --registry https://registry.npmjs.org/` and enter the one-time code.
12. Verify the result with `npm view @soneka/<name>@<version> version dist.integrity`.
13. Install the published version into a clean directory and import each public export.
14. When a later version is ready for its first automated release, configure the trusted publisher of each package and run the first OIDC publication within two days.
15. Sign out with `npm logout`.

### Failure recovery

- A published version cannot be replaced or reused. Fix the source and publish a new version.
- Mark a faulty version with `npm deprecate @soneka/<name>@<version> "<reason>"`.
- Unpublish only within the npm policy window.
- Roll a consumer back by pinning the previous exact version.

Version 0.x releases are experimental, and each package README states the notice.
