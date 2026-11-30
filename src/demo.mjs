import {writeGLB} from './core.mjs';
// Original, procedurally authored T-pose fixture. No third-party model assets.
export function createDemo() {
  const definitions=[
    ['Hips',null,[0,1,0]],['Spine','Hips',[0,1.16,0]],['Spine1','Spine',[0,1.32,0]],['Neck','Spine1',[0,1.52,0]],['Head','Neck',[0,1.65,0]],
    ['LeftArm','Spine1',[.22,1.43,0]],['LeftForeArm','LeftArm',[.51,1.43,0]],['LeftHand','LeftForeArm',[.76,1.43,0]],
    ['RightArm','Spine1',[-.22,1.43,0]],['RightForeArm','RightArm',[-.51,1.43,0]],['RightHand','RightForeArm',[-.76,1.43,0]],
    ['LeftUpLeg','Hips',[.11,.94,0]],['LeftLeg','LeftUpLeg',[.11,.52,0]],['LeftFoot','LeftLeg',[.11,.09,0]],
    ['RightUpLeg','Hips',[-.11,.94,0]],['RightLeg','RightUpLeg',[-.11,.52,0]],['RightFoot','RightLeg',[-.11,.09,0]]
  ];
  const index=new Map(definitions.map((d,i)=>[d[0],i]));
  const nodes=definitions.map(([name,parent,world])=>({name:'mixamorig'+name,translation:world.map((v,k)=>v-(parent?definitions[index.get(parent)][2][k]:0))}));
  definitions.forEach(([,parent],i)=>{if(parent)(nodes[index.get(parent)].children??=[]).push(i);});
  const positions=[],normals=[],joints=[],weights=[],indices=[],colors=[],blink=[],aa=[];
  function box(center,size,bone,color,role='') {
    const faces=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],[[0,1,0],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]]],[[0,-1,0],[[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]]],[[0,0,1],[[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,1]]],[[0,0,-1],[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]]]];
    for(const [normal,corners]of faces){const start=positions.length/3;for(const c of corners){positions.push(...center.map((v,k)=>v+c[k]*size[k]/2));normals.push(...normal);joints.push(index.get(bone),0,0,0);weights.push(1,0,0,0);colors.push(...color);blink.push(0,role==='eye'?-c[1]*size[1]*.45:0,0);aa.push(0,role==='mouth'?c[1]*.035:0,0);}indices.push(start,start+1,start+2,start,start+2,start+3);}
  }
  const teal=[.17,.67,.60],pale=[.65,.85,.78],dark=[.035,.10,.13];
  box([0,1.12,0],[.33,.23,.20],'Hips',teal);box([0,1.35,0],[.38,.23,.20],'Spine1',teal);
  box([0,1.56,0],[.12,.12,.12],'Neck',dark);box([0,1.76,0],[.28,.28,.25],'Head',pale);
  box([-.065,1.79,.132],[.037,.04,.015],'Head',dark,'eye');box([.065,1.79,.132],[.037,.04,.015],'Head',dark,'eye');box([0,1.70,.132],[.07,.014,.015],'Head',dark,'mouth');
  for(const side of ['Left','Right']){const x=side==='Left'?1:-1;box([x*.35,1.43,0],[.28,.12,.14],side+'Arm',pale);box([x*.63,1.43,0],[.23,.10,.12],side+'ForeArm',teal);box([x*.81,1.43,0],[.12,.11,.12],side+'Hand',pale);box([x*.11,.74,0],[.14,.38,.16],side+'UpLeg',pale);box([x*.11,.30,0],[.12,.37,.14],side+'Leg',teal);box([x*.11,.06,.06],[.15,.12,.28],side+'Foot',dark);}
  const arrays=[new Float32Array(positions),new Float32Array(normals),new Uint16Array(joints),new Float32Array(weights),new Uint16Array(indices),new Float32Array(colors),new Float32Array(blink),new Float32Array(aa)];
  const inv=[];for(const [,,w]of definitions)inv.push(1,0,0,0,0,1,0,0,0,0,1,0,-w[0],-w[1],-w[2],1);arrays.push(new Float32Array(inv));
  let length=0;const views=arrays.map(a=>{const v={buffer:0,byteOffset:length,byteLength:a.byteLength};length+=Math.ceil(a.byteLength/4)*4;return v;});
  const bin=new Uint8Array(length);arrays.forEach((a,i)=>bin.set(new Uint8Array(a.buffer),views[i].byteOffset));
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];positions.forEach((v,i)=>{min[i%3]=Math.min(min[i%3],v);max[i%3]=Math.max(max[i%3],v);});
  const count=positions.length/3;
  const accessors=[{bufferView:0,componentType:5126,count,type:'VEC3',min,max},{bufferView:1,componentType:5126,count,type:'VEC3'},{bufferView:2,componentType:5123,count,type:'VEC4'},{bufferView:3,componentType:5126,count,type:'VEC4'},{bufferView:4,componentType:5123,count:indices.length,type:'SCALAR'},{bufferView:5,componentType:5126,count,type:'VEC3'},...[6,7].map(i=>({bufferView:i,componentType:5126,count,type:'VEC3',min:[0,-.04,0],max:[0,.04,0]})),{bufferView:8,componentType:5126,count:definitions.length,type:'MAT4'}];
  // Morph accessor bounds are exact, so the fixture itself passes glTF validation.
  for(const i of [6,7]){const a=arrays[i];accessors[i].min=[0,1,2].map(k=>{let m=Infinity;for(let j=k;j<a.length;j+=3)m=Math.min(m,a[j]);return m;});accessors[i].max=[0,1,2].map(k=>{let m=-Infinity;for(let j=k;j<a.length;j+=3)m=Math.max(m,a[j]);return m;});}
  nodes.push({name:'Forge_Robot',mesh:0,skin:0});
  const json={asset:{version:'2.0',generator:'Avatar Forge original fixture',copyright:'CC0 - Avatar Forge demo'},scene:0,scenes:[{nodes:[0,nodes.length-1]}],nodes,skins:[{joints:definitions.map((_,i)=>i),skeleton:0,inverseBindMatrices:8}],meshes:[{name:'Forge_Robot',primitives:[{attributes:{POSITION:0,NORMAL:1,JOINTS_0:2,WEIGHTS_0:3,COLOR_0:5},indices:4,material:0,targets:[{POSITION:6},{POSITION:7}]}],weights:[0,0],extras:{targetNames:['blink','aa']}}],materials:[{name:'Robot vertex colors',pbrMetallicRoughness:{metallicFactor:.15,roughnessFactor:.65}}],accessors,bufferViews:views,buffers:[{byteLength:length}]};
  return writeGLB(json,[{type:0x004e4942,data:bin}]);
}
