#!/usr/bin/env bash
# PreToolUse (Bash): block commits and pushes while on main, pushes that target main, and force pushes.
# Exit 2 blocks the tool call and shows stderr to Claude.
set -euo pipefail

command=$(jq -r '.tool_input.command // ""')
[[ "$command" =~ git[[:space:]]+(commit|push) ]] || exit 0

cd "${CLAUDE_PROJECT_DIR:-.}"
branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")

if [[ "$branch" == "main" || "$branch" == "master" ]]; then
  echo "Blocked: you are on '$branch'. Never commit or push to main. Create a feature/<key>-<short-description> branch first." >&2
  exit 2
fi

# Check each `git push` invocation on its own: split the command on newlines, ;, && and ||,
# so text elsewhere in the command (commit messages, PR bodies) can't trigger a false positive.
while IFS= read -r segment; do
  [[ "$segment" =~ ^[[:space:]]*git[[:space:]]+push([[:space:]]|$) ]] || continue
  if [[ "$segment" =~ [[:space:]:](main|master)([[:space:]]|$) ]]; then
    echo "Blocked: never push to main. Push your branch and open a pull request." >&2
    exit 2
  fi
  if [[ "$segment" =~ [[:space:]](-f|--force|--force-with-lease|--force-if-includes)([[:space:]=]|$) ]] \
    || [[ "$segment" =~ [[:space:]]\+[^[:space:]]+ ]]; then
    echo "Blocked: never force-push." >&2
    exit 2
  fi
done < <(printf '%s\n' "$command" | sed -E 's/(&&|\|\||;)/\n/g')
exit 0
