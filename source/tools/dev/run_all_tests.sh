cd /home/claude/crm-app
(setsid nohup python3 -m http.server 8765 --directory dist >/dev/null 2>&1 &); sleep 1
for t in v42 v41_tpl v41_mob v41_entry v40 v39 v39b v38 v37 v34 v35 v36 v33 v32 v31 v30 v29 v28 v27 v26 v27 v26b v26c v25 cloud v24 v23 v22_moon v21b v12 v14 v11 v9 v7 tickets deals lost features colors sweep header v3 v4 v5 rules auto billing dashbuilder dashdrill renew; do
  out=$(timeout 280 python3 tests/test_$t.py 2>&1)
  echo "== $t: fails=$(echo "$out" | grep -c '^FAIL') tb=$(echo "$out" | grep -c Traceback)"; echo "$out" | grep -E "^FAIL|Error:" | head -3
done; echo FINISHED
