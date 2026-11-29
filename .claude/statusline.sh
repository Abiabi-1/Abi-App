#!/usr/bin/env bash
# Status bar: caveman + ponytail badges. Finds each plugin's own script in the
# plugin cache, so it keeps working in fresh sessions and after plugin updates.
cache="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/plugins/cache"
pick() { ls -1 $cache/$1 2>/dev/null | sort -V | tail -1; }
in=$(cat)
cs=$(pick 'caveman/caveman/*/src/hooks/caveman-statusline.sh')
ps=$(pick 'ponytail/ponytail/*/hooks/ponytail-statusline.sh')
c=""; p=""
[ -n "$cs" ] && c=$(printf '%s' "$in" | bash "$cs")
[ -n "$ps" ] && p=$(bash "$ps" </dev/null)
printf '%s' "$c${c:+${p:+ }}$p"
