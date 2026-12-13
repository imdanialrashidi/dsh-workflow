#!/usr/bin/env bash
# Create the agreed DSH Workflow project documents without overwriting anything.
set -euo pipefail
unset CDPATH

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="${SCRIPT_DIR%/*}"
source "$SCRIPT_DIR/write-files.bash"
TEMPLATES="$REPO_ROOT/templates/project"

DRY_RUN=0
LARGE=0
TARGET_SET=0
TARGET_ARG="."

usage() {
  cat <<'EOF'
Usage: scripts/init-project.sh [--large] [--dry-run] [--] [TARGET]

Create the DSH Workflow project entry point and documents in TARGET
(default: the current directory). TARGET must already exist.

Creates only when missing:
  TARGET/AGENTS.md
  TARGET/docs/PRODUCT.md
  TARGET/docs/ARCHITECTURE.md
  TARGET/docs/DESIGN.md
  TARGET/docs/QUALITY.md

Existing files are never overwritten. There is no force mode, by design.
Options:
  --large     Also create TARGET/docs/PLAN.md for work across sessions.
  --dry-run   Preview changes without writing.
  -h, --help  Show this help.
EOF
}

die() {
  printf 'error: %s\n' "$*" >&2
  exit 2
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --large)
      LARGE=1
      ;;
    --dry-run)
      DRY_RUN=1
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    --)
      shift
      [ "$TARGET_SET" -eq 0 ] && [ "$#" -eq 1 ] || die "-- expects exactly one target directory"
      TARGET_SET=1
      TARGET_ARG="$1"
      shift
      continue
      ;;
    -*)
      printf 'error: unknown option: %s\n\n' "$1" >&2
      usage >&2
      exit 2
      ;;
    *)
      if [ "$TARGET_SET" -eq 1 ]; then
        die "only one target directory is supported"
      fi
      TARGET_SET=1
      TARGET_ARG="$1"
      ;;
  esac
  shift
done

[ -d "$TARGET_ARG" ] || die "target does not exist or is not a directory: $TARGET_ARG"

case "$TARGET_ARG" in
  /*) ;;
  *) TARGET_ARG="./$TARGET_ARG" ;;
esac
TARGET="$(cd -P -- "$TARGET_ARG" && printf '%s.' "$PWD")" || die "cannot resolve $TARGET_ARG"
TARGET="${TARGET%.}"
[ ! "$TARGET" -ef / ] || die "refusing to initialize the filesystem root"
[ -d "$TARGET" ] || die "cannot resolve target directory: $TARGET_ARG"

if [ -L "$TARGET/docs" ] || { [ -e "$TARGET/docs" ] && [ ! -d "$TARGET/docs" ]; }; then
  die "docs must be a directory inside the selected project: $TARGET/docs"
fi

files=(AGENTS.md docs/PRODUCT.md docs/ARCHITECTURE.md docs/DESIGN.md docs/QUALITY.md)
if [ "$LARGE" -eq 1 ]; then files+=(docs/PLAN.md); fi
for file in "${files[@]}"; do
  [ -f "$TEMPLATES/$file" ] || die "missing template: $TEMPLATES/$file"
done

CREATED=0
PRESERVED=0

copy_if_missing() {
  src="$1"
  dest="$2"
  parent="${dest%/*}"

  if [ -e "$dest" ] || [ -L "$dest" ]; then
    PRESERVED=$((PRESERVED + 1))
    printf 'preserved %s\n' "$dest"
    return 0
  fi

  if [ -e "$parent" ] && [ ! -d "$parent" ]; then
    die "parent path is not a directory: $parent"
  fi

  if [ "$DRY_RUN" -eq 1 ]; then
    CREATED=$((CREATED + 1))
    printf '[dry-run] would create %s\n' "$dest"
    return 0
  fi

  stage_file "$src" "$dest"
  publish_new "$dest"
  CREATED=$((CREATED + 1))
  printf 'created %s\n' "$dest"
}

printf 'DSH Workflow project initializer\n'
printf 'Template: %s\n' "$TEMPLATES"
printf 'Target: %s\n\n' "$TARGET"

if [ "$DRY_RUN" -eq 1 ]; then
  printf 'Dry run: no files will be changed.\n\n'
fi

if [ "$DRY_RUN" -eq 0 ]; then begin_write "$TARGET"; fi
for file in "${files[@]}"; do
  copy_if_missing "$TEMPLATES/$file" "$TARGET/$file"
done

printf '\n'
if [ "$DRY_RUN" -eq 1 ]; then
  printf 'Dry run complete: %d would be created, %d preserved.\n' "$CREATED" "$PRESERVED"
  exit 0
fi

printf 'Result: %d created, %d preserved.\n' "$CREATED" "$PRESERVED"
printf 'Next: fill the placeholders and remove sections that do not apply.\n'
printf 'Install the global DSH Workflow with scripts/install.sh if you have not already.\n'
