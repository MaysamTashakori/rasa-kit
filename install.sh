#!/usr/bin/env sh
# Install Rasa Kit as a Claude Code skill + agents (macOS / Linux / Git Bash)
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/.claude/skills/rasa-kit"
mkdir -p "$DEST" "$HOME/.claude/agents"
for p in kit fonts vendor brand docs agents data pages dashboards scripts index.html studio.html 3d.html components.html knot.html RULES.md README.md CHANGELOG.md LICENSE package.json; do cp -R "$SRC/$p" "$DEST/"; done
cp "$SRC/skill/SKILL.md" "$DEST/SKILL.md"
cp "$SRC/agents/"*.md "$HOME/.claude/agents/"
echo "Rasa Kit installed: $DEST (+ agents rasa-kit-builder, rasa-kit-auditor)"
