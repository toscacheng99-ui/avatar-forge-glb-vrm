export const LANGUAGE_PATHS={en:'en/','zh-Hant':'zh-Hant/',ja:'ja/',es:'es/',fr:'fr/'};
export function supportedLanguage(value){
  const code=String(value??'').toLowerCase();
  if(code==='zh'||/^zh-(?:tw|hk|mo|hant)(?:-|$)/.test(code))return 'zh-Hant';
  if(/^ja(?:-|$)/.test(code))return 'ja';
  if(/^en(?:-|$)/.test(code))return 'en';
  if(/^es(?:-|$)/.test(code))return 'es';
  if(/^fr(?:-|$)/.test(code))return 'fr';
  return null;
}
export function preferredLanguage({query,saved,languages=[]}={}){
  return supportedLanguage(query)||supportedLanguage(saved)||languages.map(supportedLanguage).find(Boolean)||'en';
}
export function languagePath(lang){return LANGUAGE_PATHS[lang]??LANGUAGE_PATHS.en;}
