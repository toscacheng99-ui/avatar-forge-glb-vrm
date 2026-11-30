# Avatar Forge · 免費 GLB 轉 VRM 原型

版本：0.2.0，2026-11-30。維持私人測試；沒有切換公開。

本版加入每份模型的權利依據、權利人／明確授權者選擇、原條款保留、明確輸出條件及本版文件確認。僅持有、購買或不確定權限者可預覽，不輸出。勾選不是網站審核或權利人授權證明。

網站內附：`terms.html`（使用條款）、`privacy.html`（隱私說明）、`licenses.html`（開源與模型授權）、`format-rights.html`（格式權利查核範圍）。公開營運者身分／專用聯絡及主機紀錄期限尚待正式公開前確認，本版使用原私人邀請管道聯絡，不虛構資料。

支援已綁骨架、T-pose、直立、正面朝 +Z、以公尺為單位的人形 GLB，輸出 VRM 1.0。所有模型處理在瀏覽器內進行，沒有後端模型上傳、外部 AI API、帳號、追蹤分析或遠端字型。網站本身仍需由網頁主機提供初次下載。

## 使用

已建置的本機預覽：http://127.0.0.1:4173

若伺服器尚未執行，可在此資料夾雙擊 `start-local.cmd`（需要 Node.js）。它只啟動本機伺服器，不安裝套件、不關閉其他程式。再用瀏覽器開啟上面的網址。不要直接雙擊 dist/index.html；ES 模組需要 HTTP 伺服器。

1. 點「載入範例角色」，或選擇自己的 GLB（最大 100 MiB）。
2. 檢查必要骨架與選用骨架，必要時手動修正下拉選單。
3. 可在表情區多選對應目標；左右眼可以共同對應眨眼。
4. 填寫模型名稱、原作者及正確使用條件。範例角色為自行生成的 CC0 素材；範例會提供已知條件，但不預勾確認。
5. 記錄權利依據、確認能設定 VRM 條件且未改寫原條款；閱讀本版使用條款及隱私說明並確認。修改來源、作者或輸出條件後須重新確認。再確認姿勢、朝向與單位，點「建立並檢查 VRM」。
6. 在 VRM 輸出預覽中測試抬手、眨眼、嘴型，下載 `.vrm` 和可選的 JSON 報告。
7. 再到你的目標 VRM 軟體檢查實際外觀、姿勢與動作。

## 已實作

- GLB 2.0 讀取、基本結構檢查與本機 3D 預覽。
- 常見 Mixamo、Unity、Blender、VRoid 類骨架名稱對應；不確定或同名時留給使用者確認。
- 必要骨架、唯一性、父子階層、關節索引及零／負縮放檢查。
- 必要及選用骨架手動對應、既有 morph targets 表情對應。
- 保留原始 buffer、網格、skin、材質、貼圖、動畫等原資料索引，加入 VRM 1.0 擴充資料。
- 作者與使用條件欄位；固定使用 VRM 1.0 授權文件網址，原模型其他授權放 otherLicenseUrl。
- 輸出後經 three-vrm 重新載入，檢查必要骨架；允許簡單動作與表情測試。
- 原創程序式範例 GLB，含骨架、蒙皮、眨眼與 aa 嘴型。
- 所有依賴打包在網站內；模型中外部 URL 不會被下載。

## 支援限制

- 不是任意 GLB 的通用自動綁骨架工具。不支援無骨架、非人形、缺必要骨架的角色。
- 原型不自動修正 A-pose、T-pose、座標方向、單位或蒙皮權重。使用者需先確認原檔條件。
- 不支援 Draco、meshopt 或 KTX2 壓縮輸入；不支援外部貼圖、外部 buffer 或多 buffer。
- 只輸出 VRM 1.0，不輸出 VRM 0.x。
- 保留標準 glTF 材質，不新增 MToon、彈簧骨骼、碰撞體、視線設定或不存在的嘴型。
- 原動畫資料保留，但 VRM 使用軟體可能不播放；不轉換為 VRMA。
- 結構與載入器通過不代表目標應用已驗證。大檔案可能因裝置記憶體與 WebGL 限制而失敗。

## 驗證結果

`npm test`：20 項通過。包括原創範例及轉換後 glTF 驗證（Khronos gltf-validator 零 errors）、binary buffer 與索引保留、three-vrm 回讀、normalized pose 更新、嘴型測試、錯誤阻擋、多網格、手動對應及無表情輸出；另驗證權限與本版確認的核心阻擋、不得使用隱含授權預設、原版權保留、第三方授權依據、文件連結與未預勾。

`npm run build`：成功，依賴完整打包。HTTP 本機首頁回應 200。

本輪瀏覽器控制工具與 Windows 畫面擷取均逾時，因此未完成實際瀏覽器點選、視覺版面、實體下載及目標 VRM 應用測試。不得把上述程式檢查稱為跨瀏覽器或目標應用驗證。

## 開發

```text
npm install
npm test
npm run build
npm start
```

`src/core.mjs` 是無 DOM 的轉換核心；`src/app.mjs` 負責 UI 與預覽；`src/demo.mjs` 建立原創測試角色。`dist/` 是可獨立部署的靜態網站，不需模型處理伺服器。

此原型未串接收費服務。後續自行使用其他主機或網域可能產生費用。

## 主要元件與規格

- Three.js 0.187.0：https://threejs.org/
- @pixiv/three-vrm 3.6.0：https://github.com/pixiv/three-vrm
- VRM 1.0：https://github.com/vrm-c/vrm-specification/tree/master/specification/VRMC_vrm-1.0
- Khronos glTF validator：https://github.com/KhronosGroup/glTF-Validator

第三方授權見 `dist/THIRD-PARTY-LICENSES.txt`（依實際瀏覽器打包輸入自動產生）、`dist/runtime-components.json`、`dist/DEVELOPMENT-LICENSES.txt` 與安裝套件原授權。缺少完整授權文字時建置會失敗。本專案未複製第三方 GLB 轉 VRM 專案的轉換程式。

## 格式權利費查核界線

2026-11-30 已讀 Khronos 檔案格式採用者計畫及 Legal Terms、glTF 規格著作權條款、VRM Consortium 歷史介紹、VRM Public License 1.0 與目前實際元件授權。未見僅接受 GLB／輸出 VRM 就須按次向上述組織繳格式權利金的條款。這不是全面專利排除或零權利金保證；未取得個別書面承諾、未作逐國專利與請求項分析，也未加入採用者／互惠專利計畫。VRM 模型授權的 royalty-free 不能當作格式專利授權。

六份官方資料原樣快照及 SHA-256 在 `test-results/legal-sources-20261130/manifest.json`，僅保存於本機，未放進網站部署資產。`scripts/snapshot-legal-sources.py` 可再次取得新快照；重新查核時應另外保存日期與版本。
