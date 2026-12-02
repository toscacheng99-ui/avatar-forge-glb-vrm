import {SITE_URL} from './config.mjs';
import {LOCALES,t} from './i18n.mjs';

export const SEO_PAGES=[
  {
    file:'meshy-to-vrm.html',
    title:'Meshy AI GLB to VRM 1.0 Converter · Free & Local | PureLoom',
    description:'Convert rigged Meshy AI GLB models to VRM 1.0 directly in your browser. Zero uploads, auto-rig guidance for unrigged exports, and optional MToon shading.',
    h1:'Convert Meshy AI GLB to VRM 1.0 locally.',
    lede:'Drop your rigged Meshy GLB to map humanoid bones, switch to MToon shading, and export VRM 1.0 without uploading your character.',
    contextTitle:'Converting Meshy AI Models to VRM 1.0',
    contextIntro:'Meshy AI exports either unrigged static GLB meshes or rigged humanoid GLBs. PureLoom checks your file inside your browser and keeps your assets private.',
    faqs:[
      {q:'Why does my Meshy GLB show "No skeleton detected"?',a:'Static Meshy image-to-3D or text-to-3D downloads do not contain humanoid bones. Rig the GLB first in Mixamo, AccuRIG, or Blender, then drop it back here.'},
      {q:'Can I add anime cel-shading to Meshy PBR textures?',a:'Yes. Under Conversion & Material Options, select "Apply VRM 1.0 MToon toon shader" while keeping your original base color textures.'}
    ]
  },
  {
    file:'mixamo-to-vrm.html',
    title:'Mixamo GLB to VRM 1.0 Converter · Free & Browser-Based | PureLoom',
    description:'Turn Mixamo-rigged humanoid GLB avatars into VRM 1.0 for VSeeFace, Warudo, and VR apps. Auto-maps mixamorig bones and fixes hierarchy warnings locally.',
    h1:'Convert Mixamo rigged GLB to VRM 1.0.',
    lede:'Automatically maps mixamorig humanoid bones, resolves Armature non-root mesh warnings, and exports validated VRM 1.0 files locally.',
    contextTitle:'Preparing Mixamo Avatars for VRM Software',
    contextIntro:'Mixamo rigs exported through Blender often wrap the skinned mesh inside an Armature parent node, triggering NODE_SKINNED_MESH_NON_ROOT warnings in strict validators.',
    faqs:[
      {q:'Does PureLoom recognize mixamorig:Hips and finger bones?',a:'Yes. Common mixamorig bone prefixes are automatically matched to all 15 required VRM humanoid bones and optional finger joints.'},
      {q:'What happens to Running / Walking animations inside my GLB?',a:'Original glTF animation tracks and binary geometry are preserved verbatim (not converted to VRMA).'}
    ]
  },
  {
    file:'blender-to-vrm.html',
    title:'Blender GLB to VRM 1.0 Converter · Fix Hierarchy & Export | PureLoom',
    description:'Convert Blender-exported rigged GLB models to VRM 1.0 in your browser. Fixes NODE_SKINNED_MESH_NON_ROOT hierarchy warnings without modifying geometry.',
    h1:'Convert Blender GLB to VRM 1.0 cleanly.',
    lede:'Detects and promotes non-root skinned meshes exported from Blender, preserves UV textures and weights, and validates VRM 1.0 output locally.',
    contextTitle:'Tips for Exporting Rigged GLB from Blender',
    contextIntro:'For clean VRM 1.0 output, export your character in T-pose, upright, facing +Z, scaled in meters, and without Draco or KTX2 compression.',
    faqs:[
      {q:'How does the root-mesh hierarchy fix work?',a:'When enabled, PureLoom moves non-joint skinned mesh nodes to the scene root while keeping every vertex buffer, inverse bind matrix, and node index intact.'},
      {q:'Are embedded Blender textures kept?',a:'Yes. All embedded PNG/JPEG textures remain inside the binary GLB/VRM buffer without external network requests.'}
    ]
  },
  {
    file:'vrm-inspector.html',
    title:'Free Online GLB & VRM Bone Inspector · Local 3D Viewer | PureLoom',
    description:'Inspect GLB humanoid skeleton hierarchy, bounding box meter scale, morph targets, and embedded copyright notices privately in your browser.',
    h1:'Inspect GLB skeleton, scale & blendshapes locally.',
    lede:'Preview your 3D character on light or dark stage backgrounds, verify all 15 required humanoid bones, and check scale before exporting VRM 1.0.',
    contextTitle:'What This Browser Inspector Checks',
    contextIntro:'Before loading a model into VSeeFace, Warudo, or Unity, you can verify structural integrity, bone parent-child hierarchy, and embedded license notices without uploading files.',
    faqs:[
      {q:'Are my 3D files uploaded during inspection?',a:'Never. Parsing, bounding box measurement, and WebGL rendering happen 100% locally inside your browser tab.'},
      {q:'Can I check whether my model is meter-scaled?',a:'Yes. Model Diagnostics measures actual height, width, and depth in model units and alerts you if the mesh appears exported in centimeters.'}
    ]
  }
];

function escapeHtml(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

export function indexFilenameForLang(lang='en'){
  return lang==='en'?'index.html':`index.${lang}.html`;
}

export function buildHreflangTags(currentFile){
  const base=SITE_URL.replace(/\/+$/,'');
  if(SEO_PAGES.some(p=>p.file===currentFile)){
    return `<link rel="canonical" href="${base}/${currentFile}">`;
  }
  const links=LOCALES.map(l=>`<link rel="alternate" hreflang="${l}" href="${base}/${indexFilenameForLang(l)}">`);
  links.push(`<link rel="alternate" hreflang="x-default" href="${base}/index.html">`);
  links.push(`<link rel="canonical" href="${base}/${currentFile}">`);
  return links.join('');
}

export function renderLocalizedIndexHtml(baseHtml,lang='en'){
  const file=indexFilenameForLang(lang);
  const title=escapeHtml(t(lang,'pageTitle'));
  const desc=escapeHtml(t(lang,'pageDesc'));
  return baseHtml
    .replace('<html lang="en">',`<html lang="${lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/,`<title>${title}</title>${buildHreflangTags(file)}`)
    .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${desc}">`)
    .replace('<!-- SEO_CONTEXT_SLOT -->','');
}

export function renderSeoPageHtml(baseHtml,page){
  const escTitle=escapeHtml(page.title);
  const escDesc=escapeHtml(page.description);
  const contextHtml=`<section class="seo-context"><h2>${escapeHtml(page.contextTitle)}</h2><p>${escapeHtml(page.contextIntro)}</p><div class="seo-faq">${page.faqs.map(f=>`<div><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`).join('')}</div></section>`;
  return baseHtml
    .replace('<body>','<body data-custom-hero="1">')
    .replace(/<title>[\s\S]*?<\/title>/,`<title>${escTitle}</title>${buildHreflangTags(page.file)}`)
    .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${escDesc}">`)
    .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${escTitle}">`)
    .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${escDesc}">`)
    .replace(/<h1 id="heroTitle">[\s\S]*?<\/h1>/,`<h1 id="heroTitle">${escapeHtml(page.h1)}</h1>`)
    .replace(/<p class="lede" id="heroLede"[^>]*>[\s\S]*?<\/p>/,`<p class="lede" id="heroLede" data-i18n="heroLede">${escapeHtml(page.lede)}</p>`)
    .replace('<!-- SEO_CONTEXT_SLOT -->',contextHtml);
}

export function buildSitemapXml(){
  const base=SITE_URL.replace(/\/+$/,'');
  const urls=[
    ...LOCALES.map(l=>`${base}/${indexFilenameForLang(l)}`),
    ...SEO_PAGES.map(p=>`${base}/${p.file}`),
    ...LOCALES.map(l=>`${base}/about${l==='en'?'':'.'+l}.html`),
    `${base}/terms.html`,
    `${base}/privacy.html`,
    `${base}/licenses.html`,
    `${base}/format-rights.html`,
    `${base}/pro-license.html`
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`  <url><loc>${escapeHtml(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
}
