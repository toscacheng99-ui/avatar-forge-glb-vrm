import {POLICY_VERSION} from './config.mjs';
import {t} from './i18n.mjs';
export {POLICY_VERSION};
export const VRM_LICENSE_URL='https://vrm.dev/licenses/1.0/';
export const CHOICES={
  avatarPermission:['onlyAuthor','onlySeparatelyLicensedPerson','everyone'],
  commercialUsage:['personalNonProfit','personalProfit','corporation'],
  modification:['prohibited','allowModification','allowModificationRedistribution'],
  creditNotation:['required','unnecessary']
};
export const BOOLEAN_RIGHTS=['allowRedistribution','allowExcessivelyViolentUsage','allowExcessivelySexualUsage','allowPoliticalOrReligiousUsage','allowAntisocialOrHateUsage'];
export function sourceNotices(json){
  const found=[];
  if(typeof json.asset?.copyright==='string'&&json.asset.copyright.trim())found.push({path:'asset.copyright',text:json.asset.copyright});
  function visit(value,path,depth=0){
    if(!value||typeof value!=='object'||depth>3||found.length>=40)return;
    for(const [key,v]of Object.entries(value)){
      if(found.length>=40)break;
      if(/copyright|licen[cs]e|author|credit|permission|rights|attribution/i.test(key)){
        let text=typeof v==='string'?v:JSON.stringify(v);if(text?.trim())found.push({path:path+'.'+key,text:text.slice(0,20000)});
      }else if(typeof v==='object')visit(v,path+'.'+key,depth+1);
    }
  }
  visit(json.asset?.extras,'asset.extras');visit(json.extras,'extras');
  for(const [type,items]of Object.entries({nodes:json.nodes,meshes:json.meshes,materials:json.materials,images:json.images}))for(let i=0;i<(items?.length??0)&&found.length<40;i++)visit(items[i].extras,`${type}[${i}].extras`);
  return found;
}
export function validateRights(meta={},rights={},lang='en'){
  meta??={};rights??={};
  const errors=[];
  if(!['owner','authorized'].includes(rights.role))errors.push(t(lang,'errRole'));
  if(!rights.basis?.trim())errors.push(t(lang,'errBasis'));
  if(rights.role==='authorized'&&!rights.authority?.trim())errors.push(t(lang,'errAuthority'));
  if(rights.rightsConfirmed!==true)errors.push(t(lang,'errRightsConf'));
  if(rights.originalTermsConfirmed!==true)errors.push(t(lang,'errOrigTerms'));
  if(rights.termsAccepted!==true||rights.policyVersion!==POLICY_VERSION)errors.push(t(lang,'errTermsAcc'));
  for(const [key,values]of Object.entries(CHOICES))if(!values.includes(meta[key]))errors.push(t(lang,'errChooseChoice',{key}));
  for(const key of BOOLEAN_RIGHTS)if(typeof meta[key]!=='boolean')errors.push(t(lang,'errChooseBool',{key}));
  for(const key of ['otherLicenseUrl'])if(meta[key]){try{if(!['http:','https:'].includes(new URL(meta[key]).protocol))throw new Error();}catch{errors.push(t(lang,'errBadUrl'));}}
  return errors;
}
export function buildLicenseMeta(source,meta,rights,lang='en'){
  const errors=validateRights(meta,rights,lang);if(errors.length)throw new Error(errors.join('\n'));
  const original=typeof source.asset?.copyright==='string'?source.asset.copyright.trim():'';
  const extra=meta.copyrightInformation?.trim()??'';
  const copyrightInformation=[...new Set([original,extra].filter(Boolean))].join('\n');
  const result={name:meta.name.trim(),authors:meta.authors.map(a=>a.trim()),licenseUrl:VRM_LICENSE_URL};
  for(const key of [...Object.keys(CHOICES),...BOOLEAN_RIGHTS])result[key]=meta[key];
  if(copyrightInformation)result.copyrightInformation=copyrightInformation;
  const record=[
    'Source rights / original terms (user supplied; not independently verified):',
    rights.basis.trim(),
    ...(rights.authority?.trim()?['Authority to configure VRM terms:',rights.authority.trim()]:[]),
    ...sourceNotices(source).map(n=>`${n.path}: ${n.text}`),
    'Conversion does not create or enlarge rights. Original terms and third-party rights remain applicable. See source terms for the full scope.'
  ].join('\n');
  result.thirdPartyLicenses=record;
  if(meta.otherLicenseUrl)result.otherLicenseUrl=meta.otherLicenseUrl.trim();
  return result;
}
