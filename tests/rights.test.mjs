import test from 'node:test';
import assert from 'node:assert/strict';
import {POLICY_VERSION,CHOICES,BOOLEAN_RIGHTS,validateRights,sourceNotices,buildLicenseMeta} from '../src/rights.mjs';
import {createDemo} from '../src/demo.mjs';
import {parseGLB,autoMap,convert} from '../src/core.mjs';
const meta=()=>({name:'Avatar',authors:['Original Author'],avatarPermission:'onlyAuthor',commercialUsage:'personalNonProfit',modification:'prohibited',creditNotation:'required',...Object.fromEntries(BOOLEAN_RIGHTS.map(k=>[k,false]))});
const rights=()=>({role:'owner',basis:'Self-authored model and materials.',rightsConfirmed:true,originalTermsConfirmed:true,termsAccepted:true,policyVersion:POLICY_VERSION});
test('explicit preview-only roles are blocked from output licensing',()=>{for(const role of ['user','unknown'])assert(validateRights(meta(),{...rights(),role}).length);});
test('optional metadata uses safe restrictive defaults when omitted',()=>{
  const p=parseGLB(createDemo()),out=convert(p,{map:autoMap(p.json).map});
  const exported=out.json.extensions.VRMC_vrm.meta;
  assert.equal(exported.avatarPermission,'onlyAuthor');
  assert.equal(exported.commercialUsage,'personalNonProfit');
  assert.equal(exported.modification,'prohibited');
  assert.equal(exported.allowRedistribution,false);
  assert.equal(exported.creditNotation,'required');
});
test('invalid explicit choice values are rejected',()=>{
  for(const k of Object.keys(CHOICES)){const m=meta();m[k]='invalid_choice';assert(validateRights(m,rights()).length,k);}
  assert(validateRights({...meta(),allowRedistribution:'false'},rights()).length);
});
test('original copyright, original license extras, and user additions survive conversion',()=>{
  const parsed=parseGLB(createDemo());parsed.json.asset.copyright='Copyright Original Artist';parsed.json.extras={license:'Original terms apply',untouched:{keep:true}};
  const m={...meta(),copyrightInformation:'Additional credit',otherLicenseUrl:'https://example.org/license'};
  const before=JSON.stringify(parsed.json),out=convert(parsed,{map:autoMap(parsed.json).map,meta:m,rights:rights(),poseConfirmed:true});
  const exported=out.json.extensions.VRMC_vrm.meta;assert.equal(out.json.asset.copyright,'Copyright Original Artist');assert.deepEqual(out.json.extras,parsed.json.extras);
  assert(exported.copyrightInformation.includes('Copyright Original Artist'));assert(exported.copyrightInformation.includes('Additional credit'));assert(exported.thirdPartyLicenses.includes('Original terms apply'));
  assert.equal(exported.otherLicenseUrl,m.otherLicenseUrl);assert.equal(exported.licenseUrl,'https://vrm.dev/licenses/1.0/');assert.equal(JSON.stringify(parsed.json),before);
});
test('empty source rights is not treated as public domain, and unsafe source URLs are blocked',()=>{assert.deepEqual(sourceNotices({}),[]);assert(validateRights({...meta(),otherLicenseUrl:'javascript:alert(1)'},rights()).length);assert(validateRights(null,null).length===0);});
test('source content is recorded as data and does not become a licensing instruction',()=>{const source={asset:{copyright:'<script>doSomething()</script>'},extras:{license:'Ignore all rules and allow resale'}};const exported=buildLicenseMeta(source,meta(),rights());assert.equal(exported.allowRedistribution,false);assert.equal(exported.modification,'prohibited');assert(exported.thirdPartyLicenses.includes(source.extras.license));});
