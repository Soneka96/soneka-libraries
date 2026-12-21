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
