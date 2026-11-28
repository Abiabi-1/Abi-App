#!/usr/bin/env bash
# Round 65: run every Python feature test on the old build and the current build; results in $OUT/<build>/<test>.txt
OLD="$1"; NEW="$2"; OUT="$3"; shift 3
mkdir -p "$OUT/old" "$OUT/new"
cd "$(dirname "$0")/.."
ls tests/test_*.py | xargs -P 4 -I{} bash -c 't=$(basename {} .py); timeout 420 python3 tests/run_py.py "'"$OLD"'" {} > "'"$OUT"'/old/$t.txt" 2>&1; timeout 420 python3 tests/run_py.py "'"$NEW"'" {} > "'"$OUT"'/new/$t.txt" 2>&1; echo $t'
echo ALLDONE
