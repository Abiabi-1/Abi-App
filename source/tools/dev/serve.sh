cd /home/claude/crm-app; (setsid nohup python3 -m http.server 8765 --directory dist >/dev/null 2>&1 &); sleep 1
