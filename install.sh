#!/usr/bin/env sh
# Install Rasa Kit as a Claude Code skill + agents (macOS / Linux / Git Bash)
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/.claude/skills/rasa-kit"
mkdir -p "$DEST" "$HOME/.claude/agents"
cp -R "$SRC/kit" "$SRC/fonts" "$SRC/vendor" "$SRC/brand" "$SRC/docs" "$SRC/agents" "$SRC/index.html" "$SRC/RULES.md" "$SRC/README.md" "$SRC/LICENSE" "$DEST/"
cp "$SRC/skill/SKILL.md" "$DEST/SKILL.md"
cp "$SRC/agents/"*.md "$HOME/.claude/agents/"
echo "Rasa Kit installed: $DEST (+ agents rasa-kit-builder, rasa-kit-auditor)"
