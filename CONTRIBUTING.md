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

Publication is deliberate and version specific.
Only the `Publish` workflow publishes, and only when the owner runs it manually.
A push or a pull request never publishes.

1. Set the exact version in the package manifest and merge or select the approved commit.
2. Run the `Publish` workflow with the package name and the same exact version.
3. The workflow checks the version, audits dependencies, runs `npm run check` and refuses an existing version.
4. The workflow publishes to `https://npm.pkg.github.com` with the job token and creates no credential.
5. The owner grants each consumer repository read access to the package.

Never reuse or replace a published version.
To undo a release, pin the previous exact version in the consumer and publish a new version.
