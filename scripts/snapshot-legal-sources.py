"""Read-only, dated official-source snapshots; no emails or agreements submitted."""
from pathlib import Path
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import hashlib
import json

root = Path(__file__).resolve().parents[1] / 'test-results' / 'legal-sources-20261130'
root.mkdir(parents=True, exist_ok=True)
sources = [
    ('khronos-file-format-program.html', 'https://www.khronos.org/conformance/adopters/file-format-adopter-program/'),
    ('gltf-spec-copyright.txt', 'https://raw.githubusercontent.com/KhronosGroup/glTF/main/LICENSES/LicenseRef-KhronosSpecCopyright.txt'),
    ('vrm-consortium-historical-release.pdf', 'https://vrm-consortium.org/en/common/pdf/en_release.pdf'),
    ('vrm-public-license.html', 'https://vrm.dev/licenses/1.0/'),
    ('vrm-public-license-en.html', 'https://vrm.dev/en/licenses/1.0/index'),
    ('vrm-meta-spec.md', 'https://raw.githubusercontent.com/vrm-c/vrm-specification/master/specification/VRMC_vrm-1.0/meta.md'),
]
def capture(item):
    name, url = item
    record = {'file': name, 'url': url, 'retrieved_utc': datetime.now(timezone.utc).isoformat()}
    try:
        with urlopen(Request(url, headers={'User-Agent': 'AvatarForge-private-source-review/0.2'}), timeout=25) as response:
            data = response.read(8 * 1024 * 1024)
            record.update(status=response.status, final_url=response.url, bytes=len(data), sha256=hashlib.sha256(data).hexdigest())
        (root / name).write_bytes(data)
    except Exception as exc:
        record['error'] = str(exc)
    return record
with ThreadPoolExecutor(max_workers=6) as pool:
    records = list(pool.map(capture, sources))
(root / 'manifest.json').write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'saved': sum('sha256' in r for r in records), 'failed': [r for r in records if 'error' in r]}, ensure_ascii=True))
