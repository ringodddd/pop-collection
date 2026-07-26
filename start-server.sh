#!/bin/bash
# 「我的收藏馆」局域网部署脚本
# 手机与电脑连接同一 Wi-Fi 后，浏览器打开 http://<电脑IP>:8899 即可使用
cd "$(dirname "$0")/dist"
exec python3 -m http.server 8899 --bind 0.0.0.0
