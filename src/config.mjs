export const APP_NAME = 'PureLoom';
export const COMPANY_NAME = 'MarisVireo';
export const COMPANY_ZH = '海雲森科技股份有限公司';
export const COMPANY_FULL = 'MarisVireo｜海雲森科技股份有限公司';
export const COPYRIGHT_NOTICE = '© 2026 MarisVireo｜海雲森科技股份有限公司';
export const APP_VERSION = '1.0.4';
export const EDITION_LABEL = 'Free Core 1.0';
export const POLICY_VERSION = '2026-12-02-v1.0.4';
export const companyNameForLang = lang => lang === 'zh-Hant' ? COMPANY_ZH : COMPANY_NAME;
export const copyrightForLang = lang => `© 2026 ${companyNameForLang(lang)}`;

export const SITE_URL = 'https://toscacheng99-ui.github.io/avatar-forge-glb-vrm';

export const LINKS = {
  repo: 'https://github.com/toscacheng99-ui/avatar-forge-glb-vrm',
  issues: 'https://github.com/toscacheng99-ui/avatar-forge-glb-vrm/issues',
  proLicense: 'https://github.com/toscacheng99-ui/avatar-forge-glb-vrm/blob/main/PRO_LICENSE.md',
  // Set an approved platform checkout URL when one is available.
  sponsor: ''
};

// Public donation & payment channels (NEVER put private keys here).
export const DONATE = {
  solanaAddress: '2mUuDFyFwNi25Qv3JpM8d29FkHMQGreqvR4MvHqQMmkb',
  solanaPayUri: 'solana:2mUuDFyFwNi25Qv3JpM8d29FkHMQGreqvR4MvHqQMmkb?label=PureLoom%20by%20MarisVireo&message=Optional%20support%20for%20ad-free%20operation',
  solscanUrl: 'https://solscan.io/account/2mUuDFyFwNi25Qv3JpM8d29FkHMQGreqvR4MvHqQMmkb',
  // Optional traditional payment links — fill in your username/URL to display automatically:
  kofiUrl: '',
  buyMeACoffeeUrl: '',
  checkoutUrl: ''
};
