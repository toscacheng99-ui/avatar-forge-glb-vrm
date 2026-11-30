import {build} from 'esbuild';
import {mkdir,copyFile,writeFile,readFile} from 'node:fs/promises';
import {createDemo} from '../src/demo.mjs';
import {legalPages,renderLegalPage} from '../src/legal-content.mjs';
await mkdir('dist',{recursive:true});
const output=await build({entryPoints:['src/app.mjs'],bundle:true,format:'esm',minify:true,outfile:'dist/app.js',target:['chrome110','firefox115','safari16.4'],legalComments:'eof',metafile:true});
for(const file of ['index.html','style.css'])await copyFile('src/'+file,'dist/'+file);
await writeFile('dist/demo-rigged.glb',createDemo());
let licenses='Avatar Forge 0.2.0 — runtime third-party software notices.\nThese licenses apply to software, not to user models. Original source notices remain applicable.\nDemo model: original procedural asset, CC0 1.0; https://creativecommons.org/publicdomain/zero/1.0/\n\n';
const packageNames=[...new Set(Object.keys(output.metafile.inputs).map(p=>p.replaceAll('\\','/').match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]).filter(Boolean))].sort();
const components=[];
async function noticesFor(pkg){
  const manifest=JSON.parse(await readFile(`node_modules/${pkg}/package.json`,'utf8'));let text='';
  for(const name of ['LICENSE','LICENSE.md','LICENSE.txt','COPYING','NOTICE','NOTICE.txt']){try{text+=`\n${name}\n`+await readFile(`node_modules/${pkg}/${name}`,'utf8');}catch(e){if(e.code!=='ENOENT')throw e;}}
  if(!text)throw new Error(`Missing license text for ${pkg}; cannot create incomplete notices.`);
  return {manifest,text};
}
for(const pkg of packageNames){const {manifest,text}=await noticesFor(pkg);licenses+=`\n--- ${pkg} ${manifest.version} (${manifest.license??'see full text'}) ---\n${text}\n`;components.push({name:pkg,version:manifest.version,license:manifest.license??null,repository:manifest.repository?.url??manifest.repository??null});}
await writeFile('dist/THIRD-PARTY-LICENSES.txt',licenses);
await writeFile('dist/runtime-components.json',JSON.stringify({version:'0.2.0',scope:'packages in the browser bundle; generated from esbuild inputs',components},null,2));
let development='Development-only tools; not included in the browser conversion bundle.\n';
for(const pkg of ['esbuild','gltf-validator']){const {manifest,text}=await noticesFor(pkg);development+=`\n--- ${pkg} ${manifest.version} (${manifest.license}) ---\n${text}\n`;}
await writeFile('dist/DEVELOPMENT-LICENSES.txt',development);
for(const [file,page]of Object.entries(legalPages))await writeFile('dist/'+file,renderLegalPage(file,page));
await writeFile('dist/_headers',`/*\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n`);
console.log('Built dist/ with locally bundled dependencies and original sample GLB.');
