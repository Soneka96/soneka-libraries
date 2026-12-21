# Verification

Run checks from the repository root or the owning package.
Read the output and report exact failures, skipped checks and missing evidence.
Use the Node version that `.nvmrc` pins.
Do not claim a check passed from source inspection.

| Proof | Command or evidence | Success |
| --- | --- | --- |
| Changed behavior | `npx vitest run <test-file>` | Every relevant scenario passes |
| Format | `npm run format:check` | Exit 0 |
| Lint | `npm run lint` | Exit 0, no warnings or errors |
| Types | `npm run typecheck` | Exit 0, no diagnostics |
| Unit tests | `npm run test` | All tests pass; explain removed or skipped cases |
| Build | `npm run build` | Exit 0, expected `dist` contents |
| Package contents | `npm pack --dry-run --workspace <name>` | Expected files and export targets only |
| Artifact installation | Install the packed archive in a clean directory and import each export | Every public export and declaration resolves |
| Dependencies | `npm ci` and `npm run security:audit` | Locked installation succeeds; no unresolved high-severity production advisory |
| Complete check | `npm run check` | Exit 0 |

## Scope and timing

- Run focused tests after meaningful steps and format changed files.
- Before a PR, run format, lint, types, the full unit suite and the build.
- For dependency or build configuration changes, use a clean locked install and run the audit.
- Do not rerun unchanged successful checks without a reason.
- Report unrelated baseline failures separately.
- Do not invent a coverage threshold or a verification tool without approval.

## Consumer evidence

A package change that a consuming application uses requires consumer evidence.
Install the packed archive into the consumer and run the consumer checks that cover the changed behavior.
Local archive installation proves local integration only.
It does not prove that CI or a deployment build can install the package.

## Staged formatting

Husky runs `lint-staged` before each commit.
It formats staged files with Prettier, which includes import sorting, and keeps partially staged work intact.
The hook SHALL NOT run builds, lint suites or test suites.

## CI

The required CI status is `quality`.
CI SHALL install locked dependencies, audit production dependencies, run unit tests and build every package.
CI does not run formatting, lint or standalone type checks.
Run them locally before a PR.
Never expose secrets or access production data during automated checks.
