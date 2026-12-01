import {APP_NAME,APP_VERSION,EDITION_LABEL,POLICY_VERSION,LINKS} from './config.mjs';
import {LOCALES,LOCALE_NAMES} from './i18n.mjs';

export function legalFilenameForLang(baseFile,lang='en'){
  if(!LOCALES.includes(lang)||lang==='en')return baseFile;
  return baseFile.replace(/\.html$/,`.${lang}.html`);
}

const LEGAL_UI={
  en:{back:'Back to Converter',ver:`Version ${APP_VERSION} · Policy ${POLICY_VERSION}`,navLabel:'Legal and licensing documents',footer:`Open-Core Public Tool · Not an official Khronos/VRM certification`,htmlLang:'en'},
  'zh-Hant':{back:'返回轉換工具',ver:`版本 ${APP_VERSION} · 文件版本 ${POLICY_VERSION}`,navLabel:'法律與授權文件',footer:`Open-Core 公開工具 · 非官方格式認證產品`,htmlLang:'zh-Hant'},
  ja:{back:'変換ツールに戻る',ver:`バージョン ${APP_VERSION} · ポリシー ${POLICY_VERSION}`,navLabel:'規約とライセンス文書',footer:`Open-Core 公開ツール · 非公式プロトタイプ`,htmlLang:'ja'},
  es:{back:'Volver al conversor',ver:`Versión ${APP_VERSION} · Política ${POLICY_VERSION}`,navLabel:'Documentos legales y de licencia',footer:`Herramienta pública Open-Core · Sin certificación oficial`,htmlLang:'es'},
  fr:{back:'Retour au convertisseur',ver:`Version ${APP_VERSION} · Politique ${POLICY_VERSION}`,navLabel:'Documents juridiques et licences',footer:`Outil public Open-Core · Sans certification officielle`,htmlLang:'fr'}
};

const PAGES_BY_LANG={
  en:{
    'terms.html':{title:'Terms of Use',body:`
<p class="legal-notice">This is the public Open-Core web edition of ${APP_NAME} (v${APP_VERSION}, policy ${POLICY_VERSION}). Single-model browser conversion is free with unlimited runs. See <a href="./pro-license.html">Pro &amp; Commercial License</a> for studio/CLI options. These terms do not grant third-party asset rights and are not legal advice.</p>
<h2>Service &amp; Contact</h2><p>${APP_NAME} is an independent GLB to VRM 1.0 utility and is not an official product or certification of Khronos, VRM Consortium, or pixiv. For bug reports, rights inquiries, or privacy requests, please use <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a> and do not upload restricted models or sensitive personal data.</p>
<h2>Scope &amp; Open-Core Model</h2><p>This free web core provides local inspection, bone/expression mapping, safe root-mesh promotion, optional MToon 1.0 shading, and VRM 1.0 export. It follows a gentle WinRAR-style licensing model: personal and daily conversions are forever free without limits; commercial pipelines, team seats, or batch CLI tools are offered under <a href="./pro-license.html">Pro &amp; Commercial License</a>. We charge zero format royalties for reading GLB or writing VRM.</p>
<h2>Model Rights &amp; Output Terms</h2><p>Loading a file never transfers ownership to this project. You must hold valid rights or explicit authorization for every mesh, texture, and accessory before exporting VRM or setting VRM usage terms. Purchasing or downloading a model does not automatically grant relicensing rights.</p>
<h2>Local Processing &amp; Limitations</h2><p>Models, rights text, and checkboxes stay in your browser memory and are not uploaded. This core edition does not auto-rig unrigged models, fix A-pose, or generate missing blendshapes or spring-bone physics. Always keep backups and test outputs in your target VRM application.</p>`},
    'privacy.html':{title:'Privacy Policy',body:`
<p class="legal-notice">Policy ${POLICY_VERSION}. All 3D parsing, inspection, preview, and VRM 1.0 export happen locally inside your browser memory without uploading models.</p>
<h2>Controller &amp; Contact</h2><p>Maintained via the public repository. Reach out through <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a> without attaching confidential contracts or private models.</p>
<h2>Models, Inputs &amp; Local Storage</h2><p>Selected GLB files, metadata, rights statements, and checkboxes are processed strictly in-memory and never sent to a conversion server, analytics SDK, or AI API. Only if you explicitly click "Save Author &amp; Terms Preset Locally" or switch UI language is that preference stored in your browser's <code>localStorage</code> (never the model file or rights checkboxes), and you can clear it anytime.</p>
<h2>Static Hosting Logs</h2><p>When accessed via GitHub Pages or another static host, the hosting provider may log standard HTTP requests (IP, timestamp, asset paths) to serve HTML/JS files. You may also run this repository completely offline locally.</p>`},
    'licenses.html':{title:'Open-Source & Model Licenses',body:`
<p class="legal-notice">Policy ${POLICY_VERSION}. Software licenses, file format specs, the built-in sample model, and user models are legally distinct.</p>
<h2>Browser Runtime Components</h2><p>Bundled Three.js and @pixiv/three-vrm packages are MIT-licensed. Full license texts and component manifests generated at build time are available here: <a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>.</p>
<h2>Build &amp; Validation Tools</h2><p>esbuild (MIT) and Khronos glTF-Validator (Apache 2.0) are used only during development/testing and are not shipped to the browser runtime: <a href="./DEVELOPMENT-LICENSES.txt">DEVELOPMENT-LICENSES.txt</a>.</p>
<h2>Built-in Sample &amp; User Models</h2><p>The procedural Forge Robot sample is provided under CC0 1.0. User models retain their original <code>asset.copyright</code>, extras, and user-supplied rights records; VRM 1.0 <code>licenseUrl</code> points to the VRM Public License while source terms go to <code>otherLicenseUrl</code> and <code>thirdPartyLicenses</code>.</p>`},
    'format-rights.html':{title:'Format Rights & Royalty Scope',body:`
<p class="legal-notice">Checked 2026-11-30 against public documentation. This is a limited technical/documentation check, not a global patent Freedom-to-Operate (FTO) opinion.</p>
<h2>GLB Input / VRM Output Royalties</h2><p>No per-file or per-conversion format royalty requirement was found in the reviewed public Khronos File Format Adopter terms, glTF spec copyright notice, VRM Consortium historical materials, or VRM Public License 1.0. This project charges no format fee. Specification copyright licenses do not grant patent or trademark rights.</p>
<h2>Official References</h2><ul><li><a href="https://www.khronos.org/conformance/adopters/file-format-adopter-program/" target="_blank" rel="noopener noreferrer">Khronos File Format Adopter Program</a></li><li><a href="https://github.com/KhronosGroup/glTF/blob/main/LICENSES/LicenseRef-KhronosSpecCopyright.txt" target="_blank" rel="noopener noreferrer">glTF Specification Copyright Terms</a></li><li><a href="https://vrm.dev/licenses/1.0/" target="_blank" rel="noopener noreferrer">VRM Public License 1.0</a></li><li><a href="https://github.com/pixiv/three-vrm/blob/dev/LICENSE" target="_blank" rel="noopener noreferrer">three-vrm MIT License</a></li></ul>`},
    'pro-license.html':{title:'Pro & Commercial License',body:`
<p class="legal-notice">${APP_NAME} uses an Open-Core + WinRAR model: the open-source web converter is free forever with unlimited conversions; commercial teams and power tools are supported via Pro licenses.</p>
<h2>Free Open-Core Web Edition</h2><ul><li>100% client-side GLB → VRM 1.0 conversion with unlimited single-file exports and zero model uploads.</li><li>Humanoid bone &amp; expression mapping, safe root-mesh hierarchy fix, optional MToon 1.0 shading, and validation reports.</li></ul>
<h2>Pro &amp; Commercial Edition (Roadmap &amp; Licensing)</h2><ul><li><strong>Studio / Commercial Team License</strong>: Notice-free / white-label builds and commercial pipeline support.</li><li><strong>Pro Tooling Add-ons</strong>: Headless batch CLI converter, automated rigging bridge, SpringBone physics authoring, and VRMA export.</li></ul>
<h2>Support or Purchase</h2><p>Visit <a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Pro License Details</a> or <a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">Sponsor on GitHub</a> to support ongoing development.</p>`}
  },
  'zh-Hant':{
    'terms.html':{title:'使用條款',body:`
<p class="legal-notice">本工具為公開提供的 Open-Core 網頁核心版（版本 ${APP_VERSION}，文件版本 ${POLICY_VERSION}）。單檔轉換核心免費且不限次數；進階工具與商業授權見 <a href="./pro-license.zh-Hant.html">Pro 與商業授權</a>。本條款不授予第三方模型權利，亦非法律意見。</p>
<h2>服務與聯絡</h2><p>${APP_NAME} 是獨立維護的 GLB 轉 VRM 1.0 工具，並非 Khronos、VRM Consortium 或 pixiv 官方產品或認證。回報問題或隱私／權利詢問請透過 <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a>，勿直接傳送受限模型或敏感個資。</p>
<h2>Open-Core 模式與模型權利</h2><p>個人與日常轉換永久免費；商業團隊、批次 CLI 或進階工具包請見 <a href="./pro-license.zh-Hant.html">Pro 與商業授權</a>。僅權利人或取得明確授權者可輸出並設定 VRM 條件；購買模型本身不等於具備再授權權利。</p>`},
    'privacy.html':{title:'隱私說明',body:`
<p class="legal-notice">版本 ${POLICY_VERSION}。所有 3D 解析與 VRM 1.0 轉換皆在使用者瀏覽器記憶體內完成，不上傳模型。</p>
<h2>模型資料與本機儲存</h2><p>GLB 模型、來源文字與權利勾選均不傳送到後端伺服器，亦不含追蹤分析或廣告 SDK。僅在你主動點選「記住作者與常用輸出條件」或切換介面語系時，才會將該偏好存於瀏覽器 <code>localStorage</code>（不含模型檔案與權利勾選），並可隨時清除。</p>
<h2>靜態主機紀錄</h2><p>透過 GitHub Pages 等靜態託管平台開啟時，平台僅會依其政策處理標準網頁資產 HTTP 連線紀錄。</p>`},
    'licenses.html':{title:'開源元件與模型授權聲明',body:`
<p class="legal-notice">版本 ${POLICY_VERSION}。網頁程式元件、檔案格式、範例模型與使用者模型權利彼此獨立。</p>
<h2>開源套件與範例</h2><p>瀏覽器打包之 Three.js 與 @pixiv/three-vrm 採 MIT 授權：<a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>。開發期工具（esbuild、gltf-validator）見 <a href="./DEVELOPMENT-LICENSES.txt">DEVELOPMENT-LICENSES.txt</a>。內建範例模型為 CC0 1.0。</p>`},
    'format-rights.html':{title:'格式權利與費用查核範圍',body:`
<p class="legal-notice">查核日期：2026-11-30。為公開官方文件有限查核，非全球專利 FTO 法律意見。</p>
<h2>格式權利金查核摘要</h2><p>依 Khronos Adopter 公開條款、glTF 規格著作權、VRM Consortium 公開介紹與 VRM Public License 1.0，未見僅因接受 GLB／輸出 VRM 而須按次繳納格式權利金之條款，本工具亦不收格式費。規格著作權授權不等同專利或商標授權。</p>`},
    'pro-license.html':{title:'Pro 與商業授權',body:`
<p class="legal-notice">${APP_NAME} 採用 Open-Core ＋ WinRAR 授權模式：GitHub 公開核心網頁版永久免費且不限轉換次數；商業團隊授權與進階工具採付費支持。</p>
<h2>免費核心版與 Pro 規劃</h2><ul><li><strong>免費網頁核心版</strong>：100% 瀏覽器離線轉換、不限次數、骨架與表情對應、非根節點蒙皮修復、MToon 1.0 選項。</li><li><strong>Pro / 商業授權</strong>：工作室無提醒客製版、批次 CLI 工具、自動綁骨橋接、SpringBone 物理編輯與 VRMA 匯出。</li></ul>
<p>前往 <a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Pro 授權詳情</a> 或 <a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">GitHub Sponsors</a> 支持開發。</p>`}
  },
  ja:{
    'terms.html':{title:'利用規約',body:`
<p class="legal-notice">${APP_NAME} の公開 Open-Core Web 版（v${APP_VERSION}、ポリシー ${POLICY_VERSION}）です。単体変換は回数無制限で無料です。商用・CLI 機能は <a href="./pro-license.ja.html">Pro・商用ライセンス</a> をご覧ください。</p>
<h2>サービス・連絡先・権利</h2><p>本ツールは独立した非公式ツールであり、Khronos・VRM Consortium・pixiv の認定製品ではありません。ご連絡は <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a> までお願いします。モデルの著作権者または明示的許諾を得た場合のみ VRM を出力・条件設定できます。</p>`},
    'privacy.html':{title:'プライバシーポリシー',body:`
<p class="legal-notice">ポリシー ${POLICY_VERSION}。すべての解析と VRM 1.0 変換はブラウザメモリ内で完結し、モデルは送信されません。</p>
<h2>ローカル保存とアクセスログ</h2><p>広告・アクセス解析は含まれません。「プリセット保存」または言語切替を操作した場合のみブラウザの <code>localStorage</code> に設定（モデル本体や権利チェックを除く）を保存します。GitHub Pages 等の静的ホスティングの通常通信ログについてはホスティング元の規約が適用されます。</p>`},
    'licenses.html':{title:'OSS・モデルライセンス',body:`
<p class="legal-notice">ポリシー ${POLICY_VERSION}。ソフトウェアライセンスとユーザーモデルの権利は独立しています。</p>
<p>Three.js および @pixiv/three-vrm は MIT ライセンスです：<a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>。開発ツールは <a href="./DEVELOPMENT-LICENSES.txt">DEVELOPMENT-LICENSES.txt</a> をご参照ください。</p>`},
    'format-rights.html':{title:'フォーマット権利確認範囲',body:`
<p class="legal-notice">2026-11-30 時点の公開文書確認に基づく情報であり、法的助言ではありません。</p>
<p>Khronos File Format Adopter 規約・glTF 仕様著作権・VRM Public License 1.0 の公開範囲において、GLB 読込や VRM 出力のみに対する都度ロイヤリティ規定は確認されていません。仕様著作権の許諾は特許・商標許諾とは異なります。</p>`},
    'pro-license.html':{title:'Pro・商用ライセンス',body:`
<p class="legal-notice">${APP_NAME} は Open-Core ＋ WinRAR モデルを採用しています。Web コア版は個人利用永久無料、商用チーム利用や一括 CLI ツールは Pro ライセンスで提供予定です。</p>
<p>詳細は <a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Pro ライセンス案内</a> または <a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">GitHub Sponsors</a> をご覧ください。</p>`}
  },
  es:{
    'terms.html':{title:'Términos de uso',body:`
<p class="legal-notice">Edición web pública Open-Core de ${APP_NAME} (v${APP_VERSION}, política ${POLICY_VERSION}). Conversión individual gratuita e ilimitada. Consulta <a href="./pro-license.es.html">Licencia Pro y Comercial</a>.</p>
<h2>Servicio y derechos</h2><p>Herramienta independiente sin afiliación oficial con Khronos, VRM Consortium o pixiv. Contacto vía <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a>. Solo exporta VRM si posees derechos o permiso explícito sobre todos los recursos.</p>`},
    'privacy.html':{title:'Política de privacidad',body:`
<p class="legal-notice">Política ${POLICY_VERSION}. Todo el análisis y la conversión VRM 1.0 ocurren en memoria del navegador sin subir archivos.</p>
<p>Sin rastreadores ni anuncios. Solo los ajustes de idioma o preset de autor (si los guardas explícitamente) usan <code>localStorage</code>. Los alojamientos estáticos como GitHub Pages pueden registrar solicitudes HTTP estándar de archivos estáticos.</p>`},
    'licenses.html':{title:'Licencias OSS y modelos',body:`
<p class="legal-notice">Política ${POLICY_VERSION}.</p>
<p>Componentes MIT: <a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>. Herramientas de desarrollo: <a href="./DEVELOPMENT-LICENSES.txt">DEVELOPMENT-LICENSES.txt</a>. El modelo de ejemplo está bajo CC0 1.0.</p>`},
    'format-rights.html':{title:'Alcance de derechos de formato',body:`
<p class="legal-notice">Revisado el 2026-11-30 sobre documentación pública. No constituye opinión legal ni FTO de patentes.</p>
<p>No se hallaron regalías por archivo al leer GLB o exportar VRM en los términos públicos revisados de Khronos o VRM. El copyright de especificaciones no implica licencia de patentes ni marcas.</p>`},
    'pro-license.html':{title:'Licencia Pro y Comercial',body:`
<p class="legal-notice">${APP_NAME} sigue un modelo Open-Core + WinRAR: web gratuita ilimitada para uso personal; licencias comerciales y CLI por lotes en edición Pro.</p>
<p>Más detalles en <a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Licencia Pro</a> o <a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">Patrocinar en GitHub</a>.</p>`}
  },
  fr:{
    'terms.html':{title:'Conditions d’utilisation',body:`
<p class="legal-notice">Édition web publique Open-Core de ${APP_NAME} (v${APP_VERSION}, politique ${POLICY_VERSION}). Conversions unitaires gratuites et illimitées. Voir <a href="./pro-license.fr.html">Licence Pro &amp; Commerciale</a>.</p>
<h2>Service et droits</h2><p>Outil indépendant sans certification officielle de Khronos, VRM Consortium ou pixiv. Contact via <a href="${LINKS.issues}" target="_blank" rel="noopener noreferrer">GitHub Issues</a>. N’exportez un VRM que si vous détenez les droits ou une autorisation explicite sur l’ensemble des ressources.</p>`},
    'privacy.html':{title:'Politique de confidentialité',body:`
<p class="legal-notice">Politique ${POLICY_VERSION}. L’analyse et la conversion VRM 1.0 s’exécutent entièrement dans votre navigateur sans envoi serveur.</p>
<p>Aucun traceur ni publicité. Seule la préférence de langue ou le préréglage d’auteur enregistré volontairement utilise <code>localStorage</code>. L’hébergeur statique (ex. GitHub Pages) peut journaliser les requêtes HTTP standards des ressources web.</p>`},
    'licenses.html':{title:'Licences OSS et modèles',body:`
<p class="legal-notice">Politique ${POLICY_VERSION}.</p>
<p>Composants MIT : <a href="./THIRD-PARTY-LICENSES.txt">THIRD-PARTY-LICENSES.txt</a> · <a href="./runtime-components.json">runtime-components.json</a>. Outils de build : <a href="./DEVELOPMENT-LICENSES.txt">DEVELOPMENT-LICENSES.txt</a>. Le modèle d’exemple est sous CC0 1.0.</p>`},
    'format-rights.html':{title:'Portée des droits de format',body:`
<p class="legal-notice">Vérification documentaire du 2026-11-30. Ne constitue pas un avis juridique ou FTO sur brevets.</p>
<p>Aucune redevance par fichier pour la lecture GLB ou l’export VRM n’a été relevée dans les documents publics Khronos ou VRM consultés. Le droit d’auteur des spécifications n’accorde pas de licence de brevet ou de marque.</p>`},
    'pro-license.html':{title:'Licence Pro & Commerciale',body:`
<p class="legal-notice">${APP_NAME} adopte un modèle Open-Core + WinRAR : cœur web gratuit et illimité ; licences commerciales et outils CLI en édition Pro.</p>
<p>Voir <a href="${LINKS.proLicense}" target="_blank" rel="noopener noreferrer">Détails Licence Pro</a> ou <a href="${LINKS.sponsor}" target="_blank" rel="noopener noreferrer">Soutenir sur GitHub</a>.</p>`}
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
  return `<!doctype html><html lang="${ui.htmlLang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${page.title} · ${APP_NAME}</title><link rel="stylesheet" href="./style.css"></head><body><header><a class="brand" href="${backHref}">◇ AVATAR <strong>FORGE</strong></a><span class="version">${EDITION_LABEL}</span></header><main class="legal-page"><div class="legal-lang-bar" aria-label="Language">${langSwitcher}</div><a href="${backHref}">${ui.back}</a><h1>${page.title}</h1><p class="muted">${ui.ver}</p><article>${page.body}</article><nav class="legal-links" aria-label="${ui.navLabel}">${Object.entries(pages).map(([file,p])=>`<a href="./${legalFilenameForLang(file,code)}"${file===filename?' aria-current="page"':''}>${p.title}</a>`).join('')}</nav></main><footer>AVATAR FORGE <span>${ui.footer}</span></footer></body></html>`;
}
