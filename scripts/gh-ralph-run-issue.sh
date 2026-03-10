#!/usr/bin/env bash

set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: scripts/gh-ralph-run-issue.sh <issue-number>" >&2
  exit 1
fi

issue_number="$1"
repo_root="$(cd "$(dirname "$0")/.." && pwd)"
prompt_file="$repo_root/.ralph/gh-issue-prompt.md"
config_file="$repo_root/.ralph/gh-issue-config.yml"
verification_root="$repo_root"

if ! command -v gh >/dev/null 2>&1; then
  echo "gh is required" >&2
  exit 1
fi

if ! command -v ralph >/dev/null 2>&1; then
  echo "ralph is required on PATH" >&2
  exit 1
fi

issue_json="$(gh issue view "$issue_number" --repo Fatih0234/link-shortener-dashboard --json number,title,body,labels,url,state)"

issue_title="$(printf '%s' "$issue_json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["title"])')"
issue_body="$(printf '%s' "$issue_json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["body"] or "")')"
issue_url="$(printf '%s' "$issue_json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["url"])')"
issue_state="$(printf '%s' "$issue_json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["state"])')"
issue_labels="$(printf '%s' "$issue_json" | python3 -c 'import json,sys; data=json.load(sys.stdin); print(", ".join(label["name"] for label in data.get("labels", [])))')"

if [[ "$issue_state" != "OPEN" ]]; then
  echo "Issue #$issue_number is not open." >&2
  exit 1
fi

mkdir -p "$repo_root/.ralph"

cat > "$prompt_file" <<EOF
# GitHub-Issue Ralph Run

You are working in the repository root. The application code lives in \
\`app/\`.

Drive this run from GitHub issue #$issue_number.

## Issue Context

- Issue: $issue_title
- URL: $issue_url
- Labels: ${issue_labels:-none}

## Issue Body

$issue_body

## Working Rules

- Treat the GitHub issue as the primary task definition for this run.
- Use \`link-shortener-dashboard-prd.md\` as the product-level source of truth for validation and constraints.
- Keep app code changes inside \`app/\` unless root-level workflow docs or config need updates.
- Make only the changes required to complete this issue cleanly.
- Run the smallest relevant verification commands inside \`app/\` while working.

## Completion Rules

- Do not start unrelated backlog items.
- Stop once this issue is fully implemented and verified.
- Print exactly \`LOOP_COMPLETE\` on its own line as the final output when the issue is done.
- The wrapper will run independent verification after Ralph exits, so do not claim tests passed unless the commands actually succeeded in this branch/worktree.

Begin by restating the acceptance criteria from the issue, inspecting the current code, and implementing the smallest complete slice that closes it.
EOF

cd "$repo_root"

cp ralph.yml "$config_file"
python3 - <<'PY' "$config_file" "$prompt_file"
from pathlib import Path
import sys

config_path = Path(sys.argv[1])
prompt_path = Path(sys.argv[2]).relative_to(config_path.parent.parent)
text = config_path.read_text()
text = text.replace('  prompt_file: "PROMPT.md"', f'  prompt_file: "{prompt_path.as_posix()}"')
config_path.write_text(text)
PY

cleanup() {
  rm -f "$prompt_file"
  rm -f "$config_file"
}

trap cleanup EXIT

export COPILOT_ALLOW_ALL=true
ralph run -c "$config_file"

if [[ -d "$repo_root/.worktrees" ]]; then
  latest_worktree="$({
    find "$repo_root/.worktrees" -mindepth 1 -maxdepth 1 -type d -print0 2>/dev/null \
      | xargs -0 stat -f '%m %N' 2>/dev/null \
      | sort -nr \
      | head -n 1 \
      | cut -d' ' -f2-
  } || true)"
  if [[ -n "$latest_worktree" ]]; then
    verification_root="$latest_worktree"
  fi
fi

cd "$verification_root/app"
npm run db:migrate
npm run typecheck
npm run lint
npm run test
npm run test:e2e
