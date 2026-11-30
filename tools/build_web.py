"""Génère docs/app.js (version GitHub Pages) à partir de tools/app.src.js et flags.py."""
import base64, hashlib, json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from flags import FLAGS
key = b"N3bul4-41r"
blob = {k: base64.b64encode(bytes(c ^ key[i % len(key)] for i, c in enumerate(v.encode()))).decode()
        for k, v in FLAGS.items() if k not in ("recon", "js", "dfir")}
hashes = {k: hashlib.sha256(v.encode()).hexdigest() for k, v in FLAGS.items()}
src = (ROOT / "tools/app.src.js").read_text(encoding="utf-8")
out = src.replace("__BLOB__", json.dumps(blob)).replace("__HASHES__", json.dumps(hashes))
(ROOT / "docs/app.js").write_text(out, encoding="utf-8")
print("docs/app.js généré")
