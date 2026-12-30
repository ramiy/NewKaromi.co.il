import hashlib
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import urlsplit

site = sys.argv[1].rstrip("/")
prefix = urlsplit(site).path
output = Path(sys.argv[2])
output.mkdir(parents=True, exist_ok=True)
shutil.copytree("assets", output / "assets")
version = hashlib.sha256(b"".join(Path("assets", name).read_bytes() for name in ("site.css", "site.js"))).hexdigest()[:12]

for page in map(Path, ["index.html", "thanks/index.html", "404.html"]):
    html = page.read_text()
    html = re.sub(r'((?:href|src|action)=")/(?!/)', rf'\1{prefix}/', html)
    html = re.sub(r'(/assets/site\.(?:css|js))"', rf'\1?v={version}"', html)
    # Keep the project preview out of search results.
    if page.name == "index.html" and page.parent == Path("."):
        html = html.replace("</head>", '  <meta name="robots" content="noindex,follow">\n</head>')
    target = output / page
    target.parent.mkdir(exist_ok=True)
    target.write_text(html)
