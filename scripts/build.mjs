import {build} from 'esbuild';
import {mkdir,copyFile,writeFile,readFile} from 'node:fs/promises';
import {createDemo} from '../src/demo.mjs';
await mkdir('dist',{recursive:true});
await build({entryPoints:['src/app.mjs'],bundle:true,format:'esm',minify:true,outfile:'dist/app.js',target:['chrome110','firefox115','safari16.4'],legalComments:'eof'});
for(const file of ['index.html','style.css'])await copyFile('src/'+file,'dist/'+file);
await writeFile('dist/demo-rigged.glb',createDemo());
let licenses='Avatar Forge prototype: original application code.\nDemo model: original procedural asset, CC0.\n\n';
for(const pkg of ['three','@pixiv/three-vrm']){try{licenses+=`\n--- ${pkg} ---\n`+await readFile(`node_modules/${pkg}/LICENSE`,'utf8');}catch{licenses+=`\n${pkg}: MIT; see package repository.\n`;}}
await writeFile('dist/THIRD-PARTY-LICENSES.txt',licenses);
await writeFile('dist/_headers',`/*\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n`);
console.log('Built dist/ with locally bundled dependencies and original sample GLB.');
