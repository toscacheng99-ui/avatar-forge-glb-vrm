export const POLICY_VERSION='2026-11-30-v0.2.0';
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
export function validateRights(meta={},rights={}){
  meta??={};rights??={};
  const errors=[];
  if(!['owner','authorized'].includes(rights.role))errors.push('僅持有或購買模型不足以設定輸出授權；請先取得相應授權，或只使用預覽。');
  if(!rights.basis?.trim())errors.push('請記錄模型來源與權利依據（不必填入私人身分資料）。');
  if(rights.role==='authorized'&&!rights.authority?.trim())errors.push('請說明原權利人允許轉換並設定 VRM 使用條件的依據；只准使用／轉檔不一定包含此權限。');
  if(rights.rightsConfirmed!==true)errors.push('請確認有權轉換所有模型、貼圖及配件，並設定本次 VRM 使用條件。');
  if(rights.originalTermsConfirmed!==true)errors.push('請確認已查閱並保留原條款，未擅自擴大、刪除或改寫他人的權利。');
  if(rights.termsAccepted!==true||rights.policyVersion!==POLICY_VERSION)errors.push('請閱讀並確認本版私人測試使用條款與隱私說明。');
  for(const [key,values]of Object.entries(CHOICES))if(!values.includes(meta[key]))errors.push(`請明確選擇輸出使用條件：${key}。`);
  for(const key of BOOLEAN_RIGHTS)if(typeof meta[key]!=='boolean')errors.push(`請明確選擇輸出使用條件：${key}。`);
  for(const key of ['otherLicenseUrl'])if(meta[key]){try{if(!['http:','https:'].includes(new URL(meta[key]).protocol))throw new Error();}catch{errors.push('授權說明網址僅接受完整 http 或 https 網址。');}}
  return errors;
}
export function buildLicenseMeta(source,meta,rights){
  const errors=validateRights(meta,rights);if(errors.length)throw new Error(errors.join('\n'));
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
