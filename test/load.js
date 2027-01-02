// 把不碰畫面的規則檔接起來，在 Node 裡用
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..', 'src');
const files = ['3b-words.js', '4-data.js', '4b-level.js', '4c-floor1.js', '4c2-floor2.js', '4c3-floor3.js', '4c4-floor4.js', '4c5-floor5.js', '5-core.js', '5b-guards.js', '5c-walk.js', '4d-story.js', '5d-save.js'].filter(f => fs.existsSync(path.join(D, f)));
const src = files.map(f => fs.readFileSync(path.join(D, f), 'utf8')).join('\n');
const names = [...src.matchAll(/^(?:const|let|function)\s+([A-Za-z0-9_$]+)/gm)].map(m => m[1]);
module.exports = new Function(`'use strict';${src}\nreturn {${[...new Set(names)].join(',')}};`)();
