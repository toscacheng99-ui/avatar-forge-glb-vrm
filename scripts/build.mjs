import {build} from 'esbuild';
import {mkdir,copyFile,cp,readdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createDemo} from '../src/demo.mjs';
import {getLegalPages,legalFilenameForLang,renderLegalPage} from '../src/legal-content.mjs';
import {APP_NAME,APP_VERSION,SITE_URL} from '../src/config.mjs';
import {LOCALES} from '../src/i18n.mjs';
import {localizeBrandHtml} from '../src/brand-copy.mjs';
import {SEO_PAGES,indexFilenameForLang,renderLocalizedIndexHtml,renderSeoPageHtml,buildSitemapXml} from '../src/seo-pages.mjs';
await mkdir('dist',{recursive:true});
const output=await build({entryPoints:['src/app.mjs'],bundle:true,format:'esm',minify:true,outfile:'dist/app.js',target:['chrome110','firefox115','safari16.4'],legalComments:'eof',metafile:true});
await copyFile('src/style.css','dist/style.css');
await cp('src/assets','dist/assets',{recursive:true});
const shortHash=async file=>createHash('sha256').update(await readFile(file)).digest('hex').slice(0,8);
const jsVer=await shortHash('dist/app.js'),cssVer=await shortHash('dist/style.css');
const assetHashes=Object.fromEntries(await Promise.all((await readdir('src/assets')).map(async f=>[f,await shortHash(`dist/assets/${f}`)])));
const bustAssets=html=>{
  let out=html.replaceAll('./style.css',`./style.css?v=${cssVer}`).replaceAll('./app.js',`./app.js?v=${jsVer}`);
  for(const [f,h]of Object.entries(assetHashes))out=out.replaceAll(`./assets/${f}`,`./assets/${f}?v=${h}`);
  return out;
};
const baseHtml=await readFile('src/index.html','utf8');
for(const lang of LOCALES){
  await writeFile('dist/'+indexFilenameForLang(lang),bustAssets(localizeBrandHtml(renderLocalizedIndexHtml(baseHtml,lang),lang)));
}
for(const page of SEO_PAGES){
  await writeFile('dist/'+page.file,bustAssets(localizeBrandHtml(renderSeoPageHtml(baseHtml,page),'en')));
}
await writeFile('dist/sitemap.xml',buildSitemapXml());
await writeFile('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${SITE_URL.replace(/\/+$/,'')}/sitemap.xml\n`);
await writeFile('dist/demo-rigged.glb',createDemo());
let licenses=`${APP_NAME} ${APP_VERSION} — runtime third-party software notices.\nThese licenses apply to software, not to user models. Original source notices remain applicable.\nDemo model: original procedural asset, CC0 1.0; https://creativecommons.org/publicdomain/zero/1.0/\n\n`;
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
await writeFile('dist/runtime-components.json',JSON.stringify({version:APP_VERSION,scope:'packages in the browser bundle; generated from esbuild inputs',components},null,2));
let development='Development-only tools; not included in the browser conversion bundle.\n';
for(const pkg of ['esbuild','gltf-validator']){const {manifest,text}=await noticesFor(pkg);development+=`\n--- ${pkg} ${manifest.version} (${manifest.license}) ---\n${text}\n`;}
await writeFile('dist/DEVELOPMENT-LICENSES.txt',development);
for(const lang of LOCALES){
  for(const [file,page]of Object.entries(getLegalPages(lang))){
    await writeFile('dist/'+legalFilenameForLang(file,lang),bustAssets(renderLegalPage(file,page,lang)));
  }
}
await writeFile('dist/_headers',`/*\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n`);
console.log('Built dist/ with locally bundled dependencies and original sample GLB.');
