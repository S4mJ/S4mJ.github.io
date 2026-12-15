from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import sys

root = Path('_site').resolve()
issues = []
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.h1 = 0
        self.posts = 0
        self.ids = set()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'h1': self.h1 += 1
        if 'data-post' in a: self.posts += 1
        if a.get('id'): self.ids.add(a['id'])
        for key in ('href', 'src'):
            if a.get(key): self.links.append(a[key])

pages = {}
for p in root.rglob('*.html'):
    parser = Page()
    parser.feed(p.read_text(encoding='utf-8'))
    pages[p] = parser

# Scope checks to the custom website, not vendored legacy examples.
custom = {p: a for p,a in pages.items() if any('/assets/css/jj.css' in x for x in a.links)}
archive = root / 'writing/index.html'
if archive not in custom or custom[archive].posts != 10:
    issues.append('Writing archive must contain exactly ten articles')
for p,a in custom.items():
    if a.h1 != 1: issues.append(f'{p.relative_to(root)}: expected one H1, found {a.h1}')
    for link in a.links:
        u = urlsplit(link)
        if u.scheme or u.netloc: continue
        path = unquote(u.path)
        dest = (root / path.lstrip('/') if path.startswith('/') else p.parent / path) if path else p
        if dest.is_dir(): dest = dest / 'index.html'
        if not dest.exists(): issues.append(f'{p.relative_to(root)}: missing {link}')
        elif u.fragment and dest.resolve() in pages and unquote(u.fragment) not in pages[dest.resolve()].ids:
            issues.append(f'{p.relative_to(root)}: missing anchor {link}')
for stage in (1, 2, 3):
    redirect = root / f'Dreamhack-Wargame-Web-Exercises-Stage-{stage}/index.html'
    if not redirect.exists() or 'Dreamhack-Wargame-Web-Exercises/' not in redirect.read_text(encoding='utf-8'):
        issues.append(f'Missing Dreamhack stage {stage} redirect')
if not (root / 'sitemap.xml').exists():
    issues.append('Missing sitemap')
print(f'Checked {len(custom)} custom HTML pages')
for issue in issues: print(issue)
sys.exit(bool(issues))
