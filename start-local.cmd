@echo off
cd /d "%~dp0"
echo Avatar Forge local preview: http://127.0.0.1:4173
node scripts/serve.mjs
