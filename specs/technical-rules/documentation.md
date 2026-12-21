# Documentation rules

Use one specification system under `specs/`.
Technical rules are standing contracts.
Operational procedures live in `docs/development.md` and the verification rules.

## Intended state

Documentation describes the intended software, its requirements and how to operate it.
It SHALL NOT record branch, pull request, review, CI, merge or release status.
It SHALL NOT record approval history, verification history or test results.
Git, pull requests and CI keep that history.
State that a capability is planned when it does not exist.

## When to update documentation

Update a document when a requirement, contract, convention or procedure that it owns changes.
Do not update documentation because a branch, merge or CI run happened.
Create a new specification only for a real capability.
Do not create empty folders.

## Task information

Keep the objective, scope, acceptance criteria, plan and verification in the conversation or PR.
Do not keep temporary plans in standing specifications.

## Writing

- Write in plain US English and in the imperative form for instructions.
- Limit an instruction to 20 words and a descriptive sentence to 25 words.
- Use active voice and consistent terminology.
- Do not use contractions, filler or semicolons in prose.
- Use SHALL for an obligation, SHALL NOT for a prohibition and MAY for a permission.
- Do not use MUST as a normative keyword.
- Write one prose sentence per source line.
- Use sentence case for headings.
- Name the responsible declaration, layer or file.
- Do not duplicate a requirement across specifications.
- Cite only inspected sources and verify links and paths.
