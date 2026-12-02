# PureLoom · GLB → VRM 1.0 Converter

> Give your avatar new possibilities. ／ 讓你的化身，開啟更多可能。

Created and owned by **MarisVireo（海雲森科技股份有限公司）** (`© 2026 MarisVireo｜海雲森科技股份有限公司`).
A 100% client-side, privacy-first **GLB to VRM 1.0** converter built with `three` and `@pixiv/three-vrm`, with an MIT-licensed web core and optional support for ad-free operation.

**Product**: PureLoom · **Company**: MarisVireo · **中文公司名稱**：海雲森科技股份有限公司

Give your avatar new possibilities. 讓你的化身，開啟更多可能。

**UI Languages**: English (default), 繁體中文, 日本語, Español, Français.

## Key Features

- **100% Local Processing — Zero Model Uploads**: GLB parsing, bone validation, 3D preview, and VRM 1.0 packaging run entirely inside browser memory.
- **Smart Bone & Expression Mapping**: Auto-matches Mixamo, Blender, Unity, and VRoid bone names across 15 required humanoid bones plus optional finger joints, plus multi-select morph target mapping (including paired eye blink).
- **Compatibility & Visual Enhancements**:
  - Auto-detects and safely resolves `NODE_SKINNED_MESH_NON_ROOT` (common on Blender/Mixamo exports) without modifying geometry or node indices.
  - Optional **VRM 1.0 MToon** (`VRMC_materials_mtoon`) toon shader conversion while keeping original textures.
  - Real-time bounding box & scale check (alerts on cm vs. meter scale mismatches).
  - Optional browser-local author & output terms preset memory (`Save / Clear`), without ever pre-checking rights confirmations.
- **Transparent Rights & Metadata Preservation**: Preserves source `asset.copyright` and `extras`, writes explicit VRM 1.0 licensing metadata, and exports a JSON conversion report.

## Free Core & Optional Support

- **Free Web Core (this repository)**: Unlimited single-file conversions, MIT-licensed core code including commercial use under the MIT notice requirements, no account required.
- **Future tools**: Batch conversion, SpringBone and VRMA tools are ideas for future evaluation. They are not available products or promised deliverables. See [PRO_LICENSE.md](./PRO_LICENSE.md).

## Support Ad-Free Operation

PureLoom is free. Suggested voluntary support is **US$0.99 per project** to help MarisVireo maintain ad-free operation. Conversion and downloads never require payment, and support does not purchase priority service or additional features.

- **Public Solana receiving address**: `2mUuDFyFwNi25Qv3JpM8d29FkHMQGreqvR4MvHqQMmkb` ([View address on Solscan](https://solscan.io/account/2mUuDFyFwNi25Qv3JpM8d29FkHMQGreqvR4MvHqQMmkb)).
- The website wallet link requests native SOL with no preset amount. **US$0.99 is not 0.99 SOL**; the wallet user chooses the amount and reviews fees. The link follows the [Solana Pay specification](https://docs.solanapay.com/spec).
- Only the public receiving address is in the site. Private keys and user models must never be committed.
- Traditional payment checkout is not configured; unconfigured payment links stay hidden.

## Before Publishing to GitHub

1. Check [`src/config.mjs`](./src/config.mjs) when changing the site URL, repository or approved public support links. The current repository URL is kept for compatibility with existing links.
2. In your GitHub Repository, open **Settings → Pages → Build and deployment** and set Source to **GitHub Actions**.
3. Push to `main`; [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) runs `npm test` and builds `dist/`. Pushes and pull requests do **not** deploy the site.
4. When you are ready to publish, open **Actions → Test, Build and Manually Deploy to GitHub Pages → Run workflow**, select `main`, and explicitly enable **Publish this build to GitHub Pages**. Leaving it disabled runs validation only.

The existing private Sites deployment is managed separately. Pushing this repository does not change its access settings. GitHub repository visibility and GitHub Pages access are separate settings; a private repository does not, by itself, guarantee a private Pages site. Check your GitHub plan and Pages settings before publishing.

## Local Development

```bash
npm install
npm test
npm run build
npm start
```

Open `http://127.0.0.1:4173` (or double-click `start-local.cmd` on Windows). Do not open `dist/index.html` directly via `file://`, as ES modules require HTTP serving.

## Stack & Limitations

- **Runtime**: `three`, `@pixiv/three-vrm` (MIT). Build/test tooling: `esbuild`, `gltf-validator` (dev-only).
- **Supported Input**: Rigged, upright, +Z-facing, meter-scale humanoid GLB 2.0 (max 100 MiB; Draco / meshopt / KTX2 compression and external resources are not supported).
- **Out of Scope**: Does not auto-rig unrigged meshes, auto-fix A-pose, or synthesize non-existent blendshapes or SpringBone physics.

## Support

Core conversion stays free. Suggested voluntary support: US$0.99 per project to help maintain ad-free operation. See [support information](./PRO_LICENSE.md). No payment is required for conversion or download.
