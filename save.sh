#!/bin/bash
# 「我的收藏馆」一键存档：提交所有改动并推送到 GitHub
cd "$(dirname "$0")"
MSG="${1:-更新 $(date '+%Y-%m-%d %H:%M')}"
git add -A
if git diff --cached --quiet; then
  echo "没有需要提交的改动"
  exit 0
fi
git -c user.name="ringodddd" -c user.email="ringodddd@users.noreply.github.com" commit -m "$MSG"
git push && echo "✅ 已存档并同步到 GitHub：$MSG"
