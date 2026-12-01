import test from 'node:test';
import assert from 'node:assert/strict';
import {validateBytes} from 'gltf-validator';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {VRMLoaderPlugin} from '@pixiv/three-vrm';
import {createDemo} from '../src/demo.mjs';
import {parseGLB,writeGLB,inspect,autoMap,autoExpressions,validateMap,REQUIRED,convert} from '../src/core.mjs';
import {POLICY_VERSION} from '../src/rights.mjs';
globalThis.ProgressEvent??=class extends Event{constructor(type,init={}){super(type);Object.assign(this,init);}};
const fixture=()=>parseGLB(createDemo());
const options=j=>({map:autoMap(j).map,expressions:autoExpressions(j),meta:{name:'Test Avatar',authors:['Original fixture author'],avatarPermission:'onlyAuthor',commercialUsage:'personalNonProfit',modification:'prohibited',creditNotation:'required',allowRedistribution:false,allowExcessivelyViolentUsage:false,allowExcessivelySexualUsage:false,allowPoliticalOrReligiousUsage:false,allowAntisocialOrHateUsage:false},rights:{role:'owner',basis:'Original test fixture. All parts originally authored for this project.',rightsConfirmed:true,originalTermsConfirmed:true,termsAccepted:true,policyVersion:POLICY_VERSION},poseConfirmed:true});
test('original sample and converted output pass Khronos glTF validation',async()=>{
  const input=createDemo();const initial=await validateBytes(input);assert.equal(initial.issues.numErrors,0,JSON.stringify(initial.issues.messages));
  const parsed=parseGLB(input),out=convert(parsed,options(parsed.json));const validated=await validateBytes(out.bytes);
  assert.equal(validated.issues.numErrors,0,JSON.stringify(validated.issues.messages));
});
test('all required humanoid bones map without duplicate assignments',()=>{const {json}=fixture(),map=autoMap(json).map;assert(REQUIRED.every(k=>Number.isInteger(map[k])));assert.deepEqual(validateMap(json,map),[]);});
test('conversion preserves binary geometry, inverse bind matrices, original JSON, and node indices',()=>{
  const parsed=fixture(),before=JSON.stringify(parsed.json),out=convert(parsed,options(parsed.json)),reloaded=parseGLB(out.bytes);
  assert.equal(JSON.stringify(parsed.json),before);assert.deepEqual(reloaded.chunks[1].data,parsed.chunks[1].data);
  for(const key of ['nodes','meshes','skins','accessors','materials','bufferViews'])assert.deepEqual(reloaded.json[key],parsed.json[key]);
  assert.equal(reloaded.json.extensions.VRMC_vrm.meta.licenseUrl,'https://vrm.dev/licenses/1.0/');
});
test('VRM output loads in three-vrm and supports normalized pose and expressions',async()=>{
  const parsed=fixture(),out=convert(parsed,options(parsed.json));
  const loader=new GLTFLoader();loader.register(parser=>new VRMLoaderPlugin(parser));const gltf=await loader.parseAsync(out.bytes.buffer,'');
  const vrm=gltf.userData.vrm;assert(vrm);for(const key of REQUIRED)assert(vrm.humanoid.getRawBoneNode(key),key);
  vrm.humanoid.setNormalizedPose({leftUpperArm:{rotation:[0,0,.1,Math.sqrt(.99)]}});vrm.update(.016);
  vrm.expressionManager.setValue('aa',1);vrm.update(.016);
  const meshes=[];gltf.scene.traverse(o=>{if(o.isMesh)meshes.push(o);});assert(meshes.some(m=>m.morphTargetInfluences?.[1]===1));
});
test('duplicate bones, wrong ancestry, missing bones, and unconfirmed pose block export',()=>{
  const parsed=fixture(),opts=options(parsed.json);
  assert.throws(()=>convert(parsed,{...opts,map:{...opts.map,leftHand:opts.map.rightHand}}),/same node|descendant/);
  const missing={...opts.map};delete missing.head;assert.throws(()=>convert(parsed,{...opts,map:missing}),/Head/);
  assert.throws(()=>convert(parsed,{...opts,poseConfirmed:false}),/T-pose/);
});
test('unrigged files, external resources, and unsupported compression are rejected',()=>{
  for(const mutate of [j=>delete j.nodes.at(-1).skin,j=>j.images=[{uri:'https://example.com/private.png'}],j=>j.extensionsUsed=['KHR_draco_mesh_compression']]){
    const p=fixture();mutate(p.json);assert(inspect(p.json).errors.length);assert.throws(()=>convert(p,options(p.json)));
  }
});
test('negative scale and cyclic hierarchies fail explicitly',()=>{const p=fixture();p.json.nodes[0].scale=[-1,1,1];assert(validateMap(p.json,autoMap(p.json).map).length);const q=fixture();q.json.nodes[4].children=[0];assert(inspect(q.json).errors.some(e=>e.toLowerCase().includes('cycle')));});
test('malformed and truncated GLB fail without being exported',()=>{assert.throws(()=>parseGLB(new Uint8Array(20)),/GLB|glTF/);const b=createDemo();assert.throws(()=>parseGLB(b.slice(0,-4)),/length|truncated/i);const p=fixture();const round=parseGLB(writeGLB(p.json,p.chunks));assert.deepEqual(round.json,p.json);});
test('multiple skinned mesh nodes and paired expressions are preserved',()=>{const p=fixture();p.json.nodes.push({name:'Accessory',mesh:0,skin:0});p.json.scenes[0].nodes.push(p.json.nodes.length-1);const out=convert(p,options(p.json));assert.equal(inspect(out.json).meshCount,2);assert.equal(out.json.extensions.VRMC_vrm.expressions.preset.blink.morphTargetBinds.length,2);});
test('unknown bone names can be supplied manually and absent expressions remain absent',()=>{const p=fixture(),map=autoMap(p.json).map;p.json.nodes.forEach((n,i)=>n.name='Joint_'+i);assert.equal(Object.keys(autoMap(p.json).map).length,0);assert.deepEqual(validateMap(p.json,map),[]);const out=convert(p,{...options(p.json),map,expressions:{}});assert(!out.json.extensions.VRMC_vrm.expressions);});
test('promoteSkinnedMeshToRoot resolves NODE_SKINNED_MESH_NON_ROOT while preserving binary data',async()=>{
  const p=fixture();
  const meshNodeIndex=p.json.nodes.findIndex(n=>n.skin!==undefined&&n.mesh!==undefined);
  p.json.scenes[0].nodes=p.json.scenes[0].nodes.filter(i=>i!==meshNodeIndex);
  p.json.nodes.push({name:'Armature',children:[meshNodeIndex],scale:[1,1,1]});
  p.json.scenes[0].nodes.push(p.json.nodes.length-1);
  assert.equal(inspect(p.json).nonRootSkinnedMeshCount,1);
  const out=convert(p,{...options(p.json),promoteSkinnedMeshToRoot:true});
  assert.equal(inspect(out.json).nonRootSkinnedMeshCount,0);
  assert.deepEqual(parseGLB(out.bytes).chunks[1].data,p.chunks[1].data);
  const validated=await validateBytes(out.bytes);
  assert.equal(validated.issues.numErrors,0,JSON.stringify(validated.issues.messages));
  assert.equal(validated.issues.messages.some(m=>m.code==='NODE_SKINNED_MESH_NON_ROOT'),false);
});
test('mtoon material mode adds VRMC_materials_mtoon and passes glTF validation and three-vrm reload',async()=>{
  const p=fixture(),out=convert(p,{...options(p.json),materialMode:'mtoon'});
  assert(out.json.extensionsUsed.includes('VRMC_materials_mtoon'));
  assert(out.json.materials.every(m=>m.extensions?.VRMC_materials_mtoon?.specVersion==='1.0'));
  const validated=await validateBytes(out.bytes);
  assert.equal(validated.issues.numErrors,0,JSON.stringify(validated.issues.messages));
  const loader=new GLTFLoader();loader.register(parser=>new VRMLoaderPlugin(parser));
  const gltf=await loader.parseAsync(out.bytes.buffer,'');
  assert(gltf.userData.vrm);
});
