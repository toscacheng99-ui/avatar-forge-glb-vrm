import {mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {build} from 'esbuild';
const root=resolve(process.argv[2]??'dist');
const base='https://toscacheng99-ui.github.io/PureLoom/';
const langs={en:'English','zh-Hant':'繁體中文',ja:'日本語',es:'Español',fr:'Français'};
const paths=new Map([['index.html',''],['404.html','']]);
for(const l of Object.keys(langs)){
 paths.set(`index.${l}.html`,`${l}/`);paths.set(`${l}/index.html`,`${l}/`);
 for(const f of ['about','terms','privacy','licenses','format-rights','pro-license']){
  const file=f+(l==='en'?'':'.'+l)+'.html';paths.set(file,file);
 }
}
for(const f of ['meshy-to-vrm','mixamo-to-vrm','blender-to-vrm','vrm-inspector'])for(const suffix of ['','.ja'])paths.set(f+suffix+'.html',f+suffix+'.html');
for(const [file,target]of paths){
 const prefix=file.includes('/')?'../':'./';const canonical=base+target;
 const html=`<!doctype html><html lang="mul" data-target="${target}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="1;url=${canonical}"><link rel="canonical" href="${canonical}"><title>PureLoom</title></head><body><main><h1>PureLoom</h1><p><a href="${canonical}">PureLoom · 日本語 / English / 繁體中文</a></p><nav>${Object.entries(langs).map(([l,n])=>`<a lang="${l}" href="${base+l}/">${n}</a>`).join(' · ')}</nav></main><script type="module" src="${prefix}legacy.js"></script></body></html>`;
 await mkdir(dirname(resolve(root,file)),{recursive:true});await writeFile(resolve(root,file),html);
}
await build({entryPoints:['src/legacy-entry.mjs'],bundle:true,format:'esm',minify:true,outfile:resolve(root,'legacy.js'),target:['chrome110','firefox115','safari16.4']});
await writeFile(resolve(root,'robots.txt'),'User-agent: *\nAllow: /\n');
await writeFile(resolve(root,'.nojekyll'),'');
console.log(`Built ${paths.size} compatibility redirect pages; no model files or converter bundle.`);
