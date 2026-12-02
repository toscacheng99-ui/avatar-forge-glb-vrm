import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getLegalPages,legalFilenameForLang,renderLegalPage} from '../src/legal-content.mjs';
import {CHOICES,BOOLEAN_RIGHTS,POLICY_VERSION} from '../src/rights.mjs';
import {LOCALES,TRANSLATIONS,getBoneLabels,getExpressionLabels} from '../src/i18n.mjs';
import {SEO_PAGES,indexFilenameForLang,renderLocalizedIndexHtml,renderSeoPageHtml,buildSitemapXml} from '../src/seo-pages.mjs';
import {APP_NAME,COMPANY_NAME,COMPANY_ZH,DONATE} from '../src/config.mjs';
test('all 5 locale legal pages have consistent versions, navigation and no scripts',()=>{
  for(const lang of LOCALES){
    const pages=getLegalPages(lang);
    for(const [name,page]of Object.entries(pages)){
      const html=renderLegalPage(name,page,lang);assert(html.includes(POLICY_VERSION));assert(html.includes(APP_NAME));assert(html.includes(lang==='zh-Hant'?COMPANY_ZH:COMPANY_NAME));assert(!html.includes('MarisVireo Inc.'));assert(html.includes('./assets/marisvireo-icon.svg'));assert(!html.includes('noindex,nofollow'));assert(!html.includes('<script'));
      for(const target of Object.keys(pages))assert(html.includes('./'+legalFilenameForLang(target,lang)));
    }
  }
});
test('all 5 UI locales provide complete translation keys, bone labels, and expression labels',()=>{
  const baseKeys=Object.keys(TRANSLATIONS.en);
  for(const lang of LOCALES){
    for(const k of baseKeys)assert(typeof TRANSLATIONS[lang]?.[k]==='string',`${lang}.${k}`);
    assert.equal(Object.keys(getBoneLabels(lang)).length,Object.keys(getBoneLabels('en')).length);
    assert.equal(Object.keys(getExpressionLabels(lang)).length,Object.keys(getExpressionLabels('en')).length);
  }
});
test('rights controls exist once, confirmations are not prechecked, and SEO/localized index renders stay valid',async()=>{
  const html=await readFile(new URL('../src/index.html',import.meta.url),'utf8');
  assert(html.includes('<html lang="en">'));assert(html.includes('PureLoom'));assert(html.includes('© 2026 MarisVireo'));
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
  for(const id of [...Object.keys(CHOICES),...BOOLEAN_RIGHTS,'rightsRole','rightsBasis','rightsAuthority','rightsConfirmed','originalTermsConfirmed','termsAccepted','sourceRights','promoteRootMesh','materialMode','winrarBanner','savePresetButton','clearPresetButton','langSelect','stageThemeButton','unriggedGuide','boneMappingDetails','templatePersonalBtn','templateOpenBtn','sponsorHeaderBadge','copySolanaBtn','solanaAddressText'])assert(ids.includes(id),id);
  assert(!/<input[^>]*\bchecked\b/.test(html));
  for(const page of Object.keys(getLegalPages('en')))assert(html.includes('./'+page));
  for(const lang of LOCALES){
    const localized=renderLocalizedIndexHtml(html,lang);
    assert(localized.includes(`hreflang="${lang}"`));
    assert(!/<input[^>]*\bchecked\b/.test(localized));
  }
  for(const page of SEO_PAGES){
    const seo=renderSeoPageHtml(html,page);
    assert(seo.includes(page.h1.replace(/&/g,'&amp;')));
    assert(seo.includes(page.contextTitle.replace(/&/g,'&amp;')));
    assert(html.includes('./'+page.file));
  }
  const sitemap=buildSitemapXml();
  for(const page of SEO_PAGES)assert(sitemap.includes(page.file));
  for(const lang of LOCALES)assert(sitemap.includes(indexFilenameForLang(lang)));
});

test('voluntary support has the supplied public recipient and never requests a fixed SOL amount',()=>{
  assert.equal(DONATE.solanaAddress,'2mUuDFyFwNi25Qv3JpM8d29FkHMQGreqvR4MvHqQMmkb');
  const uri=new URL(DONATE.solanaPayUri);
  assert.equal(uri.protocol,'solana:');assert.equal(uri.pathname,DONATE.solanaAddress);
  assert.equal(uri.searchParams.has('amount'),false);
  for(const lang of LOCALES){
    const support=getLegalPages(lang)['pro-license.html'].body;
    assert(support.includes('US$0.99'));assert(support.includes(DONATE.solanaAddress));
    assert(!/wallet\.json|BEGIN PRIVATE KEY|seed phrase.*input/i.test(support));
  }
});
