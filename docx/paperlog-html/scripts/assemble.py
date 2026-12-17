"""Assemble a new article from metadata and an authored HTML fragment (Python 3.9+)."""
import argparse
import datetime
from html import escape
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

TEMPLATE = Path(__file__).resolve().parents[1] / 'assets' / 'article.html'
FIELDS = dict(title='citation_title', short='paper:short', summary='description',
              author='author', date='citation_publication_date', arxiv='citation_arxiv_id',
              keywords='keywords', source='paper:source', pdf='citation_pdf_url', cover='paper:cover')


def metadata(path):
    data = json.loads(path.read_text(encoding='utf-8-sig'))
    if not isinstance(data, dict):
        raise ValueError('元数据应为 JSON 对象')
    if set(data) - set(FIELDS) - {'headline'}:
        raise ValueError('不支持的字段 ' + ', '.join(sorted(set(data) - set(FIELDS) - {'headline'})))
    if 'keywords' in data:
        words = data['keywords']
        if not isinstance(words, list) or not all(isinstance(w, str) for w in words):
            raise ValueError('keywords 应为字符串数组')
        data['keywords'] = ', '.join(w.strip() for w in words if w.strip())
    if any(not isinstance(v, str) for v in data.values()):
        raise ValueError('除 keywords 外，各字段应为字符串，未知字段请省略')
    data = {k: v.strip() for k, v in data.items() if v.strip()}
    for key in ('title', 'short', 'headline', 'summary'):
        if not data.get(key):
            raise ValueError('缺少 ' + key)
    if 'date' in data and datetime.date.fromisoformat(data['date']).isoformat() != data['date']:
        raise ValueError('日期使用 YYYY-MM-DD')
    if 'arxiv' in data and not re.fullmatch(r'\d{4}\.\d{4,5}(v\d+)?', data['arxiv']):
        raise ValueError('arxiv 应为论文编号，可包含版本号')
    for key in ('pdf', 'source'):
        if key in data:
            url = urlsplit(data[key])
            if url.scheme not in ('http', 'https') or not url.netloc:
                raise ValueError(key + ' 应为完整的网页地址')
    return data


def render(data, body, out, site):
    if out.suffix.lower() not in ('.html', '.htm') or out.name.startswith('.'):
        raise ValueError('输出应为可见的 .html 或 .htm 文件')
    if not re.search(r'<section\s', body, re.I):
        raise ValueError('正文需要包含 section 章节')
    if re.search(r'<(?:html|head|body|h1)\b|<!doctype', body, re.I):
        raise ValueError('只传正文片段，页面外壳和 h1 由模板提供')
    home, bookmark = '<a href="#top">Paperlog</a>', ''
    if site:
        if out.parents[1].name != 'papers':
            raise ValueError('--site 输出必须位于 papers/分类/文件名.html')
        if any(p.suffix.lower() in ('.html', '.htm') and p.stem == out.stem
               for p in out.parent.glob('*')):
            raise ValueError('同一分类内已有同名文章，请直接编辑原文件或更换文件名')
        if 'cover' in data:
            cover = Path(data['cover'])
            if not data['cover'].startswith('assets/') or '..' in cover.parts or not (out.parents[2]/cover).is_file():
                raise ValueError('cover 应为仓库根目录下已存在的 assets/ 封面路径')
        paper_id = escape(out.parent.name + '/' + out.stem)
        home = '<a href="../../index.html">← Paperlog</a>'
        bookmark = f'<button type="button" id="bookmark" data-id="{paper_id}">收藏</button>'
    else:
        data.pop('cover', None)
    values = {k: escape(v) for k, v in data.items()}
    meta = '\n'.join(f'<meta name="{name}" content="{values[k]}">' for k, name in FIELDS.items() if k in values)
    byline = []
    if 'author' in values:
        byline.append('<span>' + values['author'] + '</span>')
    if 'date' in values:
        byline.append('<time>' + values['date'] + '</time>')
    for k, label in [('source', '论文主页 ↗'), ('pdf', '原文 PDF ↗')]:
        if k in values:
            byline.append(f'<a href="{values[k]}">{label}</a>')
    tokens = {key.upper(): values[key] for key in ('title', 'short', 'headline', 'summary')}
    tokens.update(HOME=home, BOOKMARK=bookmark, META=meta, BYLINE=''.join(byline), BODY=body.strip())
    return re.sub(r'@@([A-Z_]+)@@', lambda m: tokens[m[1]], TEMPLATE.read_text(encoding='utf-8'))


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('metadata', type=Path, help='JSON file')
    cli.add_argument('body', type=Path, help='Trusted, authored HTML fragment')
    cli.add_argument('--out', type=Path, required=True, help='New HTML file')
    cli.add_argument('--site', action='store_true', help='Add Paperlog navigation and bookmarks')
    args = cli.parse_args()
    try:
        out = args.out.absolute()
        page = render(metadata(args.metadata), args.body.read_text(encoding='utf-8-sig'), out, args.site)
        out.parent.mkdir(parents=True, exist_ok=True)
        with out.open('x', encoding='utf-8') as f:
            f.write(page)
        print(out)
    except (OSError, ValueError) as e:
        cli.error(str(e))


if __name__ == '__main__':
    main()
