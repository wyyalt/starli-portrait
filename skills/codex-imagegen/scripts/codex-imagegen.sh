#!/usr/bin/env bash
# Generate one image with the local Codex CLI and copy it into the workspace.
# Usage: codex-imagegen.sh "<prompt>" [output.png]
# Optional: CODEX_IMAGEGEN_REFS="ref1.jpg,ref2.jpg" attaches reference images.
set -euo pipefail

PROMPT="${1:-}"
OUT="${2:-}"
REAL_CODEX_HOME="${CODEX_REAL_HOME:-$HOME/.codex}"

if [ -z "$PROMPT" ]; then
  echo "usage: codex-imagegen.sh <prompt> [output.png]" >&2
  exit 2
fi
if ! command -v codex >/dev/null 2>&1; then
  echo "error: codex CLI not found on PATH" >&2
  exit 3
fi
if [ ! -f "$REAL_CODEX_HOME/auth.json" ]; then
  echo "error: no Codex credentials at $REAL_CODEX_HOME/auth.json (log in with 'codex login' first)" >&2
  exit 4
fi

WORKSPACE="$(pwd)"
CODEX_HOME_DIR="$WORKSPACE/.codex-imagegen-home"
mkdir -p "$CODEX_HOME_DIR"

# Link credentials; never copy tokens into the workspace.
if [ ! -e "$CODEX_HOME_DIR/auth.json" ]; then
  ln -s "$REAL_CODEX_HOME/auth.json" "$CODEX_HOME_DIR/auth.json"
fi

# Minimal config: DSH's shell sandbox cannot write to the real ~/.codex.
# Reuse the user's configured model when present, otherwise omit it.
MODEL="$(grep -m1 -E '^model[[:space:]]*=' "$REAL_CODEX_HOME/config.toml" 2>/dev/null \
  | sed -E 's/^model[[:space:]]*=[[:space:]]*"?([^"#]*)"?.*/\1/' | xargs || true)"
{
  if [ -n "$MODEL" ]; then
    printf 'model = "%s"\n' "$MODEL"
  fi
  printf 'model_reasoning_effort = "low"\n'
  printf 'sandbox_mode = "workspace-write"\n'
} > "$CODEX_HOME_DIR/config.toml"

MARKER="$CODEX_HOME_DIR/.codex-imagegen-marker"
touch "$MARKER"

# Optional reference images: comma-separated paths in CODEX_IMAGEGEN_REFS.
set -- --skip-git-repo-check
REF_COUNT=0
if [ -n "${CODEX_IMAGEGEN_REFS:-}" ]; then
  while IFS= read -r ref; do
    ref="$(printf '%s' "$ref" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
    [ -n "$ref" ] || continue
    if [ ! -f "$ref" ]; then
      echo "error: reference image not found: $ref" >&2
      exit 6
    fi
    set -- "$@" -i "$ref"
    REF_COUNT=$((REF_COUNT + 1))
  done < <(printf '%s' "$CODEX_IMAGEGEN_REFS" | tr ',' '\n')
fi

FULL_PROMPT="Use your image generation capability to create a raster image from this request: $PROMPT"
if [ "$REF_COUNT" -gt 0 ]; then
  FULL_PROMPT="$FULL_PROMPT Attached images are reference material; keep the subject identity and style consistent with them."
fi

CODEX_HOME="$CODEX_HOME_DIR" codex exec "$FULL_PROMPT" "$@" </dev/null

# Pick a PNG created after the marker (Codex writes under generated_images/<session>/).
IMG="$(find "$CODEX_HOME_DIR/generated_images" -type f -name '*.png' -newer "$MARKER" -print 2>/dev/null \
  | while IFS= read -r f; do printf '%s\t%s\n' "$(stat -f %m "$f" 2>/dev/null || echo 0)" "$f"; done \
  | sort -rn | head -n 1 | cut -f2-)"
if [ -z "$IMG" ]; then
  echo "error: Codex finished but no new PNG was found under $CODEX_HOME_DIR/generated_images" >&2
  exit 5
fi

if [ -z "$OUT" ]; then
  OUT="$WORKSPACE/codex-imagegen-$(date +%Y%m%d-%H%M%S).png"
fi
mkdir -p "$(dirname "$OUT")"
cp "$IMG" "$OUT"
printf 'IMAGE=%s\nSOURCE=%s\n' "$OUT" "$IMG"
