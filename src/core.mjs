import {validateRights,buildLicenseMeta} from './rights.mjs';
// GLB editing deliberately preserves original node/accessor/buffer indices.
export const MAX_BYTES = 100 * 1024 * 1024;
export const REQUIRED = ['hips','spine','head','leftUpperArm','leftLowerArm','leftHand','rightUpperArm','rightLowerArm','rightHand','leftUpperLeg','leftLowerLeg','leftFoot','rightUpperLeg','rightLowerLeg','rightFoot'];
export const LABELS = {
  hips:'骨盆',spine:'脊椎',chest:'胸部',upperChest:'上胸',neck:'頸部',head:'頭部',
  leftEye:'左眼',rightEye:'右眼',jaw:'下顎',
  leftShoulder:'左肩',leftUpperArm:'左上臂',leftLowerArm:'左前臂',leftHand:'左手',
  rightShoulder:'右肩',rightUpperArm:'右上臂',rightLowerArm:'右前臂',rightHand:'右手',
  leftUpperLeg:'左大腿',leftLowerLeg:'左小腿',leftFoot:'左腳',leftToes:'左腳趾',
  rightUpperLeg:'右大腿',rightLowerLeg:'右小腿',rightFoot:'右腳',rightToes:'右腳趾'
};
for (const side of ['left','right']) for(const finger of ['Thumb','Index','Middle','Ring','Little']) {
  for(const part of finger==='Thumb'?['Metacarpal','Proximal','Distal']:['Proximal','Intermediate','Distal']) {
    LABELS[side+finger+part]=(side==='left'?'左':'右')+({Thumb:'拇指',Index:'食指',Middle:'中指',Ring:'無名指',Little:'小指'}[finger])+({Metacarpal:'掌骨',Proximal:'近節',Intermediate:'中節',Distal:'末節'}[part]);
  }
}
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
export function parseGLB(input) {
  const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
  if(bytes.byteLength>MAX_BYTES) throw new Error('原型支援上限為 100 MiB，請先縮小模型。');
  if(bytes.byteLength<20) throw new Error('檔案過短，不是完整 GLB。');
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(v.getUint32(0,true)!==0x46546c67 || v.getUint32(4,true)!==2) throw new Error('請選擇 glTF 2.0 的二進位 .glb 檔案。');
  if(v.getUint32(8,true)!==bytes.byteLength) throw new Error('GLB 長度與標頭不符，檔案可能不完整。');
  const chunks=[]; let pos=12,json;
  while(pos<bytes.byteLength) {
    if(pos+8>bytes.byteLength) throw new Error('GLB 區塊標頭不完整。');
    const size=v.getUint32(pos,true),type=v.getUint32(pos+4,true);pos+=8;
    if(size%4 || pos+size>bytes.byteLength) throw new Error('GLB 區塊長度錯誤。');
    const data=bytes.slice(pos,pos+size);
    if(type===0x4e4f534a) {
      if(json || chunks.length) throw new Error('GLB 的 JSON 區塊順序或數量錯誤。');
      try {json=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data).trim());}catch{throw new Error('無法解析 GLB 的 JSON。');}
    }
    chunks.push({type,data});pos+=size;
  }
  if(!json || json.asset?.version!=='2.0') throw new Error('缺少 glTF 2.0 資料。');
  if((json.nodes?.length??0)>20000) throw new Error('節點超過原型支援範圍。');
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
export function graph(json) {
  const nodes=json.nodes??[],parents=new Map();
  for(let i=0;i<nodes.length;i++) for(const c of nodes[i].children??[]) {
    if(!Number.isInteger(c)||!nodes[c]||c===i||parents.has(c)) throw new Error('模型節點有無效索引或多重父節點。');parents.set(c,i);
  }
  for(let i=0;i<nodes.length;i++){let c=i;const seen=new Set();while(parents.has(c)){if(seen.has(c))throw new Error('模型骨架存在循環。');seen.add(c);c=parents.get(c);}}
  return parents;
}
export function inspect(json) {
  const errors=[],warnings=[];
  try {graph(json);}catch(e){errors.push(e.message);}
  if(json.extensions?.VRMC_vrm||json.extensions?.VRM) errors.push('這個檔案已含 VRM 資料。原型不覆寫既有 VRM，請使用原始 GLB。');
  const meshNodes=(json.nodes??[]).filter(n=>n.skin!==undefined&&n.mesh!==undefined);
  if(!meshNodes.length)errors.push('沒有找到已綁定骨架的網格。此原型不會自動綁骨架。');
  for(const n of meshNodes) if(!json.skins?.[n.skin]||!json.meshes?.[n.mesh])errors.push('網格的骨架或模型索引無效。');
  const jointSet=new Set(meshNodes.flatMap(n=>json.skins?.[n.skin]?.joints??[]));
  for(const j of jointSet)if(!Number.isInteger(j)||!json.nodes?.[j])errors.push('骨架含無效的關節索引。');
  const ext=new Set([...(json.extensionsUsed??[]),...(json.extensionsRequired??[])]);
  for(const e of ['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_texture_basisu'])if(ext.has(e))errors.push(`原型暫不支援 ${e}，請先匯出未壓縮 GLB。`);
  for(const collection of ['images','buffers'])for(const item of json[collection]??[])if(item.uri&&!/^data:/i.test(item.uri))errors.push('原型只接受內嵌資源，不會讀取外部貼圖或網址。');
  if((json.buffers??[]).length>1)errors.push('原型暫不支援多個 buffer。');
  if((json.animations??[]).length)warnings.push('原動畫資料保留，但 VRM 播放器不一定播放；不會轉成 VRMA。');
  warnings.push('保留原模型姿勢、尺度、朝向與材質；不自動改成 T-pose，也不建立頭髮物理。');
  return {errors:[...new Set(errors)],warnings,joints:[...jointSet],meshCount:meshNodes.length,textureCount:json.images?.length??0};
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
export function validateMap(json,map) {
  const errors=[],used=new Map(),jointSet=new Set(inspect(json).joints);let parents;
  try{parents=graph(json);}catch(e){return[e.message];}
  for(const key of REQUIRED)if(!Number.isInteger(map[key]))errors.push(`尚未指定${LABELS[key]}（${key}）。`);
  if(map.upperChest!==undefined && map.chest===undefined)errors.push('指定上胸時也需要指定胸部。');
  for(const [key,i]of Object.entries(map)){
    if(!BONE_KEYS.includes(key)||!jointSet.has(i)){errors.push(`${LABELS[key]??key}不是有效骨架關節。`);continue;}
    if(used.has(i))errors.push(`${LABELS[key]}與${LABELS[used.get(i)]}重複使用同一節點。`);used.set(i,key);
    let parentKey=expectedParents[key];while(parentKey&&map[parentKey]===undefined)parentKey=expectedParents[parentKey];
    if(parentKey){let p=parents.get(i),found=false;while(p!==undefined){if(p===map[parentKey])found=true;p=parents.get(p);}if(!found)errors.push(`${LABELS[key]}必須位於${LABELS[parentKey]}的子階層。`);}
    let cursor=i;
    while(cursor!==undefined){const n=json.nodes[cursor];if(n.scale?.some(v=>!Number.isFinite(v)||v<=0))errors.push(`${LABELS[key]}的階層有零或負縮放，請先在3D軟體修正。`);
      if(n.matrix){const m=n.matrix,det=m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5]);if(!Number.isFinite(det)||det<=0)errors.push(`${LABELS[key]}的階層矩陣不可逆或含鏡像。`);}
      cursor=parents.get(cursor);
    }
  }
  return [...new Set(errors)];
}
export function morphs(json) {
  const entries=[];
  (json.nodes??[]).forEach((node,ni)=>{if(node.mesh===undefined)return;const mesh=json.meshes?.[node.mesh];let count=0;for(const p of mesh?.primitives??[])count=Math.max(count,p.targets?.length??0);for(let i=0;i<count;i++)entries.push({node:ni,index:i,name:mesh.extras?.targetNames?.[i]??`表情 ${i+1}`,label:`${node.name??'Mesh '+ni} / ${mesh.extras?.targetNames?.[i]??'Target '+i}`});});
  return entries;
}
export const EXPRESSION_LABELS={blink:'眨眼',aa:'啊 / aa',ih:'咿 / ih',ou:'嗚 / ou',ee:'欸 / ee',oh:'喔 / oh',happy:'開心',angry:'生氣',sad:'難過',relaxed:'放鬆',surprised:'驚訝'};
export function autoExpressions(json){
  const entries=morphs(json),result={};const names={blink:['blink','eyesclosed','fclallclose'],aa:['aa','a','visemeaa','mouthopen','jawopen','fclmthaa'],ih:['ih','i','visemeih','fclmthi'],ou:['ou','u','visemeou','fclmthu'],ee:['ee','e','visemee','fclmthe'],oh:['oh','o','visemeoh','fclmtho'],happy:['happy','joy'],angry:['angry'],sad:['sad','sorrow'],relaxed:['relaxed','fun'],surprised:['surprised','surprise']};
  for(const [key,a]of Object.entries(names)){const match=entries.filter(e=>a.includes(normalize(e.name)));if(match.length)result[key]=match.map(e=>({node:e.node,index:e.index}));}
  // A paired ARKit blink needs both eyes, rather than only the first match.
  if(!result.blink){const pair=entries.filter(e=>['eyeblinkleft','eyeblinkright','blinkleft','blinkright'].includes(normalize(e.name)));if(pair.length>=2)result.blink=pair.map(e=>({node:e.node,index:e.index}));}
  return result;
}
export function convert(parsed,{map,expressions={},meta,rights,poseConfirmed=false}) {
  const inspection=inspect(parsed.json),errors=[...inspection.errors,...validateMap(parsed.json,map)];
  if(!poseConfirmed)errors.push('請先確認模型為 T-pose、直立、正面朝 +Z，且單位為公尺。');
  if(!meta?.name?.trim()||!meta.authors?.length||meta.authors.some(a=>!a.trim()))errors.push('請填寫模型名稱與原作者。');
  errors.push(...validateRights(meta,rights));
  if(errors.length)throw new Error([...new Set(errors)].join('\n'));
  const json=JSON.parse(JSON.stringify(parsed.json));
  const validMorphs=new Set(morphs(json).map(e=>`${e.node}:${e.index}`)),preset={};
  for(const [key,binds]of Object.entries(expressions)) {
    if(!Object.hasOwn(EXPRESSION_LABELS,key)||!binds.length)continue;
    if(binds.some(b=>!validMorphs.has(`${b.node}:${b.index}`)))throw new Error('表情對應包含無效的節點或索引。');
    preset[key]={morphTargetBinds:binds.map(b=>({...b,weight:1})),isBinary:false,overrideBlink:'none',overrideLookAt:'none',overrideMouth:'none'};
  }
  json.extensions??={};json.extensions.VRMC_vrm={specVersion:'1.0',meta:buildLicenseMeta(parsed.json,meta,rights),humanoid:{humanBones:Object.fromEntries(Object.entries(map).map(([key,node])=>[key,{node}]))}};
  if(Object.keys(preset).length)json.extensions.VRMC_vrm.expressions={preset};
  json.extensionsUsed=[...new Set([...(json.extensionsUsed??[]),'VRMC_vrm'])];
  json.extensionsRequired=[...new Set([...(json.extensionsRequired??[]),'VRMC_vrm'])];
  json.asset={...json.asset,generator:`${json.asset.generator?json.asset.generator+'; ':''}Avatar Forge Prototype 0.2.0`};
  return {bytes:writeGLB(json,parsed.chunks),json,warnings:inspection.warnings};
}
