# Avatar Forge · GLB → VRM 1.0 Converter

Created and owned by **AVATAR FORGE** (`© 2026 AVATAR FORGE`).  
A 100% client-side, privacy-first **GLB to VRM 1.0** converter built with `three` and `@pixiv/three-vrm`, distributed under an **Open-Core + WinRAR-style** model.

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

## Open-Core & WinRAR Licensing Model

- **Free Web Core Edition (This Repo)**: Unlimited single-file conversions forever free, MIT-licensed core code, zero login required, ready for GitHub Pages.
- **Pro & Commercial Edition**: See [PRO_LICENSE.md](./PRO_LICENSE.md) for studio/commercial team licenses, notice-free builds, batch CLI tools, and upcoming SpringBone/VRMA add-ons.

## ♥ Support Ad-Free Operations ($0.99 / Conversion)

**AVATAR FORGE** runs ad-free without locking your workflow. If you find this tool helpful, please consider supporting **$0.99 USD per conversion** to help keep the website running smoothly without ads:
- **GitHub Sponsors**: https://github.com/sponsors/toscacheng99-ui
- **Solana (SOL / USDC — Solana network ONLY)**: `2mUuDFyFwNi25Qv3JpM8d29FkHMQGreqvR4MvHqQMmkb` ([Verify on Solscan](https://solscan.io/account/2mUuDFyFwNi25Qv3JpM8d29FkHMQGreqvR4MvHqQMmkb))
  - ⚠️ Please send **ONLY on the Solana network** (do not use ERC-20 or BEP-20).

## Before Publishing to GitHub

1. Edit [`src/config.mjs`](./src/config.mjs) and replace `YOUR_GITHUB_USERNAME` with your GitHub username, repository URL, and Pro/Sponsor checkout links.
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
