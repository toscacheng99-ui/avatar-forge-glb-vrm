import {validateRights,buildLicenseMeta} from './rights.mjs';
import {APP_NAME,APP_VERSION} from './config.mjs';
import {t,getBoneLabels,getExpressionLabels} from './i18n.mjs';
// GLB editing deliberately preserves original node/accessor/buffer indices.
export const MAX_BYTES = 100 * 1024 * 1024;
export const REQUIRED = ['hips','spine','head','leftUpperArm','leftLowerArm','leftHand','rightUpperArm','rightLowerArm','rightHand','leftUpperLeg','leftLowerLeg','leftFoot','rightUpperLeg','rightLowerLeg','rightFoot'];
export const LABELS = getBoneLabels('en');
export const BONE_KEYS = Object.keys(LABELS);
const normalize = s => String(s??'').toLowerCase().replace(/^.*[:|]/,'').replace(/^mixamorig\d*/,'').replace(/^j_bip_/,'').replace(/[^a-z0-9]/g,'');
function aliases(key) {
  const side = key.startsWith('left')?'left':key.startsWith('right')?'right':'';
  const short=side==='left'?'l':'r';
  const part=side?key.slice(side.length):key;
  const stems={hips:['hips','pelvis'],spine:['spine','spine0','spine01'],chest:['chest','spine1','spine02'],upperChest:['upperchest','spine2','spine03'],neck:['neck','neck1'],head:['head'],UpperArm:['upperarm','arm'],LowerArm:['lowerarm','forearm'],Hand:['hand','wrist'],UpperLeg:['upperleg','upleg','thigh'],LowerLeg:['lowerleg','leg','calf','shin'],Foot:['foot','ankle'],Toes:['toes','toe','toebase'],Shoulder:['shoulder','clavicle'],Eye:['eye'],jaw:['jaw']};
  if(!side) return stems[key]??[key.toLowerCase()];
  const names=[];
  for(const stem of stems[part]??[part.toLowerCase()]) names.push(side+stem,short+stem,stem+short,stem+side);
  const f=part.match(/^(Thumb|Index|Middle|Ring|Little)(Metacarpal|Proximal|Intermediate|Distal)$/);
  if(f) {
    const n=f[1]==='Thumb'?({Metacarpal:1,Proximal:2,Distal:3}[f[2]]):({Proximal:1,Intermediate:2,Distal:3}[f[2]]);
    for(const fn of f[1]==='Little'?['little','pinky']:[f[1].toLowerCase()]) names.push(side+'hand'+fn+n,side+fn+n,short+fn+n,fn+n+short);
  }
  return names;
}
export function parseGLB(input,lang='en') {
  const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
  if(bytes.byteLength>MAX_BYTES) throw new Error(t(lang,'errMaxBytes'));
  if(bytes.byteLength<20) throw new Error(t(lang,'errTooShort'));
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(v.getUint32(0,true)!==0x46546c67 || v.getUint32(4,true)!==2) throw new Error(t(lang,'errNotGlb'));
  if(v.getUint32(8,true)!==bytes.byteLength) throw new Error(t(lang,'errLengthMismatch'));
  const chunks=[]; let pos=12,json;
  while(pos<bytes.byteLength) {
    if(pos+8>bytes.byteLength) throw new Error(t(lang,'errChunkHeader'));
    const size=v.getUint32(pos,true),type=v.getUint32(pos+4,true);pos+=8;
    if(size%4 || pos+size>bytes.byteLength) throw new Error(t(lang,'errChunkSize'));
    const data=bytes.slice(pos,pos+size);
    if(type===0x4e4f534a) {
      if(json || chunks.length) throw new Error(t(lang,'errJsonOrder'));
      try {json=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data).trim());}catch{throw new Error(t(lang,'errJsonParse'));}
    }
    chunks.push({type,data});pos+=size;
  }
  if(!json || json.asset?.version!=='2.0') throw new Error(t(lang,'errNotGltf2'));
  if((json.nodes?.length??0)>20000) throw new Error(t(lang,'errTooManyNodes'));
  return {json,chunks};
}
export function writeGLB(json,chunks=[]) {
  const raw=new TextEncoder().encode(JSON.stringify(json));
  const jsonData=new Uint8Array(Math.ceil(raw.length/4)*4);jsonData.fill(32);jsonData.set(raw);
  const all=[{type:0x4e4f534a,data:jsonData},...chunks.filter(c=>c.type!==0x4e4f534a)];
  const out=new Uint8Array(12+all.reduce((s,c)=>s+8+c.data.length,0)),v=new DataView(out.buffer);
  v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,out.length,true);
  let p=12;for(const c of all){v.setUint32(p,c.data.length,true);v.setUint32(p+4,c.type,true);out.set(c.data,p+8);p+=8+c.data.length;}
  return out;
}
export function graph(json,lang='en') {
  const nodes=json.nodes??[],parents=new Map();
  for(let i=0;i<nodes.length;i++) for(const c of nodes[i].children??[]) {
    if(!Number.isInteger(c)||!nodes[c]||c===i||parents.has(c)) throw new Error(t(lang,'errInvalidNodeGraph'));parents.set(c,i);
  }
  for(let i=0;i<nodes.length;i++){let c=i;const seen=new Set();while(parents.has(c)){if(seen.has(c))throw new Error(t(lang,'errCycle'));seen.add(c);c=parents.get(c);}}
  return parents;
}
export function inspect(json,lang='en') {
  const errors=[],warnings=[];let parents=null;
  try {parents=graph(json,lang);}catch(e){errors.push(e.message);}
  if(json.extensions?.VRMC_vrm||json.extensions?.VRM) errors.push(t(lang,'errAlreadyVrm'));
  const meshNodes=[],meshNodeIndices=[];
  (json.nodes??[]).forEach((n,i)=>{if(n.skin!==undefined&&n.mesh!==undefined){meshNodes.push(n);meshNodeIndices.push(i);}});
  if(!meshNodes.length)errors.push(t(lang,'errNoRig'));
  for(const n of meshNodes) if(!json.skins?.[n.skin]||!json.meshes?.[n.mesh])errors.push(t(lang,'errBadSkinOrMesh'));
  const jointSet=new Set(meshNodes.flatMap(n=>json.skins?.[n.skin]?.joints??[]));
  for(const j of jointSet)if(!Number.isInteger(j)||!json.nodes?.[j])errors.push(t(lang,'errBadJoint'));
  const nonRootSkinnedMeshCount=parents?meshNodeIndices.filter(i=>parents.has(i)&&!jointSet.has(i)).length:0;
  if(nonRootSkinnedMeshCount>0)warnings.push(t(lang,'warnNonRoot'));
  const ext=new Set([...(json.extensionsUsed??[]),...(json.extensionsRequired??[])]);
  for(const e of ['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_texture_basisu'])if(ext.has(e))errors.push(t(lang,'errCompression',{ext:e}));
  for(const collection of ['images','buffers'])for(const item of json[collection]??[])if(item.uri&&!/^data:/i.test(item.uri))errors.push(t(lang,'errExternal'));
  if((json.buffers??[]).length>1)errors.push(t(lang,'errMultiBuffer'));
  if((json.animations??[]).length)warnings.push(t(lang,'warnAnim'));
  warnings.push(t(lang,'warnPreserve'));
  return {errors:[...new Set(errors)],warnings,joints:[...jointSet],meshCount:meshNodes.length,textureCount:json.images?.length??0,nonRootSkinnedMeshCount};
}
export function autoMap(json) {
  const {joints}=inspect(json),map={},ambiguous=[],used=new Set();
  for(const key of BONE_KEYS){const a=aliases(key),matches=joints.filter(i=>a.includes(normalize(json.nodes[i]?.name))&&!used.has(i));if(matches.length===1){map[key]=matches[0];used.add(matches[0]);}else if(matches.length>1)ambiguous.push(key);}
  return {map,ambiguous};
}
const expectedParents={spine:'hips',chest:'spine',upperChest:'chest',neck:'upperChest',head:'neck',leftShoulder:'upperChest',rightShoulder:'upperChest',leftUpperArm:'leftShoulder',rightUpperArm:'rightShoulder',leftLowerArm:'leftUpperArm',rightLowerArm:'rightUpperArm',leftHand:'leftLowerArm',rightHand:'rightLowerArm',leftUpperLeg:'hips',rightUpperLeg:'hips',leftLowerLeg:'leftUpperLeg',rightLowerLeg:'rightUpperLeg',leftFoot:'leftLowerLeg',rightFoot:'rightLowerLeg',leftToes:'leftFoot',rightToes:'rightFoot',leftEye:'head',rightEye:'head',jaw:'head'};
for(const side of ['left','right'])for(const finger of ['Thumb','Index','Middle','Ring','Little']){
  const parts=finger==='Thumb'?['Metacarpal','Proximal','Distal']:['Proximal','Intermediate','Distal'];
  parts.forEach((part,i)=>expectedParents[side+finger+part]=i?side+finger+parts[i-1]:side+'Hand');
}
export function validateMap(json,map,lang='en') {
  const errors=[],used=new Map(),jointSet=new Set(inspect(json,lang).joints),labels=getBoneLabels(lang);let parents;
  try{parents=graph(json,lang);}catch(e){return[e.message];}
  for(const key of REQUIRED)if(!Number.isInteger(map[key]))errors.push(t(lang,'errMissingBone',{label:labels[key],key}));
  if(map.upperChest!==undefined && map.chest===undefined)errors.push(t(lang,'errUpperChestNeedsChest'));
  for(const [key,i]of Object.entries(map)){
    const label=labels[key]??key;
    if(!BONE_KEYS.includes(key)||!jointSet.has(i)){errors.push(t(lang,'errInvalidJoint',{label}));continue;}
    if(used.has(i))errors.push(t(lang,'errDupBone',{label,other:labels[used.get(i)]}));used.set(i,key);
    let parentKey=expectedParents[key];while(parentKey&&map[parentKey]===undefined)parentKey=expectedParents[parentKey];
    if(parentKey){let p=parents.get(i),found=false;while(p!==undefined){if(p===map[parentKey])found=true;p=parents.get(p);}if(!found)errors.push(t(lang,'errAncestry',{label,parent:labels[parentKey]}));}
    let cursor=i;
    while(cursor!==undefined){const n=json.nodes[cursor];if(n.scale?.some(v=>!Number.isFinite(v)||v<=0))errors.push(t(lang,'errBadScale',{label}));
      if(n.matrix){const m=n.matrix,det=m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5]);if(!Number.isFinite(det)||det<=0)errors.push(t(lang,'errBadMatrix',{label}));}
      cursor=parents.get(cursor);
    }
  }
  return [...new Set(errors)];
}
export function morphs(json) {
  const entries=[];
  (json.nodes??[]).forEach((node,ni)=>{if(node.mesh===undefined)return;const mesh=json.meshes?.[node.mesh];let count=0;for(const p of mesh?.primitives??[])count=Math.max(count,p.targets?.length??0);for(let i=0;i<count;i++)entries.push({node:ni,index:i,name:mesh.extras?.targetNames?.[i]??`Target ${i+1}`,label:`${node.name??'Mesh '+ni} / ${mesh.extras?.targetNames?.[i]??'Target '+i}`});});
  return entries;
}
export const EXPRESSION_LABELS=getExpressionLabels('en');
export function autoExpressions(json){
  const entries=morphs(json),result={};const names={blink:['blink','eyesclosed','fclallclose'],aa:['aa','a','visemeaa','mouthopen','jawopen','fclmthaa'],ih:['ih','i','visemeih','fclmthi'],ou:['ou','u','visemeou','fclmthu'],ee:['ee','e','visemee','fclmthe'],oh:['oh','o','visemeoh','fclmtho'],happy:['happy','joy'],angry:['angry'],sad:['sad','sorrow'],relaxed:['relaxed','fun'],surprised:['surprised','surprise']};
  for(const [key,a]of Object.entries(names)){const match=entries.filter(e=>a.includes(normalize(e.name)));if(match.length)result[key]=match.map(e=>({node:e.node,index:e.index}));}
  if(!result.blink){const pair=entries.filter(e=>['eyeblinkleft','eyeblinkright','blinkleft','blinkright'].includes(normalize(e.name)));if(pair.length>=2)result.blink=pair.map(e=>({node:e.node,index:e.index}));}
  return result;
}
function promoteSkinnedMeshesToRoot(json,warnings,lang){
  const parents=graph(json,lang),nodes=json.nodes??[];
  const meshIndices=[];nodes.forEach((n,i)=>{if(n.skin!==undefined&&n.mesh!==undefined)meshIndices.push(i);});
  const jointSet=new Set(meshIndices.flatMap(i=>json.skins?.[nodes[i].skin]?.joints??[]));
  let moved=0;
  for(const ni of meshIndices){
    if(!parents.has(ni))continue;
    if(jointSet.has(ni)){warnings.push(t(lang,'warnSkinnedJoint'));continue;}
    let root=ni;while(parents.has(root))root=parents.get(root);
    const parentIdx=parents.get(ni),parentNode=nodes[parentIdx];
    parentNode.children=(parentNode.children??[]).filter(c=>c!==ni);
    if(!parentNode.children.length)delete parentNode.children;
    const targetScene=(json.scenes??[]).find(s=>s.nodes?.includes(root))??json.scenes?.[json.scene??0];
    if(targetScene){targetScene.nodes??=[];if(!targetScene.nodes.includes(ni))targetScene.nodes.push(ni);}
    moved++;
  }
  return moved;
}
function applyMToonMaterials(json){
  if(!json.materials?.length)return 0;
  let updated=0;
  for(const mat of json.materials){
    mat.extensions??={};
    if(mat.extensions.VRMC_materials_mtoon)continue;
    const bc=mat.pbrMetallicRoughness?.baseColorFactor??[1,1,1,1];
    const shadeColorFactor=[bc[0]*0.72,bc[1]*0.72,bc[2]*0.78].map(v=>Math.max(0,Math.min(1,Number(v.toFixed(4)))));
    const mtoon={specVersion:'1.0',shadeColorFactor,shadingToonyFactor:0.65,shadingShiftFactor:0,giEqualizationFactor:0.35,outlineWidthMode:'none'};
    const tex=mat.pbrMetallicRoughness?.baseColorTexture;
    if(tex&&Number.isInteger(tex.index))mtoon.shadeMultiplyTexture=tex.texCoord!==undefined?{index:tex.index,texCoord:tex.texCoord}:{index:tex.index};
    mat.extensions.VRMC_materials_mtoon=mtoon;
    updated++;
  }
  if(updated)json.extensionsUsed=[...new Set([...(json.extensionsUsed??[]),'VRMC_materials_mtoon'])];
  return updated;
}
export function convert(parsed,{map,expressions={},meta,rights,poseConfirmed=false,promoteSkinnedMeshToRoot=false,materialMode='preserve',lang='en'}) {
  const inspection=inspect(parsed.json,lang),errors=[...inspection.errors,...validateMap(parsed.json,map,lang)];
  if(!poseConfirmed)errors.push(t(lang,'errPoseRequired'));
  if(!meta?.name?.trim()||!meta.authors?.length||meta.authors.some(a=>!a.trim()))errors.push(t(lang,'errMetaRequired'));
  errors.push(...validateRights(meta,rights,lang));
  if(errors.length)throw new Error([...new Set(errors)].join('\n'));
  const json=JSON.parse(JSON.stringify(parsed.json));
  const warnings=[...inspection.warnings];
  if(promoteSkinnedMeshToRoot){
    const moved=promoteSkinnedMeshesToRoot(json,warnings,lang);
    if(moved)warnings.splice(0,warnings.length,...warnings.filter(w=>!w.includes('NODE_SKINNED_MESH_NON_ROOT')));
  }
  if(materialMode==='mtoon')applyMToonMaterials(json);
  const validMorphs=new Set(morphs(json).map(e=>`${e.node}:${e.index}`)),preset={};
  for(const [key,binds]of Object.entries(expressions)) {
    if(!Object.hasOwn(EXPRESSION_LABELS,key)||!binds.length)continue;
    if(binds.some(b=>!validMorphs.has(`${b.node}:${b.index}`)))throw new Error(t(lang,'errBadExpr'));
    preset[key]={morphTargetBinds:binds.map(b=>({...b,weight:1})),isBinary:false,overrideBlink:'none',overrideLookAt:'none',overrideMouth:'none'};
  }
  json.extensions??={};json.extensions.VRMC_vrm={specVersion:'1.0',meta:buildLicenseMeta(parsed.json,meta,rights,lang),humanoid:{humanBones:Object.fromEntries(Object.entries(map).map(([key,node])=>[key,{node}]))}};
  if(Object.keys(preset).length)json.extensions.VRMC_vrm.expressions={preset};
  json.extensionsUsed=[...new Set([...(json.extensionsUsed??[]),'VRMC_vrm'])];
  json.extensionsRequired=[...new Set([...(json.extensionsRequired??[]),'VRMC_vrm'])];
  json.asset={...json.asset,generator:`${json.asset.generator?json.asset.generator+'; ':''}${APP_NAME} ${APP_VERSION}`};
  return {bytes:writeGLB(json,parsed.chunks),json,warnings};
}
