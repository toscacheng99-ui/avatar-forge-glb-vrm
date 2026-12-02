import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {VRMLoaderPlugin} from '@pixiv/three-vrm';
import {parseGLB,inspect,autoMap,validateMap,REQUIRED,BONE_KEYS,morphs,autoExpressions,convert} from './core.mjs';
import {createDemo} from './demo.mjs';
import {APP_NAME,APP_VERSION,EDITION_LABEL,LINKS,DONATE} from './config.mjs';
import {POLICY_VERSION,CHOICES,BOOLEAN_RIGHTS,sourceNotices,validateRights} from './rights.mjs';
import {LOCALES,t,getBoneLabels,getExpressionLabels} from './i18n.mjs';
import {legalFilenameForLang} from './legal-content.mjs';

const $=id=>document.getElementById(id);
const PRESET_KEY='avatarForgePresetV1';
const LANG_KEY='avatarForgeLang';
let currentLang=resolveInitialLang();
let current=null,map={},expressions={},result=null,revision=0,editVersion=0,busy=false,busyAction='reading',previewReady=false,activeVRM=null,sceneDimensions=null,isVrmView=false,darkStage=false;
let lastStatus={key:null,extra:'',error:false};
let renderer,scene,camera,controls,modelRoot,skeletonHelper,gridHelper,animationTest=false,clock;

function resolveInitialLang(){
  try{
    const qp=new URLSearchParams(location.search).get('lang');
    if(qp&&LOCALES.includes(qp))return qp;
    const htmlLang=document.documentElement.lang;
    if(htmlLang&&htmlLang!=='en'&&LOCALES.includes(htmlLang))return htmlLang;
    const saved=localStorage.getItem(LANG_KEY);
    if(saved&&LOCALES.includes(saved))return saved;
  }catch{}
  return 'en';
}
function tr(key,vars){return t(currentLang,key,vars);}
function status(message,error=false){lastStatus={key:null,extra:message,error};updateControls();}
function statusKey(key,error=false,extra=''){lastStatus={key,extra,error};updateControls();}

function disposeObject(object){const geometries=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set();object?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){materials.add(m);for(const value of Object.values(m))if(value?.isTexture)textures.add(value);}if(o.skeleton)skeletons.add(o.skeleton);});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();for(const s of skeletons)s.dispose();}
function updateStageTheme(){
  const viewer=$('viewer');
  viewer.classList.toggle('dark-stage',darkStage);
  $('stageThemeButton').textContent=tr(darkStage?'stageLightBtn':'stageDarkBtn');
  if(gridHelper&&scene){
    scene.remove(gridHelper);gridHelper.geometry.dispose();gridHelper.material.dispose();
    gridHelper=new THREE.GridHelper(10,40,darkStage?0x455a60:0xc3d3d4,darkStage?0x2d3b40:0xdce6e7);
    gridHelper.material.transparent=true;gridHelper.material.opacity=darkStage?0.5:0.65;
    scene.add(gridHelper);
  }
}
function initViewer(){
  if(renderer)return;
  const container=$('viewer');
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{throw new Error(tr('stWebglErr'));}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  renderer.domElement.setAttribute('aria-label',tr('viewTitle'));container.append(renderer.domElement);
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(35,1,.001,10000);controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,1,0);
  scene.add(new THREE.HemisphereLight(0xecf6ff,0x728c91,3));const light=new THREE.DirectionalLight(0xfff5e7,3);light.position.set(3,5,5);scene.add(light);const fill=new THREE.DirectionalLight(0xc6f3ed,1.5);fill.position.set(-4,2,-3);scene.add(fill);
  gridHelper=new THREE.GridHelper(10,40,darkStage?0x455a60:0xc3d3d4,darkStage?0x2d3b40:0xdce6e7);gridHelper.material.transparent=true;gridHelper.material.opacity=darkStage?0.5:0.65;scene.add(gridHelper);
  clock=new THREE.Clock();
  const resize=()=>{const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(container);resize();
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();previewReady=false;invalidate();statusKey('stWebglLost',true);});
  renderer.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);if(activeVRM){if(animationTest){const wave=0.55+Math.sin(performance.now()/450)*0.35;activeVRM.humanoid.setNormalizedPose({leftUpperArm:{rotation:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,wave)).toArray()},rightUpperArm:{rotation:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-wave)).toArray()}});}activeVRM.update(dt);}controls.update();renderer.render(scene,camera);});
}
function frameModel(){if(!modelRoot)return;const box=new THREE.Box3().setFromObject(modelRoot),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());const vertical=Math.max(size.y,size.x/camera.aspect,.1);const distance=vertical/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*1.25;camera.position.set(center.x,center.y+.06*size.y,center.z+distance+size.z/2);camera.near=Math.max(distance/1000,.0001);camera.far=Math.max(distance*100,100);camera.updateProjectionMatrix();controls.target.copy(center);controls.minDistance=Math.max(distance/20,.001);controls.maxDistance=distance*15;controls.update();}
function patchMToonMaterials(root){
  root.traverse(o=>{
    for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){
      if(typeof m.vertexShader==='string'&&!m.vertexShader.includes('vTangent')&&m.vertexShader.includes('transformedNormal')){
        m.vertexShader=m.vertexShader
          .replace(/#ifndef FLAT_SHADED\s+varying vec3 vNormal;\s+#endif/,'#include <normal_pars_vertex>')
          .replace(/#ifndef FLAT_SHADED[^\n]*\n\s*vNormal\s*=\s*normalize\(\s*transformedNormal\s*\);\s*\n\s*#endif/,'#include <normal_vertex>');
        m.needsUpdate=true;
      }
    }
  });
}
function showModel(gltf,vrm=false){
  initViewer();
  if(skeletonHelper){scene.remove(skeletonHelper);skeletonHelper.geometry.dispose();skeletonHelper.material.dispose();skeletonHelper=null;}
  if(modelRoot){scene.remove(modelRoot);disposeObject(modelRoot);}
  if(vrm)patchMToonMaterials(gltf.scene);
  isVrmView=vrm;activeVRM=vrm?gltf.userData.vrm:null;animationTest=false;$('poseButton').textContent=tr('testArmBtn');
  modelRoot=new THREE.Group();modelRoot.add(gltf.scene);gltf.scene.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(gltf.scene);if(box.isEmpty()||!Number.isFinite(box.max.y))throw new Error(tr('stNoGeom'));const size=box.getSize(new THREE.Vector3());sceneDimensions={width:size.x,height:size.y,depth:size.z,minY:box.min.y};const center=box.getCenter(new THREE.Vector3());modelRoot.position.set(-center.x,-box.min.y,-center.z);scene.add(modelRoot);modelRoot.updateMatrixWorld(true);
  skeletonHelper=new THREE.SkeletonHelper(gltf.scene);skeletonHelper.visible=false;scene.add(skeletonHelper);
  $('skeletonButton').textContent=tr('showSkeleton');$('emptyState').hidden=true;$('viewerHint').hidden=false;$('skeletonButton').disabled=false;$('frameButton').disabled=false;$('viewMode').textContent=tr(vrm?'viewModeVRM':'viewModeGLB');frameModel();
}
async function readScene(bytes,vrm=false){
  const manager=new THREE.LoadingManager();manager.setURLModifier(url=>{if(/^(blob:|data:)/i.test(url))return url;throw new Error(tr('stExternalRes'));});
  const loader=new GLTFLoader(manager);if(vrm)loader.register(parser=>new VRMLoaderPlugin(parser));
  return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
}
function invalidate(){editVersion++;result=null;lastStatus={key:null,extra:'',error:false};if(animationTest&&activeVRM){activeVRM.humanoid.resetNormalizedPose();animationTest=false;$('poseButton').textContent=tr('testArmBtn');}updateControls();}
function licenseInputs(){
  const meta={name:$('modelName').value,authors:$('authors').value.split(/[,，]/).map(s=>s.trim()).filter(Boolean),copyrightInformation:$('copyrightInformation').value};
  for(const key of Object.keys(CHOICES))meta[key]=$(key).value;
  for(const key of BOOLEAN_RIGHTS)meta[key]=$(key).value===''?undefined:$(key).value==='true';
  if($('licenseUrl').value.trim())meta.otherLicenseUrl=$('licenseUrl').value.trim();
  const rights={role:$('rightsRole').value,basis:$('rightsBasis').value,authority:$('rightsAuthority').value,rightsConfirmed:$('rightsConfirmed').checked,originalTermsConfirmed:$('originalTermsConfirmed').checked,termsAccepted:$('termsAccepted').checked,policyVersion:POLICY_VERSION};
  return {meta,rights};
}
function applyConditionTemplate(kind){
  const templates={
    personal:{avatarPermission:'onlyAuthor',commercialUsage:'personalNonProfit',modification:'prohibited',creditNotation:'required',allowRedistribution:'false',allowExcessivelyViolentUsage:'false',allowExcessivelySexualUsage:'false',allowPoliticalOrReligiousUsage:'false',allowAntisocialOrHateUsage:'false'},
    open:{avatarPermission:'everyone',commercialUsage:'personalNonProfit',modification:'allowModificationRedistribution',creditNotation:'required',allowRedistribution:'true',allowExcessivelyViolentUsage:'false',allowExcessivelySexualUsage:'false',allowPoliticalOrReligiousUsage:'false',allowAntisocialOrHateUsage:'false'}
  };
  const values=templates[kind];if(!values)return;
  for(const [key,value]of Object.entries(values))$(key).value=value;
  $('rightsConfirmed').checked=false;$('originalTermsConfirmed').checked=false;
  $('presetStatus').textContent=tr('presetTemplateApplied');
  invalidate();
}
function readSavedPreset(){try{const raw=localStorage.getItem(PRESET_KEY);return raw?JSON.parse(raw):null;}catch{return null;}}
function applySavedPresetIfPresent(){
  const preset=readSavedPreset();
  if(!preset)return false;
  if(preset.authors)$('authors').value=preset.authors;
  if(preset.copyrightInformation)$('copyrightInformation').value=preset.copyrightInformation;
  if(preset.licenseUrl)$('licenseUrl').value=preset.licenseUrl;
  for(const key of [...Object.keys(CHOICES),...BOOLEAN_RIGHTS])if(preset[key]!==undefined)$(key).value=String(preset[key]);
  if(preset.materialMode)$('materialMode').value=preset.materialMode;
  $('presetStatus').textContent=tr('presetApplied');
  return true;
}
function showRightsRole(){
  const role=$('rightsRole').value;$('authorityField').hidden=role!=='authorized';
  $('rightsRoleHint').textContent=['user','unknown'].includes(role)?tr('rightsRoleHintPreview'):role==='authorized'?tr('rightsRoleHintAuthorized'):role==='owner'?tr('rightsRoleHintOwner'):tr('rightsRoleHintDefault');
}
function resetRights(demo,json){
  for(const key of [...Object.keys(CHOICES),...BOOLEAN_RIGHTS])$(key).value='';
  for(const id of ['rightsConfirmed','originalTermsConfirmed','termsAccepted'])$(id).checked=false;
  $('rightsRole').value=demo?'authorized':'';$('rightsBasis').value=demo?'Avatar Forge procedural sample; licensed under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).':'';
  $('rightsAuthority').value=demo?'Built-in CC0 1.0 original sample permits conversion and VRM term selection.':'';
  $('copyrightInformation').value='';$('licenseUrl').value=demo?'https://creativecommons.org/publicdomain/zero/1.0/':'';
  $('presetStatus').textContent='';
  if(demo){const values={avatarPermission:'everyone',commercialUsage:'corporation',modification:'allowModificationRedistribution',creditNotation:'unnecessary',allowRedistribution:'true',allowExcessivelyViolentUsage:'true',allowExcessivelySexualUsage:'true',allowPoliticalOrReligiousUsage:'true',allowAntisocialOrHateUsage:'true'};for(const [key,value]of Object.entries(values))$(key).value=value;}
  const notices=sourceNotices(json);$('sourceRights').textContent=notices.length?notices.map(n=>`${n.path}\n${n.text}`).join('\n\n'):current?tr('sourceRightsNone'):tr('sourceRightsWaiting');
  showRightsRole();
}
function updateBoneSummary(){
  const requiredCount=REQUIRED.filter(k=>Number.isInteger(map[k])).length;
  $('mappedBadge').textContent=tr('mappedBadge',{count:requiredCount});
  if(!current){$('boneMappingSummary').textContent=tr('boneSummaryWaiting');$('boneMappingDetails').open=true;return;}
  const mapErrors=validateMap(current.parsed.json,map,currentLang);
  if(requiredCount===REQUIRED.length&&mapErrors.length===0){
    $('boneMappingSummary').textContent=tr('boneSummaryReady');
  }else{
    $('boneMappingSummary').textContent=tr('boneSummaryMissing',{count:requiredCount});
    $('boneMappingDetails').open=true;
  }
}
function updateControls(){
  updateBoneSummary();
  const inspection=current?inspect(current.parsed.json,currentLang):null;
  const mapErrors=current?validateMap(current.parsed.json,map,currentLang):[];
  const errors=[...(inspection?.errors??[]),...mapErrors];
  const {meta,rights}=licenseInputs(),rightsErrors=validateRights(meta,rights,currentLang);
  const noRig=!!inspection&&inspection.joints.length===0;
  const failed=lastStatus.error||errors.length>0||rightsErrors.length>0;
  $('convertButton').disabled=busy||!current||!previewReady||failed;
  $('convertButton').hidden=!!result&&!busy;
  $('outputControls').hidden=!result||busy;
  $('resultTools').hidden=!result||busy;
  $('regenerateButton').disabled=busy||!current;
  $('autoMapButton').disabled=!current||busy;
  const rawStatus=lastStatus.key?tr(lastStatus.key)+lastStatus.extra:lastStatus.extra;
  $('status').hidden=busy||!failed;
  $('status').classList.toggle('error',failed);
  $('status').textContent=noRig?tr('flowNoRig'):inspection?.errors[0]??(mapErrors.length?tr('flowMappingProblem'):rightsErrors[0]??(lastStatus.error?rawStatus:''));
  $('exportHint').textContent=busy?tr(busyAction==='converting'?'flowConverting':'flowReading'):result?tr('flowComplete',{size:(result.bytes.length/1024/1024).toFixed(2)}):noRig?tr('flowRigNext'):mapErrors.length?tr('flowMappingNext'):failed?tr('flowTryAgain'):!current?tr('hintNoModel'):!previewReady?tr('hintNoPreview'):tr('flowReady');
  $('showIssueDetails').hidden=busy||!failed||!current;
  $('showIssueDetails').textContent=tr(noRig?'flowRigHelp':mapErrors.length?'flowMappingHelp':'flowDetails');
  document.querySelector('.quick-bar').dataset.state=busy?'loading':result?'complete':failed?'error':current?'ready':'empty';
}
function renderReport(extra=[]){
  const target=$('report');target.replaceChildren();
  if(!current){$('checkBadge').textContent=tr('checkWaiting');$('unriggedGuide').hidden=true;return;}
  const inspection=inspect(current.parsed.json,currentLang),mapErrors=validateMap(current.parsed.json,map,currentLang),items=[];
  $('unriggedGuide').hidden=inspection.joints.length>0;
  if(!inspection.errors.length)items.push(['ok',tr('repJoints',{joints:inspection.joints.length,meshes:inspection.meshCount})]);
  if(sceneDimensions){
    items.push(['ok',tr('repBounds',{h:sceneDimensions.height.toFixed(3),w:sceneDimensions.width.toFixed(3),d:sceneDimensions.depth.toFixed(3),minY:sceneDimensions.minY.toFixed(3)})]);
    if(sceneDimensions.height>10||sceneDimensions.height<0.3)items.push(['warn',tr('repScaleWarn',{h:sceneDimensions.height.toFixed(2)})]);
  }
  if(!mapErrors.length)items.push(['ok',tr('repMapOk')]);
  if(!morphs(current.parsed.json).length)items.push(['warn',tr('repNoMorphs')]);
  for(const e of [...inspection.errors,...mapErrors])items.push(['error',e]);
  for(const w of inspection.warnings)items.push(['warn',w]);
  items.push(...extra);const list=document.createElement('ul');list.className='report-list';for(const [type,message]of items){const li=document.createElement('li');li.className=type;li.textContent=message;list.append(li);}target.append(list);
  $('checkBadge').textContent=tr(inspection.errors.length+mapErrors.length?'checkNeedsAttention':'checkPassed');
}
function option(value,text){const o=document.createElement('option');o.value=value;o.textContent=text;return o;}
function renderBoneFields(){
  $('boneFields').replaceChildren();$('optionalFields').replaceChildren();
  if(!current){const p=document.createElement('p');p.className='placeholder';p.textContent=tr('bonePlaceholder');$('boneFields').append(p);return;}
  const json=current.parsed.json,joints=inspect(json,currentLang).joints,labels=getBoneLabels(currentLang);
  for(const key of BONE_KEYS){const row=document.createElement('div');row.className='mapping-row';const label=document.createElement('label');label.htmlFor='bone-'+key;label.textContent=labels[key]+(REQUIRED.includes(key)?' *':'');const select=document.createElement('select');select.id='bone-'+key;select.append(option('',tr('unassignedOption')));for(const i of joints)select.append(option(String(i),`${i} · ${json.nodes[i].name??tr('unnamedJoint')}`));select.value=map[key]===undefined?'':String(map[key]);select.classList.toggle('missing',REQUIRED.includes(key)&&map[key]===undefined);select.addEventListener('change',()=>{if(select.value==='')delete map[key];else map[key]=Number(select.value);select.classList.toggle('missing',REQUIRED.includes(key)&&map[key]===undefined);invalidate();renderReport();statusKey('stBoneUpdated');});row.append(label,select);(REQUIRED.includes(key)?$('boneFields'):$('optionalFields')).append(row);}
}
function renderExpressions(){
  const target=$('expressionFields');target.replaceChildren();
  if(!current){$('expressionSummary').textContent=tr('exprSummaryWaiting');return;}
  const entries=morphs(current.parsed.json),exprLabels=getExpressionLabels(currentLang);
  $('expressionSummary').textContent=entries.length?tr('exprSummaryCount',{total:entries.length,mapped:Object.keys(expressions).length}):tr('exprSummaryEmpty');
  for(const [key,labelText]of Object.entries(exprLabels)){const row=document.createElement('div');row.className='expression-row';const label=document.createElement('label');label.textContent=labelText;label.htmlFor='expression-'+key;const select=document.createElement('select');select.multiple=true;select.size=Math.min(Math.max(entries.length,2),4);select.id='expression-'+key;select.setAttribute('aria-label',labelText);if(!entries.length){select.append(option('',tr('noMorphOption')));select.disabled=true;}for(const entry of entries){const o=option(`${entry.node}:${entry.index}`,entry.label);o.selected=expressions[key]?.some(b=>b.node===entry.node&&b.index===entry.index)??false;select.append(o);}select.addEventListener('change',()=>{const binds=[...select.selectedOptions].filter(o=>o.value).map(o=>{const [node,index]=o.value.split(':').map(Number);return{node,index};});if(binds.length)expressions[key]=binds;else delete expressions[key];invalidate();$('expressionSummary').textContent=tr('exprSummaryCount',{total:entries.length,mapped:Object.keys(expressions).length});statusKey('stExprUpdated');});row.append(label,select);target.append(row);}
}

function applyLanguage(lang,{persist=true,userTriggered=false}={}){
  currentLang=LOCALES.includes(lang)?lang:'en';
  if(persist){try{localStorage.setItem(LANG_KEY,currentLang);}catch{}}
  document.documentElement.lang=currentLang;
  const customHero=document.body.dataset.customHero==='1'&&!userTriggered;
  if(!customHero)document.title=tr('pageTitle');
  const desc=document.querySelector('meta[name="description"]');if(desc&&!customHero)desc.setAttribute('content',tr('pageDesc'));
  $('langSelect').value=currentLang;
  for(const el of document.querySelectorAll('[data-i18n]')){
    if(customHero&&el.id==='heroLede')continue;
    el.textContent=tr(el.dataset.i18n);
  }
  for(const el of document.querySelectorAll('[data-i18n-placeholder]')){
    el.setAttribute('placeholder',tr(el.dataset.i18nPlaceholder));
  }
  const hero=$('heroTitle');
  if(hero&&!customHero){
    const parts=tr('heroTitle').split('<br class="mobile-break">');
    hero.replaceChildren();
    parts.forEach((p,idx)=>{if(idx>0){const br=document.createElement('br');br.className='mobile-break';hero.append(br);}hero.append(document.createTextNode(p));});
  }
  for(const opt of document.querySelectorAll('option[data-opt-choose]'))opt.textContent=tr('optChoose');
  for(const a of document.querySelectorAll('a.legal-link[data-base]')){
    a.setAttribute('href','./'+legalFilenameForLang(a.dataset.base,currentLang));
  }
  const proUrl=LINKS.proLicense.includes('YOUR_GITHUB_USERNAME')?'./'+legalFilenameForLang('pro-license.html',currentLang):LINKS.proLicense;
  const sponsorUrl=LINKS.sponsor.includes('YOUR_GITHUB_USERNAME')?'./'+legalFilenameForLang('pro-license.html',currentLang):LINKS.sponsor;
  $('proLicenseLink').setAttribute('href',proUrl);
  $('sponsorLink').setAttribute('href',sponsorUrl);
  $('solanaAddressText').textContent=DONATE.solanaAddress;
  $('solanaPayLink').setAttribute('href',DONATE.solanaPayUri);
  $('solscanLink').setAttribute('href',DONATE.solscanUrl);
  for(const [id,url]of [['kofiLink',DONATE.kofiUrl],['bmacLink',DONATE.buyMeACoffeeUrl],['checkoutLink',DONATE.checkoutUrl]]){
    const el=$(id);if(!el)continue;
    if(url?.trim()){el.href=url.trim();el.hidden=false;}else{el.hidden=true;}
  }
  $('appVersionBadge').textContent=tr('editionLabel');
  if(!current){
    $('fileBadge').textContent=tr('fileBadgeEmpty');
    $('sourceRights').textContent=tr('sourceRightsWaiting');
    const rep=$('report');rep.replaceChildren();const p=document.createElement('p');p.className='muted';p.textContent=tr('reportPlaceholder');rep.append(p);
  }else if(!sourceNotices(current.parsed.json).length){
    $('sourceRights').textContent=tr('sourceRightsNone');
  }
  $('viewMode').textContent=tr(isVrmView?'viewModeVRM':'viewModeGLB');
  $('skeletonButton').textContent=tr(skeletonHelper?.visible?'hideSkeleton':'showSkeleton');
  $('poseButton').textContent=tr(animationTest?'stopArmBtn':'testArmBtn');
  updateStageTheme();
  if(lastStatus.key)statusKey(lastStatus.key,lastStatus.error,lastStatus.extra);
  showRightsRole();
  renderBoneFields();
  renderExpressions();
  renderReport(result?[['ok',tr('repBuiltOk')]]:[]);
  updateControls();
}

function beginLoad(name){
  const request=++revision;busy=true;busyAction='reading';previewReady=false;current=null;map={};expressions={};sceneDimensions=null;isVrmView=false;invalidate();$('fileBadge').textContent=name;$('poseConfirmed').checked=false;
  $('viewMode').textContent=tr('viewModeGLB');$('step2').classList.remove('active');$('step3').classList.remove('active');
  $('resultTools').open=false;$('diagnosticDetails').open=false;
  resetRights(false,{});$('unriggedGuide').hidden=true;
  if(modelRoot){scene.remove(modelRoot);disposeObject(modelRoot);modelRoot=null;}
  if(skeletonHelper){scene.remove(skeletonHelper);skeletonHelper.geometry.dispose();skeletonHelper.material.dispose();skeletonHelper=null;}
  activeVRM=null;animationTest=false;$('emptyState').hidden=false;$('viewerHint').hidden=true;$('skeletonButton').disabled=true;$('frameButton').disabled=true;
  $('boneFields').replaceChildren();$('optionalFields').replaceChildren();$('expressionFields').replaceChildren();$('report').replaceChildren();
  for(const id of ['statJoints','statMeshes','statMorphs','statSize'])$(id).textContent='—';
  statusKey('stReading');
  return request;
}
async function loadBytes(bytes,name,{demo=false,request=beginLoad(name)}={}){
  if(request!==revision)return;
  try{
    const parsed=parseGLB(bytes,currentLang),inspection=inspect(parsed.json,currentLang);current={parsed,name,size:bytes.length};const found=autoMap(parsed.json);map=found.map;expressions=autoExpressions(parsed.json);
    $('modelName').value=name.replace(/\.glb$/i,'');$('authors').value=demo?'Avatar Forge Demo':'';resetRights(demo,parsed.json);
    if(!demo)applySavedPresetIfPresent();
    $('promoteRootMesh').checked=inspection.nonRootSkinnedMeshCount>0;
    $('statJoints').textContent=inspection.joints.length;$('statMeshes').textContent=inspection.meshCount;$('statMorphs').textContent=morphs(parsed.json).length;$('statSize').textContent=(bytes.length/1024/1024).toFixed(2)+' MB';
    renderBoneFields();renderExpressions();renderReport();
    const requiredCount=REQUIRED.filter(k=>Number.isInteger(map[k])).length;
    const mapErrors=validateMap(parsed.json,map,currentLang);
    $('boneMappingDetails').open=!(requiredCount===REQUIRED.length&&mapErrors.length===0);
    $('step2').classList.add('active');$('step3').classList.remove('active');
    const issues=inspection.errors;
    if(issues.length){status(issues.join('\n'),true);return;}
    const gltf=await readScene(bytes);if(request!==revision){disposeObject(gltf.scene);return;}showModel(gltf);previewReady=true;renderReport();
    statusKey(demo?'stDemoLoaded':found.ambiguous.length?'stAmbiguous':'stLoaded');
  }catch(e){if(request===revision)status(e.message??String(e),true);}finally{if(request===revision){busy=false;updateControls();}}
}
async function loadFile(file){
  if(!file)return;
  const request=beginLoad(file.name);
  try{
    if(!/\.glb$/i.test(file.name))throw new Error(tr('stOnlyGlb'));
    if(file.size>100*1024*1024)throw new Error(tr('stOverLimit'));
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(request!==revision)return;
    await loadBytes(bytes,file.name,{request});
  }catch(e){if(request===revision){busy=false;status(e.message??String(e),true);}}
}
$('fileInput').addEventListener('change',()=>{loadFile($('fileInput').files[0]);$('fileInput').value='';});
for(const id of ['replaceButton','chooseFileButton','emptyChooseButton','chooseAnotherButton'])$(id).addEventListener('click',()=>$('fileInput').click());
$('showIssueDetails').addEventListener('click',()=>{
  const inspection=current?inspect(current.parsed.json,currentLang):null;
  if(inspection?.joints.length&&validateMap(current.parsed.json,map,currentLang).length){
    $('advancedSettings').open=true;$('boneMappingDetails').open=true;
    $('boneMappingDetails').scrollIntoView({behavior:'smooth',block:'center'});
  }else{
    $('diagnosticDetails').open=true;
    (inspection?.joints.length===0?$('unriggedGuide'):$('diagnosticDetails')).scrollIntoView({behavior:'smooth',block:'center'});
  }
});
$('demoButton').addEventListener('click',()=>loadBytes(createDemo(),'Forge-Robot.glb',{demo:true}));
const drop=$('viewer');drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('dragging');});drop.addEventListener('dragleave',()=>drop.classList.remove('dragging'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('dragging');loadFile(e.dataTransfer.files[0]);});
$('skeletonButton').addEventListener('click',()=>{if(skeletonHelper){skeletonHelper.visible=!skeletonHelper.visible;$('skeletonButton').textContent=tr(skeletonHelper.visible?'hideSkeleton':'showSkeleton');}});
$('frameButton').addEventListener('click',frameModel);
$('stageThemeButton').addEventListener('click',()=>{darkStage=!darkStage;updateStageTheme();});
$('autoMapButton').addEventListener('click',()=>{if(!current)return;map=autoMap(current.parsed.json).map;renderBoneFields();invalidate();renderReport();statusKey('stAutoMapped');});
for(const id of ['modelName','authors',...Object.keys(CHOICES),...BOOLEAN_RIGHTS,'licenseUrl','copyrightInformation','rightsRole','rightsBasis','rightsAuthority','rightsConfirmed','originalTermsConfirmed','termsAccepted','poseConfirmed','promoteRootMesh','materialMode'])$(id).addEventListener('input',()=>{if(!['rightsConfirmed','originalTermsConfirmed','termsAccepted','poseConfirmed','promoteRootMesh','materialMode'].includes(id)){$('rightsConfirmed').checked=false;$('originalTermsConfirmed').checked=false;}if(id==='rightsRole')showRightsRole();invalidate();});
$('templatePersonalBtn').addEventListener('click',()=>applyConditionTemplate('personal'));
$('templateOpenBtn').addEventListener('click',()=>applyConditionTemplate('open'));
$('savePresetButton').addEventListener('click',()=>{
  try{
    const data={authors:$('authors').value,copyrightInformation:$('copyrightInformation').value,licenseUrl:$('licenseUrl').value,materialMode:$('materialMode').value};
    for(const key of [...Object.keys(CHOICES),...BOOLEAN_RIGHTS])if($(key).value!=='')data[key]=$(key).value;
    localStorage.setItem(PRESET_KEY,JSON.stringify(data));
    $('presetStatus').textContent=tr('presetSaved');
  }catch{$('presetStatus').textContent=tr('presetSaveErr');}
});
$('clearPresetButton').addEventListener('click',()=>{
  try{localStorage.removeItem(PRESET_KEY);$('presetStatus').textContent=tr('presetCleared');}catch{}
});
$('dismissBannerButton').addEventListener('click',()=>{$('winrarBanner').hidden=true;});
$('copySolanaBtn').addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText(DONATE.solanaAddress);
    $('copySolanaBtn').textContent=tr('copiedBtn');
    setTimeout(()=>{if($('copySolanaBtn'))$('copySolanaBtn').textContent=tr('copyAddressBtn');},1800);
  }catch{
    window.prompt(tr('copyAddressBtn'),DONATE.solanaAddress);
  }
});
$('langSelect').addEventListener('change',()=>applyLanguage($('langSelect').value,{persist:true,userTriggered:true}));

$('regenerateButton').addEventListener('click',()=>$('convertButton').click());
$('convertButton').addEventListener('click',async()=>{
  if(!current||busy)return;busy=true;busyAction='converting';invalidate();statusKey('stConverting');const request=revision,version=editVersion;
  try{
    const {meta,rights}=licenseInputs();
    const promoteSkinnedMeshToRoot=$('promoteRootMesh').checked;
    const materialMode=$('materialMode').value;
    const output=convert(current.parsed,{map,expressions,meta,rights,poseConfirmed:true,promoteSkinnedMeshToRoot,materialMode,lang:currentLang});
    const gltf=await readScene(output.bytes,true);if(request!==revision||version!==editVersion){disposeObject(gltf.scene);if(request===revision)statusKey('stChanged');return;}
    if(!gltf.userData.vrm)throw new Error(tr('stVrmUnrecognized'));
    const missing=REQUIRED.filter(k=>!gltf.userData.vrm.humanoid.getRawBoneNode(k));if(missing.length)throw new Error(tr('stVrmMissingBones')+missing.join(', '));
    showModel(gltf,true);
    result={...output,report:{tool:`${APP_NAME} ${APP_VERSION}`,date:new Date().toISOString(),language:currentLang,input:current.name,inputBytes:current.size,outputBytes:output.bytes.length,format:'VRM 1.0',options:{promoteSkinnedMeshToRoot,materialMode},humanBones:{...map},expressions:JSON.parse(JSON.stringify(expressions)),rightsDeclaration:{...rights,notVerifiedBySite:true,notSentToServer:true},originalNotices:sourceNotices(current.parsed.json),outputLicense:output.json.extensions.VRMC_vrm.meta,checks:['GLB structure','Humanoid bones & hierarchy','VRM 1.0 reload'],warnings:output.warnings,notVerified:['Model rights & authority accuracy','Third-party patent / FTO clearance','Target app compatibility','T-pose / +Z orientation / meter scale (user confirmed)','No synthesized lip-sync, physics, or pose baking']}};
    $('outputControls').hidden=false;$('step3').classList.add('active');$('blinkButton').disabled=!expressions.blink;$('mouthButton').disabled=!expressions.aa;renderReport([['ok',tr('repBuiltOk')]]);statusKey('stConverted');
  }catch(e){if(request===revision){result=null;$('outputControls').hidden=true;if($('termsDetails'))$('termsDetails').open=true;statusKey('stConvertFail',true,e.message??e);}}finally{if(request===revision){busy=false;updateControls();}}
});
$('poseButton').addEventListener('click',()=>{if(!activeVRM)return;animationTest=!animationTest;if(!animationTest)activeVRM.humanoid.resetNormalizedPose();$('poseButton').textContent=tr(animationTest?'stopArmBtn':'testArmBtn');});
function testExpression(key){if(!activeVRM?.expressionManager)return;activeVRM.expressionManager.resetValues();activeVRM.expressionManager.setValue(key,1);const vrm=activeVRM;setTimeout(()=>{if(activeVRM===vrm)vrm.expressionManager.resetValues();},650);}
$('blinkButton').addEventListener('click',()=>testExpression('blink'));$('mouthButton').addEventListener('click',()=>testExpression('aa'));
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
$('downloadButton').addEventListener('click',()=>{if(result)download(result.bytes,current.name.replace(/\.glb$/i,'')+'.vrm','model/gltf-binary');});
$('reportButton').addEventListener('click',()=>{if(result)download(JSON.stringify(result.report,null,2),current.name.replace(/\.glb$/i,'')+'-report.json','application/json');});
window.addEventListener('unhandledrejection',e=>{statusKey('stUnhandled',true,e.reason?.message??e.reason);});
for(const key of [...Object.keys(CHOICES),...BOOLEAN_RIGHTS]){const o=option('',tr('optChoose'));o.dataset.optChoose='1';$(key).prepend(o);$(key).value='';}
applyLanguage(currentLang,{persist:false});
