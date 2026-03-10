# Implementation Takeaways

## Ralph + Copilot runtime

- For the next fully autonomous run, prefer launching Ralph with `COPILOT_ALLOW_ALL=true` to reduce permission friction around routine shell commands.
- Recommended invocation:

```bash
export COPILOT_ALLOW_ALL=true
ralph run -c ralph.yml
```

- The previous run showed that the agent can get stuck re-running simple checks when command permissions are constrained or ambiguous.

## Completion contract

- The loop emitted repeated `loop.complete` events but did not stop because the configured completion promise expects the literal token `LOOP_COMPLETE`.
- The prompt should require `LOOP_COMPLETE` on its own final line, with no surrounding sentence.
- Once all tasks are closed and the quality gates are green, the run should emit the token immediately instead of repeating `git status` and test commands.

## Operational lessons from this benchmark

- One-shot whole-PRD execution is viable for this repo size, but it benefits from a strict stop condition.
- Copilot backend/model support can fail mid-run; if that happens again, treat it as tooling instability first, not automatically as an app defect.
- Passing tests are not enough for benchmark review; PRD-level checks still need manual auditing for search semantics, slug lifecycle rules, analytics correctness, and docs accuracy.