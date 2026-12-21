# Implementation workflow

## 1. Task

Define the objective, scope, observable acceptance criteria and exclusions in the conversation or PR.
Inspect main and the task branch, actual code, tests and applicable specifications.
Preserve local work.
Identify affected owners, failure cases and blockers.

One task has one branch and one PR to main.
Reuse the existing task branch for corrections.
Use purpose-driven feat/, fix/, refactor/, chore/, docs/ or test/ branches.
Never create agent-prefixed branches or branches per mechanical step.

## 2. Plan

Plan in proportion to risk.
For substantial implementation or architecture changes, present concrete steps and obtain owner approval before modifying code.
A plan can be approved in the conversation or PR.

## 3. Implement

Implement the smallest complete approved change.
Add or update owned tests in the same step.
Preserve existing behavior, security and consumer compatibility.
Never silently alter conventions or expand scope.
Run focused checks at each meaningful step.

Update an owning document in the same PR only when its requirement, contract or procedure changes.
Keep plans and diagnostic evidence in the task or PR.
Never stage secrets or generated output.

## 4. Extraction cycle

A consuming application SHALL adopt each extracted capability before the next capability begins.
For each capability:

1. Inspect the original implementation, consumers, tests and failure cases.
2. Record the baseline verification of the original.
3. Extract the reusable responsibility and remove application coupling.
4. Test the package, build it and inspect its packed contents.
5. Install the packed artifact in the consumer and replace the original implementation.
6. Verify the consumer and correct introduced regressions before continuing.

## 5. Review

Run applicable [verification](verify-commands.md) in affected owners.
Inspect the entire diff against main.
Check scope, dependency direction, regression coverage and evidence.
Follow [independent review](review-focus-areas.md).

Commit, push or open a PR only when authorized.
Use meaningful coherent commits named type(scope): imperative description.
Do not commit for every mechanical edit.

## 6. Merge

The owner approves merge, publication and registry configuration independently.
A merge does not require a release.
