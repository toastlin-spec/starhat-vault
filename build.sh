#!/bin/sh
# 把 src/ 的檔案依序接成一個 index.html
cd "$(dirname "$0")"
cat src/1-head.html src/2-art.js src/3-audio.js src/3b-words.js src/3c-songs.js src/4-data.js src/4b-level.js src/4c-floor1.js src/4c2-floor2.js src/4c3-floor3.js src/4c4-floor4.js src/4c5-floor5.js src/4d-story.js src/5-core.js src/5b-guards.js src/5c-walk.js src/5d-save.js src/6a-sprites.js src/6b-cats.js src/6b2-wool.js src/6b3-bath.js src/6b4-study.js src/6b5-vault.js src/6c-room.js src/6d-stage.js src/6e-tunnel.js src/7-menus.js src/7b-screens.js src/7c-ending.js src/8-cloud.js src/9-main.js > index.html
wc -c index.html
