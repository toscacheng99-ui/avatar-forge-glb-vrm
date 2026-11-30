import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {VRMLoaderPlugin} from '@pixiv/three-vrm';
import {parseGLB,inspect,autoMap,validateMap,REQUIRED,BONE_KEYS,LABELS,morphs,autoExpressions,EXPRESSION_LABELS,convert} from './core.mjs';
import {createDemo} from './demo.mjs';
import {POLICY_VERSION,CHOICES,BOOLEAN_RIGHTS,sourceNotices,validateRights} from './rights.mjs';

const $=id=>document.getElementById(id);
let current=null,map={},expressions={},result=null,revision=0,editVersion=0,busy=false,previewReady=false,activeVRM=null;
let renderer,scene,camera,controls,modelRoot,skeletonHelper,animationTest=false,clock;
const restQuaternions=new Map();

function status(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
function disposeObject(object){const geometries=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set();object?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){materials.add(m);for(const value of Object.values(m))if(value?.isTexture)textures.add(value);}if(o.skeleton)skeletons.add(o.skeleton);});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();for(const s of skeletons)s.dispose();}
function initViewer(){
  if(renderer)return;
  const container=$('viewer');
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{throw new Error('這個瀏覽器無法建立 WebGL 3D 預覽，請在有硬體加速的桌面瀏覽器重試。');}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  renderer.domElement.setAttribute('aria-label','可拖曳旋轉的 3D 模型預覽');container.append(renderer.domElement);
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(35,1,.001,10000);controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,1,0);
  scene.add(new THREE.HemisphereLight(0xecf6ff,0x728c91,3));const light=new THREE.DirectionalLight(0xfff5e7,3);light.position.set(3,5,5);scene.add(light);const fill=new THREE.DirectionalLight(0xc6f3ed,1.5);fill.position.set(-4,2,-3);scene.add(fill);
  const grid=new THREE.GridHelper(10,40,0xc3d3d4,0xdce6e7);grid.material.transparent=true;grid.material.opacity=.65;scene.add(grid);
  clock=new THREE.Clock();
  const resize=()=>{const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(container);resize();
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();previewReady=false;invalidate();status('3D 顯示資源不足。請重新整理頁面，或使用較小模型。',true);});
  renderer.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);if(activeVRM){if(animationTest){const a=Math.sin(performance.now()/650)*.28;activeVRM.humanoid.setNormalizedPose({leftUpperArm:{rotation:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,a)).toArray()},rightUpperArm:{rotation:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-a)).toArray()}});}activeVRM.update(dt);}controls.update();renderer.render(scene,camera);});
}
function frameModel(){if(!modelRoot)return;const box=new THREE.Box3().setFromObject(modelRoot),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());const vertical=Math.max(size.y,size.x/camera.aspect,.1);const distance=vertical/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*1.25;camera.position.set(center.x,center.y+.06*size.y,center.z+distance+size.z/2);camera.near=Math.max(distance/1000,.0001);camera.far=Math.max(distance*100,100);camera.updateProjectionMatrix();controls.target.copy(center);controls.minDistance=Math.max(distance/20,.001);controls.maxDistance=distance*15;controls.update();}
function showModel(gltf,vrm=false){
  initViewer();
  if(skeletonHelper){scene.remove(skeletonHelper);skeletonHelper.geometry.dispose();skeletonHelper.material.dispose();skeletonHelper=null;}
  if(modelRoot){scene.remove(modelRoot);disposeObject(modelRoot);}
  activeVRM=vrm?gltf.userData.vrm:null;animationTest=false;restQuaternions.clear();$('poseButton').textContent='測試抬手';
  modelRoot=new THREE.Group();modelRoot.add(gltf.scene);gltf.scene.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(gltf.scene);if(box.isEmpty()||!Number.isFinite(box.max.y))throw new Error('模型沒有可預覽的有效幾何資料。');const center=box.getCenter(new THREE.Vector3());modelRoot.position.set(-center.x,-box.min.y,-center.z);scene.add(modelRoot);modelRoot.updateMatrixWorld(true);
  skeletonHelper=new THREE.SkeletonHelper(gltf.scene);skeletonHelper.visible=false;scene.add(skeletonHelper);
  $('skeletonButton').textContent='顯示骨架';$('emptyState').hidden=true;$('viewerHint').hidden=false;$('skeletonButton').disabled=false;$('frameButton').disabled=false;$('viewMode').textContent=vrm?'VRM 1.0 輸出預覽':'GLB 原始模型';frameModel();
}
async function readScene(bytes,vrm=false){
  const manager=new THREE.LoadingManager();manager.setURLModifier(url=>{if(/^(blob:|data:)/i.test(url))return url;throw new Error('模型引用了外部資源。原型不會下載模型中的網址。');});
  const loader=new GLTFLoader(manager);if(vrm)loader.register(parser=>new VRMLoaderPlugin(parser));
  return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
}
function invalidate(){editVersion++;result=null;$('outputControls').hidden=true;if(animationTest&&activeVRM){activeVRM.humanoid.resetNormalizedPose();animationTest=false;$('poseButton').textContent='測試抬手';}updateControls();}
function licenseInputs(){
  const meta={name:$('modelName').value,authors:$('authors').value.split(/[,，]/).map(s=>s.trim()).filter(Boolean),copyrightInformation:$('copyrightInformation').value};
  for(const key of Object.keys(CHOICES))meta[key]=$(key).value;
  for(const key of BOOLEAN_RIGHTS)meta[key]=$(key).value===''?undefined:$(key).value==='true';
  if($('licenseUrl').value.trim())meta.otherLicenseUrl=$('licenseUrl').value.trim();
  const rights={role:$('rightsRole').value,basis:$('rightsBasis').value,authority:$('rightsAuthority').value,rightsConfirmed:$('rightsConfirmed').checked,originalTermsConfirmed:$('originalTermsConfirmed').checked,termsAccepted:$('termsAccepted').checked,policyVersion:POLICY_VERSION};
  return {meta,rights};
}
function showRightsRole(){
  const role=$('rightsRole').value;$('authorityField').hidden=role!=='authorized';
  $('rightsRoleHint').textContent=['user','unknown'].includes(role)?'目前只開放預覽與檢查。請先向權利人確認轉換及設定 VRM 條件的權限。':role==='authorized'?'請記錄授權依據。購買憑證或一般使用許可，不一定允許設定輸出條件。':'只有對全部素材有相應權限，才可設定輸出條件；工具不會驗證或授予權限。';
}
function resetRights(demo,json){
  for(const key of [...Object.keys(CHOICES),...BOOLEAN_RIGHTS])$(key).value='';
  for(const id of ['rightsConfirmed','originalTermsConfirmed','termsAccepted'])$(id).checked=false;
  $('rightsRole').value=demo?'authorized':'';$('rightsBasis').value=demo?'Avatar Forge 原創程序式範例；以 CC0 1.0 提供。原作說明：https://creativecommons.org/publicdomain/zero/1.0/':'';
  $('rightsAuthority').value=demo?'本站內建原創範例以 CC0 提供，依其條款可轉換並設定本次 VRM 使用條件；仍需自行閱讀確認。':'';
  $('copyrightInformation').value='';$('licenseUrl').value=demo?'https://creativecommons.org/publicdomain/zero/1.0/':'';
  if(demo){const values={avatarPermission:'everyone',commercialUsage:'corporation',modification:'allowModificationRedistribution',creditNotation:'unnecessary',allowRedistribution:'true',allowExcessivelyViolentUsage:'true',allowExcessivelySexualUsage:'true',allowPoliticalOrReligiousUsage:'true',allowAntisocialOrHateUsage:'true'};for(const [key,value]of Object.entries(values))$(key).value=value;}
  const notices=sourceNotices(json);$('sourceRights').textContent=notices.length?notices.map(n=>`${n.path}\n${n.text}`).join('\n\n'):'原檔未找到可辨識的權利文字；這不是無權利或可自由使用的證明。請自行查閱模型來源。';
  showRightsRole();
}
function updateControls(){
  const requiredCount=REQUIRED.filter(k=>Number.isInteger(map[k])).length;$('mappedBadge').textContent=`${requiredCount} / 15 必要`;
  const info=!!$('modelName').value.trim()&&!!$('authors').value.trim();
  const errors=current?[...inspect(current.parsed.json).errors,...validateMap(current.parsed.json,map)]:['沒有模型'];
  const {meta,rights}=licenseInputs(),rightsErrors=validateRights(meta,rights);
  $('convertButton').disabled=busy||!previewReady||!info||!$('poseConfirmed').checked||errors.length>0||rightsErrors.length>0;
  $('autoMapButton').disabled=!current||busy;
  $('exportHint').textContent=busy?'正在本機檢查模型…':!current?'載入模型後，完成必要對應、資訊、權利與姿勢確認即可轉換。':errors.length?`還有 ${errors.length} 項結構或骨架問題需要處理。`:!info?'請填寫模型名稱與原作者。':rightsErrors.length?rightsErrors[0]:!$('poseConfirmed').checked?'請先確認原模型姿勢、朝向與單位。':!previewReady?'3D 預覽尚未成功，暫停轉換。':'確認完成。可在本機建立 VRM；這不是網站驗證你已獲得授權。';
}
function renderReport(extra=[]){
  const target=$('report');target.replaceChildren();if(!current)return;
  const inspection=inspect(current.parsed.json),mapErrors=validateMap(current.parsed.json,map),items=[];
  if(!inspection.errors.length)items.push(['ok',`找到 ${inspection.joints.length} 個關節、${inspection.meshCount} 個已綁骨架網格。`]);
  if(!mapErrors.length)items.push(['ok','必要骨架已對應，未發現重複或父子階層錯誤。']);
  if(!morphs(current.parsed.json).length)items.push(['warn','模型沒有表情目標；輸出後不會新增眨眼或嘴型。']);
  for(const e of [...inspection.errors,...mapErrors])items.push(['error',e]);
  for(const w of inspection.warnings)items.push(['warn',w]);
  items.push(...extra);const list=document.createElement('ul');list.className='report-list';for(const [type,message]of items){const li=document.createElement('li');li.className=type;li.textContent=message;list.append(li);}target.append(list);
  $('checkBadge').textContent=inspection.errors.length+mapErrors.length?'需要確認':'骨架檢查通過';
}
function option(value,text){const o=document.createElement('option');o.value=value;o.textContent=text;return o;}
function renderBoneFields(){
  $('boneFields').replaceChildren();$('optionalFields').replaceChildren();if(!current)return;
  const json=current.parsed.json,joints=inspect(json).joints;
  for(const key of BONE_KEYS){const row=document.createElement('div');row.className='mapping-row';const label=document.createElement('label');label.htmlFor='bone-'+key;label.textContent=LABELS[key]+(REQUIRED.includes(key)?' *':'');const select=document.createElement('select');select.id='bone-'+key;select.append(option('','— 未指定 —'));for(const i of joints)select.append(option(String(i),`${i} · ${json.nodes[i].name??'未命名關節'}`));select.value=map[key]===undefined?'':String(map[key]);select.classList.toggle('missing',REQUIRED.includes(key)&&map[key]===undefined);select.addEventListener('change',()=>{if(select.value==='')delete map[key];else map[key]=Number(select.value);select.classList.toggle('missing',REQUIRED.includes(key)&&map[key]===undefined);invalidate();renderReport();status('骨架對應已更新。');});row.append(label,select);(REQUIRED.includes(key)?$('boneFields'):$('optionalFields')).append(row);}
}
function renderExpressions(){
  const target=$('expressionFields');target.replaceChildren();if(!current)return;const entries=morphs(current.parsed.json);$('expressionSummary').textContent=entries.length?`${entries.length} 個目標 · ${Object.keys(expressions).length} 組已對應`:'沒有表情目標（仍可轉換）';
  for(const [key,labelText]of Object.entries(EXPRESSION_LABELS)){const row=document.createElement('div');row.className='expression-row';const label=document.createElement('label');label.textContent=labelText;label.htmlFor='expression-'+key;const select=document.createElement('select');select.multiple=true;select.size=Math.min(Math.max(entries.length,2),4);select.id='expression-'+key;select.setAttribute('aria-label',labelText+'表情目標');if(!entries.length){select.append(option('','無可用目標'));select.disabled=true;}for(const entry of entries){const o=option(`${entry.node}:${entry.index}`,entry.label);o.selected=expressions[key]?.some(b=>b.node===entry.node&&b.index===entry.index)??false;select.append(o);}select.addEventListener('change',()=>{const binds=[...select.selectedOptions].filter(o=>o.value).map(o=>{const [node,index]=o.value.split(':').map(Number);return{node,index};});if(binds.length)expressions[key]=binds;else delete expressions[key];invalidate();$('expressionSummary').textContent=`${entries.length} 個目標 · ${Object.keys(expressions).length} 組已對應`;status('表情對應已更新。');});row.append(label,select);target.append(row);}
}
async function loadBytes(bytes,name,{demo=false}={}){
  const request=++revision;busy=true;previewReady=false;current=null;map={};expressions={};invalidate();$('fileBadge').textContent=name;status('正在本機讀取與檢查…');$('poseConfirmed').checked=false;
  resetRights(false,{});
  if(modelRoot){scene.remove(modelRoot);disposeObject(modelRoot);modelRoot=null;}
  if(skeletonHelper){scene.remove(skeletonHelper);skeletonHelper.geometry.dispose();skeletonHelper.material.dispose();skeletonHelper=null;}
  activeVRM=null;animationTest=false;$('emptyState').hidden=false;$('viewerHint').hidden=true;$('skeletonButton').disabled=true;$('frameButton').disabled=true;
  $('boneFields').replaceChildren();$('optionalFields').replaceChildren();$('expressionFields').replaceChildren();$('report').replaceChildren();
  for(const id of ['statJoints','statMeshes','statMorphs','statSize'])$(id).textContent='—';
  try{
    const parsed=parseGLB(bytes);current={parsed,name,size:bytes.length};const found=autoMap(parsed.json);map=found.map;expressions=autoExpressions(parsed.json);
    $('modelName').value=name.replace(/\.glb$/i,'');$('authors').value=demo?'Avatar Forge Demo':'';resetRights(demo,parsed.json);
    $('statJoints').textContent=inspect(parsed.json).joints.length;$('statMeshes').textContent=inspect(parsed.json).meshCount;$('statMorphs').textContent=morphs(parsed.json).length;$('statSize').textContent=(bytes.length/1024/1024).toFixed(2)+' MB';
    renderBoneFields();renderExpressions();renderReport();$('step2').classList.add('active');$('step3').classList.remove('active');
    const issues=inspect(parsed.json).errors;
    if(issues.length){status(issues.join('\n'),true);return;}
    const gltf=await readScene(bytes);if(request!==revision){disposeObject(gltf.scene);return;}showModel(gltf);previewReady=true;
    status(demo?'範例已載入。它是原創 T-pose 人形，可確認姿勢後直接測試轉換。':found.ambiguous.length?'模型已載入；有多個同名關節，請手動確認未指定的骨架。':'模型已載入。請確認骨架、原作者與姿勢。');
  }catch(e){if(request===revision)status(e.message??String(e),true);}finally{if(request===revision){busy=false;updateControls();}}
}
async function loadFile(file){if(!file)return;try{if(!/\.glb$/i.test(file.name))throw new Error('此原型只支援 .glb；請先將模型打包為 GLB。');if(file.size>100*1024*1024)throw new Error('檔案超過 100 MiB 上限。');await loadBytes(new Uint8Array(await file.arrayBuffer()),file.name);}catch(e){status(e.message,true);}}
$('fileInput').addEventListener('change',()=>{loadFile($('fileInput').files[0]);$('fileInput').value='';});
$('replaceButton').addEventListener('click',()=>$('fileInput').click());
$('demoButton').addEventListener('click',()=>loadBytes(createDemo(),'Forge-Robot.glb',{demo:true}));
const drop=$('viewer');drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('dragging');});drop.addEventListener('dragleave',()=>drop.classList.remove('dragging'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('dragging');loadFile(e.dataTransfer.files[0]);});
$('skeletonButton').addEventListener('click',()=>{if(skeletonHelper){skeletonHelper.visible=!skeletonHelper.visible;$('skeletonButton').textContent=skeletonHelper.visible?'隱藏骨架':'顯示骨架';}});
$('frameButton').addEventListener('click',frameModel);
$('autoMapButton').addEventListener('click',()=>{if(!current)return;map=autoMap(current.parsed.json).map;renderBoneFields();invalidate();renderReport();status('已依骨架名稱重新對應；請確認左右與階層。');});
for(const id of ['modelName','authors',...Object.keys(CHOICES),...BOOLEAN_RIGHTS,'licenseUrl','copyrightInformation','rightsRole','rightsBasis','rightsAuthority','rightsConfirmed','originalTermsConfirmed','termsAccepted','poseConfirmed'])$(id).addEventListener('input',()=>{if(!['rightsConfirmed','originalTermsConfirmed','termsAccepted','poseConfirmed'].includes(id)){$('rightsConfirmed').checked=false;$('originalTermsConfirmed').checked=false;}if(id==='rightsRole')showRightsRole();invalidate();});
$('convertButton').addEventListener('click',async()=>{
  if(!current||busy)return;busy=true;invalidate();status('正在建立 VRM，並用 VRM 載入器重新檢查…');const request=revision,version=editVersion;
  try{
    const {meta,rights}=licenseInputs();
    const output=convert(current.parsed,{map,expressions,meta,rights,poseConfirmed:$('poseConfirmed').checked});
    const gltf=await readScene(output.bytes,true);if(request!==revision||version!==editVersion){disposeObject(gltf.scene);if(request===revision)status('設定已變更，請重新建立 VRM。');return;}
    if(!gltf.userData.vrm)throw new Error('輸出未能被 VRM 載入器識別，已停止下載。');
    const missing=REQUIRED.filter(k=>!gltf.userData.vrm.humanoid.getRawBoneNode(k));if(missing.length)throw new Error('VRM 回讀缺少必要骨架：'+missing.join(', '));
    showModel(gltf,true);
    result={...output,report:{tool:'Avatar Forge 0.2.0',date:new Date().toISOString(),input:current.name,inputBytes:current.size,outputBytes:output.bytes.length,format:'VRM 1.0',humanBones:{...map},expressions:JSON.parse(JSON.stringify(expressions)),rightsDeclaration:{...rights,notVerifiedBySite:true,notSentToServer:true},originalNotices:sourceNotices(current.parsed.json),outputLicense:output.json.extensions.VRMC_vrm.meta,checks:['GLB 結構解析','必要骨架、唯一性與父子階層','VRM 載入器重新讀取'],warnings:output.warnings,notVerified:['模型權利與授權依據的真實性','第三方專利或其他智慧財產權自由實施','目標應用相容性','T-pose／朝向／公尺單位由使用者確認','新增嘴型、物理與姿勢修正未執行']}};
    $('outputControls').hidden=false;$('step3').classList.add('active');$('blinkButton').disabled=!expressions.blink;$('mouthButton').disabled=!expressions.aa;renderReport([['ok','已建立 VRM 1.0，通過 VRM 載入器回讀與必要骨架檢查。']]);status('已完成。請先測試動作與表情，再下載 VRM。');
  }catch(e){if(request===revision){result=null;$('outputControls').hidden=true;status('轉換未完成：'+(e.message??e),true);}}finally{if(request===revision){busy=false;updateControls();}}
});
$('poseButton').addEventListener('click',()=>{if(!activeVRM)return;animationTest=!animationTest;if(!animationTest)activeVRM.humanoid.resetNormalizedPose();$('poseButton').textContent=animationTest?'停止動作測試':'測試抬手';});
function testExpression(key){if(!activeVRM?.expressionManager)return;activeVRM.expressionManager.resetValues();activeVRM.expressionManager.setValue(key,1);const vrm=activeVRM;setTimeout(()=>{if(activeVRM===vrm)vrm.expressionManager.resetValues();},650);}
$('blinkButton').addEventListener('click',()=>testExpression('blink'));$('mouthButton').addEventListener('click',()=>testExpression('aa'));
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
$('downloadButton').addEventListener('click',()=>{if(result)download(result.bytes,current.name.replace(/\.glb$/i,'')+'.vrm','model/gltf-binary');});
$('reportButton').addEventListener('click',()=>{if(result)download(JSON.stringify(result.report,null,2),current.name.replace(/\.glb$/i,'')+'-report.json','application/json');});
window.addEventListener('unhandledrejection',e=>{status('處理發生問題：'+(e.reason?.message??e.reason),true);});
for(const key of [...Object.keys(CHOICES),...BOOLEAN_RIGHTS]){$(key).prepend(option('','— 請依原條款選擇 —'));$(key).value='';}
showRightsRole();updateControls();
