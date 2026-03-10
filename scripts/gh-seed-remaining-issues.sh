#!/usr/bin/env bash

set -euo pipefail

repo="Fatih0234/link-shortener-dashboard"

if ! command -v gh >/dev/null 2>&1; then
  echo "gh is required" >&2
  exit 1
fi

create_issue() {
  local title="$1"
  local body="$2"
  local labels="$3"

  if gh issue list --repo "$repo" --state all --search "$title in:title" --json title --limit 20 | python3 -c 'import json,sys; title=sys.argv[1]; data=json.load(sys.stdin); raise SystemExit(0 if any(item["title"] == title for item in data) else 1)' "$title"
  then
    echo "Skipping existing issue: $title"
    return 0
  fi

  gh issue create --repo "$repo" --title "$title" --body "$body" --label "$labels"
}

create_issue \
  "Search links by tags" \
  "## Summary

The PRD requires free-text search to match title, slug, destination URL, and tags.

## Acceptance Criteria

- dashboard/API search matches tags as well as title, slug, and destination URL
- tag-backed search is covered by automated tests
- no regressions in existing search or filter behavior

## References

- PRD: link-shortener-dashboard-prd.md section 5.8 and 6.9
- current gap identified during benchmark review
" \
  "enhancement"

create_issue \
  "Allow slug reuse for inactive links" \
  "## Summary

The PRD says slug uniqueness must apply among active links. A deleted or otherwise inactive link should not permanently block slug reuse.

## Acceptance Criteria

- slug uniqueness logic matches the PRD rule for active links
- create and edit flows enforce the rule safely
- automated tests cover active/inactive slug reuse behavior

## References

- PRD: link-shortener-dashboard-prd.md section 6.1 rules
- current implementation uses global uniqueness
" \
  "enhancement"

create_issue \
  "Fix analytics recent click count accuracy" \
  "## Summary

The analytics page should report a real recent click count, not a count derived from only the last 50 displayed events.

## Acceptance Criteria

- recent click count is computed from all relevant clicks in the recent window
- click history can remain paginated or truncated for display
- automated tests cover the recent count behavior

## References

- PRD: link-shortener-dashboard-prd.md section 6.8
- current analytics page undercounts when total recent clicks exceed displayed history rows
" \
  "bug"

create_issue \
  "Stabilize Playwright execution inside Ralph runs" \
  "## Summary

Direct Ralph runs can hang during the Playwright step even when the app server is up. This should be made reliable enough for issue-by-issue agent execution.

## Acceptance Criteria

- identify the cause of the hang during Ralph-triggered Playwright runs
- implement the smallest fix needed for reliable E2E execution in the agent loop
- document any required run constraints in the repo docs

## References

- observed during Copilot-backed Ralph runs with allow-all enabled
" \
  "bug"
