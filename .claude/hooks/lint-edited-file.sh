#!/usr/bin/env bash
# PostToolUse (Edit|Write): lint the edited TypeScript file with the project rules (.oxlintrc.json).
# Exit 2 feeds the lint errors back to Claude so it fixes them right away.
set -uo pipefail

file=$(jq -r '.tool_input.file_path // ""')
[[ "$file" == *.ts ]] || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}"
[[ -f "$file" ]] || exit 0

if ! output=$(npx --no-install oxlint "$file" 2>&1); then
  echo "Lint errors in $file (project rules from CLAUDE.md, see .oxlintrc.json):" >&2
  echo "$output" >&2
  exit 2
fi
exit 0
