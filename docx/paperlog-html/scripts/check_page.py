"""Check article markup and optionally compare it with a built Paperlog index."""
import argparse
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.tags = Counter(), Counter()
        self.meta, self.targets, self.assets = {}, [], []
        self.errors, self.warnings = [], []
        self.bookmark = None

    def handle_starttag(self, tag, attrs):
        a = {k: (v or '').strip() for k, v in attrs}
        self.tags[tag] += 1
        if tag == 'html' and not a.get('lang'):
            self.warnings.append('建议标注页面语言')
        if tag == 'meta':
            key = (a.get('name') or a.get('property') or '').lower()
            if a.get('content'):
                self.meta.setdefault(key, a['content'])
        if 'id' in a:
            self.ids[a['id']] += 1
        if a.get('id') == 'bookmark':
            self.bookmark = a.get('data-id')
        if tag == 'section' and 'data-nav' in a and not (a.get('id') and a['data-nav']):
            self.errors.append('目录章节需要非空 id 和 data-nav')
        if tag == 'a' and a.get('href', '').startswith('#') and len(a['href']) > 1:
            self.targets.append(unquote(a['href'][1:]))
        if tag == 'label' and a.get('for'):
            self.targets.append(a['for'])
        if tag == 'img' and 'alt' not in a:
            self.warnings.append('图片缺少 alt 文本')
        if tag in ('script', 'img', 'iframe', 'source', 'video', 'audio', 'embed'):
            self.assets.append(a.get('src', ''))
        if tag == 'link' and 'stylesheet' in a.get('rel', '').lower().split():
            self.assets.append(a.get('href', ''))
        if tag in ('image', 'use'):
            self.assets.append(a.get('href') or a.get('xlink:href', ''))

    def check(self, text, path, standalone):
        self.feed(text)
        self.close()
        for tag in ('html', 'title', 'h1'):
            if not self.tags[tag] or (tag == 'h1' and self.tags[tag] != 1):
                self.errors.append(f'检查 {tag} 标签，当前有 {self.tags[tag]} 个')
        if 'viewport' not in self.meta:
            self.errors.append('缺少 viewport')
        if not (self.meta.get('description') or self.meta.get('og:description')):
            self.warnings.append('建议添加 description')
        if len(self.meta.get('description', '')) > 100:
            self.warnings.append('摘要超过 100 字符，首页会截断')
        for ident, count in self.ids.items():
            if count != 1 or not ident:
                self.errors.append(f'id 为空或重复 {ident!r}')
        for ident in sorted(set(self.targets) - set(self.ids)):
            self.errors.append('找不到目标 #' + ident)
        if re.search(r'@@[A-Z_]+@@', text):
            self.errors.append('还有未替换的模板字段')
        if re.search(r'file:///|/Users/[^/\s]+/|/home/[^/\s]+/|[A-Za-z]:\\Users\\', text):
            self.errors.append('页面中出现本机路径')
        for url in sorted(set(self.assets)):
            if not url or url.startswith(('#', 'data:')):
                continue
            u = urlsplit(url)
            if standalone:
                self.errors.append('独立版需内嵌资源 ' + url)
            elif u.scheme or u.netloc or u.path.startswith('/'):
                self.warnings.append('检查远程或根路径依赖 ' + url)
            elif not (path.parent / unquote(u.path)).is_file():
                self.errors.append('缺少本地资源 ' + url)

    def check_index(self, path, index):
        raw = index.read_text(encoding='utf-8')
        match = re.search(r'\bconst\s+papers\s*=\s*(\[.*\])\s*;?\s*$', raw, re.S)
        if not match:
            raise ValueError('无法识别索引，请检查 scripts/build.py 的输出格式')
        rel = path.relative_to(index.resolve().parents[1] / 'papers')
        ident = rel.with_suffix('').as_posix()
        matches = [p for p in json.loads(match[1]) if p.get('id') == ident]
        if len(matches) != 1:
            raise ValueError(f'{ident} 在索引中出现 {len(matches)} 次')
        entry = matches[0]
        if self.bookmark is not None and self.bookmark != ident:
            self.errors.append('收藏标识与索引不一致')
        expected = {'file': rel.as_posix()}
        for attr, field in [('citation_title', 'title'), ('paper:short', 'short'), ('author', 'author'),
                            ('paper:cover', 'cover'), ('citation_arxiv_id', 'arxiv'),
                            ('paper:source', 'source'), ('citation_pdf_url', 'pdf')]:
            if attr in self.meta:
                expected[field] = self.meta[attr]
        if 'description' in self.meta:
            d = self.meta['description']
            expected['summary'] = d if len(d) <= 100 else d[:99] + '…'
        if 'citation_publication_date' in self.meta:
            expected['date'] = self.meta['citation_publication_date'][:10].replace('/', '-')
            expected['dated'] = True
        if 'keywords' in self.meta:
            expected['topics'] = [w.strip() for w in re.split('[,，;；]', self.meta['keywords']) if w.strip()]
        for key, value in expected.items():
            if entry.get(key) != value:
                self.errors.append(f'索引字段 {key} 与网页不符，请检查元数据并重新构建')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('page', type=Path)
    cli.add_argument('--index', type=Path, help='Path to generated assets/papers.js')
    args = cli.parse_args()
    parser = Page()
    try:
        path = args.page.resolve()
        parser.check(path.read_text(encoding='utf-8-sig'), path, args.index is None)
        if args.index:
            parser.check_index(path, args.index)
    except (OSError, ValueError) as exc:
        cli.error(str(exc))
    for warn in parser.warnings:
        print('WARN', warn)
    for err in parser.errors:
        print('ERROR', err)
    if parser.errors:
        raise SystemExit(1)
    print('OK', args.page, f'（{len(parser.ids)} 个 ID，{len(parser.targets)} 个页内引用）')


if __name__ == '__main__':
    main()
