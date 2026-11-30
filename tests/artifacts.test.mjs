import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {legalPages,renderLegalPage} from '../src/legal-content.mjs';
import {CHOICES,BOOLEAN_RIGHTS,POLICY_VERSION} from '../src/rights.mjs';
test('private legal pages have consistent versions, navigation and no scripts',()=>{
  for(const [name,page]of Object.entries(legalPages)){
    const html=renderLegalPage(name,page);assert(html.includes(POLICY_VERSION));assert(html.includes('noindex,nofollow'));assert(!html.includes('<script'));assert(html.includes('私人'));
    for(const target of Object.keys(legalPages))assert(html.includes('./'+target));
  }
});
test('rights controls exist once, confirmations are not prechecked, and legal links are reachable',async()=>{
  const html=await readFile(new URL('../src/index.html',import.meta.url),'utf8');
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
  for(const id of [...Object.keys(CHOICES),...BOOLEAN_RIGHTS,'rightsRole','rightsBasis','rightsAuthority','rightsConfirmed','originalTermsConfirmed','termsAccepted','sourceRights'])assert(ids.includes(id),id);
  assert(!/<input[^>]*\bchecked\b/.test(html));
  for(const page of Object.keys(legalPages))assert(html.includes('./'+page));
});
