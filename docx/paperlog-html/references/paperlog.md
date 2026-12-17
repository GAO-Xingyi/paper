# 收录到 Paperlog

先在目标仓库检查 `git status --short --branch`、`scripts/build.py`、`assets/common.js`、`assets/recent.js` 和 `.github/workflows/pages.yml`。以下约定针对当前 Paperlog，若仓库改版以实际实现为准。保留无关改动。

## 选路径

- 按用户指定的分类放置。没有指定时，技术报告归 `tech-report`，训练算法归 `training`，结构设计归 `architecture`，推理、部署、计算内核和系统优化归 `infra`。跨领域论文按主要贡献选一个目录，其他主题放在关键词中。
- 子页路径为 `papers/<分类>/<稳定文件名>.html`。构建器只扫分类目录的直接子文件，支持 .htm 和 .html，同一目录不能有两个同名不同后缀的页面。避免给已有页面改名，收藏键和外部链接依赖路径。
- 站点挂在 GitHub Pages 的项目子路径下。正文内的首页链接用 `../../index.html`，图片用 `../../assets/…`。模板会在从同站首页进入时保留返回链接中的筛选条件。主题写入 `paperlog.theme`（JSON 字符串），收藏写入 `paperlog.bookmarks`（JSON 数组，元素如 `infra/replayssm`）。收藏标识不带扩展名。
- 不要把临时页面、工作笔记、PDF 草稿或技能放进 `papers/`。该目录随站点公开。新论文不需要修改首页、最近更新播放条或手写索引。

## 站内元数据

[模板用法](authoring.md)中的生成脚本会自动写入以下字段。直接改已有 HTML 时，在 head 内更新相应的 `<meta name="…" content="…">`，不要重复插入同名字段。

| 输入 | HTML 中的 name | 用途 |
| --- | --- | --- |
| title / short | citation_title / paper:short | 论文全名与卡片简称 |
| headline | 页面 h1 | 中文阅读标题，保留原论文名供检索 |
| summary | description | 首页与播放条摘要，超过 100 字符会被截断 |
| author / date | author / citation_publication_date | 作者与论文发表日期，未知时省略 |
| keywords | keywords | 逗号分隔的检索词 |
| arxiv | citation_arxiv_id | 数字编号，可附版本号 |
| source / pdf | paper:source / citation_pdf_url | 原文主页、论文 PDF 的完整网址 |
| cover | paper:cover | 根目录相对路径，例如 `assets/covers/replayssm.svg`，文件须存在 |

封面属于首页元数据，路径与子页正文资源的相对路径不同。新建封面时查看仓库现有卡片尺寸与配色，用一个体现论文机制的简洁示意图。缺少专用封面时允许省略。

## 本地验证

下面从仓库根目录运行。把示例路径换成目标论文，确保临时输入与最终成品分开。更新已有页面只运行构建、检查和预览。

```sh
SKILL=docx/paperlog-html
PAGE=papers/infra/example.html
python3 "$SKILL/scripts/assemble.py" work/meta.json work/body.html --site --out "$PAGE"
python3 scripts/build.py
python3 "$SKILL/scripts/check_page.py" "$PAGE" --index assets/papers.js
python3 -m http.server 8000 --bind 127.0.0.1
```

- 检查首页分类、搜索、论文链接、封面和收藏，点进子页再返回，确认主题同步。若浏览器禁用存储，正文和算例仍应可用。验证结束后关闭临时服务。
- `assets/papers.js` 是生成产物，无需手改或提交。播放条按当前筛选范围取最近更新的最多六篇。更新顺序取 HTML 最后一次 Git 提交的时间，未提交过的新文件才回退到文件修改时间。已有页面仅在本地改动时，播放条顺序可能暂时不变。不要改论文发表日期来调整排序。

## 发布边界

只在用户授权提交、推送或发布的范围内操作。提交前检查改动和暂存区，只包含本次授权的页面及必要资源。当前仓库推送到 main 后，GitHub Actions 的 Publish Paperlog 会重新构建，并发布 index.html、assets、papers 与 .nojekyll。若用户要求上线，检查对应提交的工作流结果和线上首页、子页及最新索引。只有推送成功而没有验证线上内容时，明确说明验证进度。
