#!/bin/sh
set -eu

# Publish just the tested output, keeping the source history on main.
if [ "$(git branch --show-current)" != main ] || [ -n "$(git status --porcelain)" ]; then
  echo 'Commit your edits on main before publishing.' >&2
  exit 1
fi

export PUBLIC_SITE_ORIGIN=https://hesom.github.io/
npm test

pages_git() {
  git -c credential.helper= -c 'credential.helper=!gh auth git-credential' "$@"
}
test "$(git remote get-url --push pages)" = https://github.com/hesom/hesom.github.io.git
pages_git fetch pages gh-pages
previous=$(git rev-parse refs/remotes/pages/gh-pages)
temp=$(mktemp -d)
trap 'rm -f "$temp/index" "$temp/index.lock"; rmdir "$temp"' EXIT
tree=$(
  export GIT_DIR="$(git rev-parse --absolute-git-dir)" GIT_INDEX_FILE="$temp/index"
  cd dist
  export GIT_WORK_TREE="$PWD"
  git read-tree --empty
  git add --force --all -- .
  git write-tree
)
if [ "$tree" = "$(git rev-parse "$previous^{tree}")" ]; then
  echo 'The published files are already up to date.'
  exit 0
fi
release=$(git -c user.name=hesom -c user.email=5159852+hesom@users.noreply.github.com \
  commit-tree "$tree" -p "$previous" -m 'Update portfolio')
pages_git push pages "$release:refs/heads/gh-pages"
