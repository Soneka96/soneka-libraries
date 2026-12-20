# Independent review

Inspect the actual diff against main, current source, the approved task, applicable conventions and CI.
Never rely on the implementing agent's summary alone.

Review correctness and regressions first.
Cover acceptance criteria, edge and error paths, privacy, runtime compatibility and consumer behavior.
Then verify package ownership, dependency direction, test responsibility, artifact contents and scope.

Report findings in descending severity with file and line, the concrete problem, its impact and a proposed fix.
A binding convention violation is a required correction, even if the code works.
A subjective preference or an undocumented rule is not.
Propose a general rule for owner approval rather than inventing one during review.
A passing formatter or linter does not waive manual convention checks.
Do not manufacture findings to meet a quota.

## Authored code

- Exact role filenames and declaration ownership.
- Class member ordering and interface member order.
- Named data constructors, explicit types and dependency injection.
- Constant and enum ownership.
- Source documentation on every applicable declaration.
- Test placement, group order, fresh mocks and scenario-specific assertions.

## Packages

- The public export map lists only intended entry points.
- Declarations exist for every export.
- Required CSS and assets are packaged.
- Dependencies and peer dependencies are accurate.
- No package imports a consumer or a forbidden package.
- No archive, machine path or credential is committed.

## Verdict

Use BLOCKER (must fix), IMPORTANT (fix in this PR) and SUGGESTION (may defer).
Return Approve recommendation, Changes required or Blocked.
Withhold approval if required evidence is unavailable.
Re-review corrections on the same PR.
The owner alone decides merge.
