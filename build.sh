#!/bin/sh
# Pack with a versioned Host entry file: the Harness caches Host modules by path,
# so a new file name per version makes an update take effect without a restart.
set -e
cd "$(dirname "$0")"
VER=$(node -p "require('./package.json').version")
rm -rf lib && mkdir lib && cp index.js "lib/host-$VER.js"
node -e "
const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json'));
p.exports['.']='./lib/host-$VER.js';
p.files=['lib','client.js','cordis.patch.yml','locale/*.json','icon.svg','README.md'];
fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n');"
rm -f ../dist/local-translate-proxy-*.tgz
npm pack --pack-destination ../dist | tail -1
