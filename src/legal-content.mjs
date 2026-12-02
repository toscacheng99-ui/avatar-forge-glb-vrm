import {APP_NAME,COMPANY_NAME,COPYRIGHT_NOTICE,APP_VERSION,EDITION_LABEL,POLICY_VERSION,LINKS,DONATE} from './config.mjs';
import {LOCALES,LOCALE_NAMES} from './i18n.mjs';

export function legalFilenameForLang(baseFile,lang='en'){
  if(!LOCALES.includes(lang)||lang==='en')return baseFile;
  return baseFile.replace(/\.html$/,`.${lang}.html`);
}

const LEGAL_UI={
  en:{back:'Back to Converter',ver:`Version ${APP_VERSION} · Policy ${POLICY_VERSION}`,navLabel:'Legal and licensing documents',footer:`${COPYRIGHT_NOTICE} · Website & brand assets created by and owned by ${COMPANY_NAME}`,htmlLang:'en'},
  'zh-Hant':{back:'返回轉換工具',ver:`版本 ${APP_VERSION} · 文件版本 ${POLICY_VERSION}`,navLabel:'法律與授權文件',footer:`${COPYRIGHT_NOTICE} · 本網站與品牌資產由 ${COMPANY_NAME} 公司建立並歸其所有`,htmlLang:'zh-Hant'},
  ja:{back:'変換ツールに戻る',ver:`バージョン ${APP_VERSION} · ポリシー ${POLICY_VERSION}`,navLabel:'規約とライセンス文書',footer:`${COPYRIGHT_NOTICE} · 本サイトおよびブランド資産は ${COMPANY_NAME} により制作・所有されています`,htmlLang:'ja'},
  es:{back:'Volver al conversor',ver:`Versión ${APP_VERSION} · Política ${POLICY_VERSION}`,navLabel:'Documentos legales y de licencia',footer:`${COPYRIGHT_NOTICE} · Sitio web y activos creados por y propiedad de ${COMPANY_NAME}`,htmlLang:'es'},
  fr:{back:'Retour au convertisseur',ver:`Version ${APP_VERSION} · Politique ${POLICY_VERSION}`,navLabel:'Documents juridiques et licences',footer:`${COPYRIGHT_NOTICE} · Site et actifs créés par et propriété de ${COMPANY_NAME}`,htmlLang:'fr'}
};

const PAGES_BY_LANG={
  en:{
    'terms.html':{title:'Terms of Use',body:`
<p class="legal-notice">This website is created by, operated by, and an asset of <strong>${COMPANY_NAME}</strong> (${COPYRIGHT_NOTICE}, v${APP_VERSION}, policy ${POLICY_VERSION}). Single-model browser conversion is free with unlimited runs. See <a href="./pro-license.html">Pro &amp; Commercial License</a> for studio/CLI options.</p>
<h2>Ownership &amp; Service</h2><p>The ${COMPANY_NAME} website, interface design, brand name, and Pro commercial modules are created by and remain the property of ${COMPANY_NAME}. Open-source web core components are licensed under the repository MIT license, and ${COMPANY_NAME} is not an official product of Khronos, VRM Consortium, or pixiv. For support or inquiries, contact ${COMPANY_NAME} via <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a>.</p>
<h2>Scope &amp; Open-Core Model</h2><p>This free web core provides local inspection, bone/expression mapping, safe root-mesh promotion, optional MToon 1.0 shading, and VRM 1.0 export. Personal conversions are free forever without limits; commercial pipelines, team seats, or batch CLI tools belong to ${COMPANY_NAME} under <a href="./pro-license.html">Pro &amp; Commercial License</a>.</p>
<h2>Your Model Rights</h2><p>Loading a file never transfers ownership of your 3D model to ${COMPANY_NAME}. You retain ownership of your models and must hold valid rights before exporting or redistributing VRM files.</p>`},
    'privacy.html':{title:'Privacy Policy',body:`
<p class="legal-notice">Policy ${POLICY_VERSION} · ${COMPANY_NAME}. All 3D parsing, inspection, preview, and VRM 1.0 export happen locally inside your browser memory without uploading models.</p>
<h2>Operator &amp; Contact</h2><p>This website is built and operated by ${COMPANY_NAME}. Reach out through <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a> without attaching confidential contracts or private models.</p>
<h2>Models, Inputs &amp; Local Storage</h2><p>Selected GLB files, metadata, rights statements, and checkboxes are processed strictly in-memory and never sent to ${COMPANY_NAME} servers, analytics SDKs, or AI APIs. Optional author presets and language preferences are stored only in your browser's <code>localStorage</code> when selected.</p>
<h2>Static Hosting Logs</h2><p>When accessed via GitHub Pages or another static host, the hosting provider may log standard HTTP requests (IP, timestamp, asset paths) to serve HTML/JS files.</p>`},
    'licenses.html':{title:'Open-Source & Model Licenses',body:`
<p class="legal-notice">Policy ${POLICY_VERSION} · ${COMPANY_NAME}. Software licenses, ${COMPANY_NAME} brand assets, file format specs, and user models are legally distinct.</p>
<h2>Company &amp; Open-Core Attribution</h2><p>This website, UI, and Pro commercial assets are created by and belong to ${COMPANY_NAME} (${COPYRIGHT_NOTICE}). Open-core browser runtime packages (Three.js and @pixiv/three-vrm) are MIT-licensed: <a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>.</p>
<h2>Build &amp; Validation Tools</h2><p>esbuild (MIT) and Khronos glTF-Validator (Apache 2.0) are used only during development/testing: <a href="./DEVELOPMENT-LICENSES.txt">DEVELOPMENT-LICENSES.txt</a>.</p>
<h2>Built-in Sample &amp; User Models</h2><p>The procedural Forge Robot sample is provided under CC0 1.0. User models retain their original <code>asset.copyright</code>, extras, and user-supplied rights records.</p>`},
    'format-rights.html':{title:'Format Rights & Royalty Scope',body:`
<p class="legal-notice">Checked 2026-11-30 by ${COMPANY_NAME} against public documentation. Not a global patent Freedom-to-Operate (FTO) opinion.</p>
<h2>GLB Input / VRM Output Royalties</h2><p>No per-file or per-conversion format royalty requirement was found in reviewed public Khronos or VRM documentation. ${COMPANY_NAME} charges no format fee.</p>
<h2>Official References</h2><ul><li><a href="https://www.khronos.org/conformance/adopters/file-format-adopter-program/" target="_blank" rel="noopener noreferrer">Khronos File Format Adopter Program</a></li><li><a href="https://github.com/KhronosGroup/glTF/blob/main/LICENSES/LicenseRef-KhronosSpecCopyright.txt" target="_blank" rel="noopener noreferrer">glTF Specification Copyright Terms</a></li><li><a href="https://vrm.dev/licenses/1.0/" target="_blank" rel="noopener noreferrer">VRM Public License 1.0</a></li><li><a href="https://github.com/pixiv/three-vrm/blob/dev/LICENSE" target="_blank" rel="noopener noreferrer">three-vrm MIT License</a></li></ul>`},
    'pro-license.html':{title:'Pro & Commercial License',body:`
<p class="legal-notice">This website and its commercial Pro distributions are created by and belong to <strong>${COMPANY_NAME}</strong> (${COPYRIGHT_NOTICE}).</p>
<h2>Free Open-Core Web Edition</h2><ul><li>100% client-side GLB → VRM 1.0 conversion built by ${COMPANY_NAME} with unlimited single-file exports and zero model uploads.</li><li>Humanoid bone &amp; expression mapping, safe root-mesh hierarchy fix, optional MToon 1.0 shading, and validation reports.</li></ul>
<h2>Pro &amp; Commercial Edition (${COMPANY_NAME} Asset)</h2><ul><li><strong>Studio / Commercial Team License</strong>: Notice-free / white-label builds and commercial pipeline support.</li><li><strong>Pro Tooling Add-ons</strong>: Headless batch CLI converter, automated rigging bridge, SpringBone physics authoring, and VRMA export.</li></ul>
<h2>Support or Purchase</h2><p>If this tool helps you, please consider supporting <strong>$0.99 USD per conversion</strong> to help keep ${COMPANY_NAME} running without ads:</p><ul><li><strong>GitHub Sponsors</strong>: <a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">${LINKS.sponsor}</a></li><li><strong>Solana (SOL / USDC — Solana network ONLY)</strong>: <code>${DONATE.solanaAddress}</code> (<a href="${DONATE.solscanUrl}" target="_blank" rel="noopener noreferrer">Solscan</a>)</li><li><strong>Commercial Inquiries</strong>: <a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Pro License Details</a></li></ul>`},
  },
  'zh-Hant':{
    'terms.html':{title:'使用條款',body:`
<p class="legal-notice">本網站由 <strong>${COMPANY_NAME}</strong> 公司建立、營運並歸其所有（${COPYRIGHT_NOTICE}，版本 ${APP_VERSION}，文件版本 ${POLICY_VERSION}）。單檔轉換核心免費且不限次數；進階工具與商業授權見 <a href="./pro-license.zh-Hant.html">Pro 與商業授權</a>。</p>
<h2>公司歸屬與服務範圍</h2><p>${COMPANY_NAME} 網站、品牌名稱、介面設計與 Pro 商業版均由 ${COMPANY_NAME} 建立並屬於其公司資產；網頁核心程式碼依 MIT 授權公開。本網站並非 Khronos、VRM Consortium 或 pixiv 官方產品。聯絡 ${COMPANY_NAME} 請透過 <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a>。</p>
<h2>模型所有權與權利確認</h2><p>載入檔案不會將你的 3D 模型所有權移轉給 ${COMPANY_NAME}。你仍保有原模型權利，並須確保具備合法轉換與使用條件之權限。</p>`},
    'privacy.html':{title:'隱私說明',body:`
<p class="legal-notice">版本 ${POLICY_VERSION} · ${COMPANY_NAME}。所有 3D 解析與 VRM 1.0 轉換皆在使用者瀏覽器記憶體內完成，不上傳模型。</p>
<h2>營運與資料流</h2><p>本網站由 ${COMPANY_NAME} 建立與維護。GLB 模型、來源文字與權利勾選均不傳送到 ${COMPANY_NAME} 伺服器，亦不含追蹤分析或廣告 SDK；僅在你主動選擇記住作者預設或語系時存於瀏覽器 <code>localStorage</code>。靜態託管平台（如 GitHub Pages）仍會依其政策處理標準 HTTP 連線紀錄。</p>`},
    'licenses.html':{title:'開源元件與模型授權聲明',body:`
<p class="legal-notice">版本 ${POLICY_VERSION} · ${COMPANY_NAME}。網站品牌與資產歸屬、開源軟體授權與使用者模型權利彼此獨立。</p>
<h2>公司資產與開源套件</h2><p>本網站、品牌識別與 Pro 商業工具由 ${COMPANY_NAME} 建立並歸其所有（${COPYRIGHT_NOTICE}）。瀏覽器打包之 Three.js 與 @pixiv/three-vrm 採 MIT 授權：<a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>。開發期工具見 <a href="./DEVELOPMENT-LICENSES.txt">DEVELOPMENT-LICENSES.txt</a>。</p>`},
    'format-rights.html':{title:'格式權利與費用查核範圍',body:`
<p class="legal-notice">查核日期：2026-11-30（${COMPANY_NAME} 整理）。為公開官方文件有限查核，非全球專利 FTO 法律意見。</p>
<h2>格式權利金查核摘要</h2><p>依 Khronos Adopter 公開條款、glTF 規格著作權與 VRM Public License 1.0，未見僅因讀取 GLB／輸出 VRM 而須按次繳納格式權利金之條款，${COMPANY_NAME} 亦不收格式費。</p>`},
    'pro-license.html':{title:'Pro 與商業授權',body:`
<p class="legal-notice">本網站及 Pro 商業授權版本由 <strong>${COMPANY_NAME}</strong> 公司建立並擁有完整資產權利（${COPYRIGHT_NOTICE}）。</p>
<h2>免費核心版與 Pro 規劃</h2><ul><li><strong>免費網頁核心版</strong>：由 ${COMPANY_NAME} 開發，100% 瀏覽器離線轉換、不限次數、非根節點蒙皮修復、MToon 1.0 選項。</li><li><strong>Pro / 商業授權（${COMPANY_NAME} 商業產品）</strong>：工作室去提醒客製版、批次 CLI 工具、自動綁骨橋接、SpringBone 物理編輯與 VRMA 匯出。</li></ul>
<p>如果好用，希望每個轉換方案能支持 <strong>$0.99 美元</strong>，以維持 ${COMPANY_NAME} 基本運作且全程無廣告：</p><ul><li><strong>GitHub Sponsors</strong>：<a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">${LINKS.sponsor}</a></li><li><strong>Solana 網路打賞（僅限 Solana 鏈 SOL / USDC）</strong>：<code>${DONATE.solanaAddress}</code>（<a href="${DONATE.solscanUrl}" target="_blank" rel="noopener noreferrer">Solscan 查帳</a>）</li><li><strong>商業授權說明</strong>：<a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Pro 授權詳情</a></li></ul>`},
  },
  ja:{
    'terms.html':{title:'利用規約',body:`
<p class="legal-notice">本ウェブサイトは <strong>${COMPANY_NAME}</strong> により制作・運営され、同社の資産に属します（${COPYRIGHT_NOTICE}、v${APP_VERSION}、ポリシー ${POLICY_VERSION}）。</p>
<h2>所有権・連絡先・権利</h2><p>本サイト・ブランド・Pro 商用製品に関する権利は ${COMPANY_NAME} に帰属します（コア Web コードは MIT）。モデル自体の所有権は常にユーザーに帰属し、${COMPANY_NAME} に移転することはありません。お問い合わせは <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a> までお願いします。</p>`},
    'privacy.html':{title:'プライバシーポリシー',body:`
<p class="legal-notice">ポリシー ${POLICY_VERSION} · ${COMPANY_NAME}。すべての解析と VRM 1.0 変換はブラウザメモリ内で完結し、モデルは送信されません。</p>
<p>広告・アクセス解析は含まれません。設定保存または言語切替時のみブラウザの <code>localStorage</code> を使用します。静的ホスティング側の通信ログにはホスティング元の規約が適用されます。</p>`},
    'licenses.html':{title:'OSS・モデルライセンス',body:`
<p class="legal-notice">ポリシー ${POLICY_VERSION} · ${COMPANY_NAME}。</p>
<p>本ウェブサイトおよびブランド資産は ${COMPANY_NAME} が制作・所有しています（${COPYRIGHT_NOTICE}）。Three.js / @pixiv/three-vrm は MIT ライセンスです：<a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>。</p>`},
    'format-rights.html':{title:'フォーマット権利確認範囲',body:`
<p class="legal-notice">2026-11-30 時点の公開文書確認（${COMPANY_NAME}）。法的助言ではありません。</p>
<p>Khronos・VRM 公開資料において GLB 読込や VRM 出力に対する都度ロイヤリティ規定は確認されていません。</p>`},
    'pro-license.html':{title:'Pro・商用ライセンス',body:`
<p class="legal-notice">本サイトおよび Pro ライセンスは <strong>${COMPANY_NAME}</strong> が開発・所有しています（${COPYRIGHT_NOTICE}）。</p>
<p>詳細は <a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Pro ライセンス案内</a> または <a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">${COMPANY_NAME} を支援</a> をご覧ください。</p>`}
  },
  es:{
    'terms.html':{title:'Términos de uso',body:`
<p class="legal-notice">Este sitio web ha sido creado por, operado por y es un activo de <strong>${COMPANY_NAME}</strong> (${COPYRIGHT_NOTICE}, v${APP_VERSION}, política ${POLICY_VERSION}).</p>
<h2>Propiedad y derechos</h2><p>La marca, diseño del sitio y módulos Pro pertenecen a ${COMPANY_NAME}. El núcleo web se publica bajo licencia MIT. Tus modelos 3D siguen siendo tuyos y nunca pasan a ser propiedad de ${COMPANY_NAME}. Contacto vía <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a>.</p>`},
    'privacy.html':{title:'Política de privacidad',body:`
<p class="legal-notice">Política ${POLICY_VERSION} · ${COMPANY_NAME}. Todo el procesamiento VRM 1.0 ocurre localmente en tu navegador sin subir archivos.</p>
<p>Sin rastreadores ni anuncios. Solo tus preferencias guardadas voluntariamente usan <code>localStorage</code>.</p>`},
    'licenses.html':{title:'Licencias OSS y modelos',body:`
<p class="legal-notice">Política ${POLICY_VERSION} · ${COMPANY_NAME}.</p>
<p>Sitio web y activos propiedad de ${COMPANY_NAME} (${COPYRIGHT_NOTICE}). Componentes MIT: <a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>.</p>`},
    'format-rights.html':{title:'Alcance de derechos de formato',body:`
<p class="legal-notice">Revisado el 2026-11-30 por ${COMPANY_NAME}. No constituye opinión legal ni FTO.</p>
<p>No se hallaron regalías por archivo al leer GLB o exportar VRM en los documentos públicos revisados.</p>`},
    'pro-license.html':{title:'Licencia Pro y Comercial',body:`
<p class="legal-notice">Este sitio y sus ediciones Pro son creados y propiedad de <strong>${COMPANY_NAME}</strong> (${COPYRIGHT_NOTICE}).</p>
<p>Más detalles en <a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Licencia Pro</a> o <a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">Patrocinar a ${COMPANY_NAME}</a>.</p>`}
  },
  fr:{
    'terms.html':{title:'Conditions d’utilisation',body:`
<p class="legal-notice">Ce site web est créé, exploité et détenu en tant qu’actif par <strong>${COMPANY_NAME}</strong> (${COPYRIGHT_NOTICE}, v${APP_VERSION}, politique ${POLICY_VERSION}).</p>
<h2>Propriété et droits</h2><p>La marque, le site et les éditions commerciales Pro appartiennent à ${COMPANY_NAME}. Le cœur web est sous licence MIT. Vos modèles 3D restent votre propriété. Contact via <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a>.</p>`},
    'privacy.html':{title:'Politique de confidentialité',body:`
<p class="legal-notice">Politique ${POLICY_VERSION} · ${COMPANY_NAME}. Toute conversion VRM 1.0 s’exécute localement dans votre navigateur sans envoi serveur.</p>
<p>Aucun traceur ni publicité. Seules vos préférences enregistrées volontairement utilisent <code>localStorage</code>.</p>`},
    'licenses.html':{title:'Licences OSS et modèles',body:`
<p class="legal-notice">Politique ${POLICY_VERSION} · ${COMPANY_NAME}.</p>
<p>Site et actifs créés par et propriété de ${COMPANY_NAME} (${COPYRIGHT_NOTICE}). Composants MIT : <a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>.</p>`},
    'format-rights.html':{title:'Portée des droits de format',body:`
<p class="legal-notice">Vérification documentaire du 2026-11-30 par ${COMPANY_NAME}. Ne constitue pas un avis juridique.</p>
<p>Aucune redevance par fichier relevée pour la lecture GLB ou l’export VRM dans les documents publics consultés.</p>`},
    'pro-license.html':{title:'Licence Pro & Commerciale',body:`
<p class="legal-notice">Ce site et ses éditions Pro sont créés et détenus par <strong>${COMPANY_NAME}</strong> (${COPYRIGHT_NOTICE}).</p>
<p>Voir <a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Détails Licence Pro</a> ou <a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">Soutenir ${COMPANY_NAME}</a>.</p>`}
  }
};

export function getLegalPages(lang='en'){
  return PAGES_BY_LANG[LOCALES.includes(lang)?lang:'en'];
}

export const legalPages=PAGES_BY_LANG.en;

export function renderLegalPage(filename,page,lang='en'){
  const code=LOCALES.includes(lang)?lang:'en';
  const ui=LEGAL_UI[code];
  const pages=getLegalPages(code);
  const backHref=code==='en'?'./':`./index.${code}.html`;
  const langSwitcher=LOCALES.map(l=>`<a href="./${legalFilenameForLang(filename,l)}"${l===code?' aria-current="page"':''}>${LOCALE_NAMES[l]}</a>`).join('');
  return `<!doctype html><html lang="${ui.htmlLang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="author" content="${COMPANY_NAME}"><title>${page.title} · ${COMPANY_NAME}</title><link rel="stylesheet" href="./style.css"></head><body><header><a class="brand" href="${backHref}">◇ AVATAR <strong>FORGE</strong></a><span class="version">${EDITION_LABEL}</span></header><main class="legal-page"><div class="legal-lang-bar" aria-label="Language">${langSwitcher}</div><a href="${backHref}">${ui.back}</a><h1>${page.title}</h1><p class="muted">${ui.ver}</p><article>${page.body}</article><nav class="legal-links" aria-label="${ui.navLabel}">${Object.entries(pages).map(([file,p])=>`<a href="./${legalFilenameForLang(file,code)}"${file===filename?' aria-current="page"':''}>${p.title}</a>`).join('')}</nav></main><footer><strong>${COMPANY_NAME}</strong> <span>${ui.footer}</span></footer></body></html>`;
}
