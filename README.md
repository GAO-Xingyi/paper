# Paperlog

[打开论文库](https://gao-xingyi.github.io/paper/) · [查看发布记录](https://github.com/GAO-Xingyi/paper/actions/workflows/pages.yml)

## 新增论文

把写好的 UTF-8 HTML 文件放在 `papers/分类名/` 下，提交并推送到 `main` 即可。已有网页不需要套用模板，也不用编辑索引。请只上传可以公开发布且脚本可信的文件。

| 目录 | 主题 |
| --- | --- |
| [papers/tech-report/](papers/tech-report/) | 技术报告 |
| [papers/training/](papers/training/) | 训练、微调与对齐 |
| [papers/rl/](papers/rl/) | [RL 强化学习](https://gao-xingyi.github.io/paper/?category=rl) |
| [papers/architecture/](papers/architecture/) | 模型架构 |
| [papers/infra/](papers/infra/) | 系统、推理与显存优化 |

新分类直接创建文件夹。每个分类下的 `.html` 或 `.htm` 文件都会收录，支持中文及空格。每个文件用不同的主文件名。配图、样式等请使用相对路径并一起提交。需要额外的辅助网页时，可放在分类目录的子文件夹中，避免被收录。

例如把文件放在 `papers/infra/new-paper.html`，随后在仓库根目录执行

```sh
git add papers/infra/new-paper.html
git commit -m "Add new paper"
git push
```

GitHub Actions 会根据提交内容重新生成索引并部署到 Pages。删除或移动 HTML 后旧条目会自动消失。已有文章改名或移动后，旧网址及对应的本地收藏会失效。只改变展示分类时，可保留文件路径并在 head 里加入 `<meta name="paper:category" content="rl">`。Score Centering 就采用这种方式，保留了原有的 training/score-centering 收藏标识。

## 标题、摘要和日期

默认从页面标题、一级标题或文件名提取标题，从 description 或首段提取摘要。播放条按文件最后一次 Git 提交时间排序，显示当前筛选结果中最近更新的 6 篇，日期使用北京时间。点击标题阅读，点击播放按钮循环切换，点击进度段或前后按钮可直接选篇。卡片默认按论文发表日期排序，缺少发表日期时使用文件的更新日期。

可以按需在 HTML 的 `<head>` 中填写以下字段。所有字段均可省略。

```html
<title>论文标题</title>
<meta name="description" content="用一两句话介绍这篇论文。">
<meta name="author" content="作者">
<meta name="citation_publication_date" content="2026-10-09">
<meta name="citation_arxiv_id" content="2610.13778">
<meta name="keywords" content="SSM, 推理加速, 显存">
<meta name="paper:short" content="ReplaySSM">
<meta name="paper:cover" content="assets/covers/replayssm.svg">
```

沿用站内导读排版时，可以复制 [LoRA 导读](papers/training/lora.html) 并替换原内容及元数据。完整论文名可用 `citation_title` 指定，其他来源可用 `paper:source` 和 `citation_pdf_url` 指定原文及 PDF 链接。独立网页的正文、交互和样式会保留。

## 本地预览

在仓库根目录执行以下命令，需要 Python 3.9+ 和 Git。

```sh
python3 scripts/build.py
python3 -m http.server 8000 --bind 127.0.0.1
```

访问 [本地预览](http://127.0.0.1:8000/)。新增或修改 HTML 后，重新执行第一条命令即可刷新本地索引。线上由 [发布工作流](.github/workflows/pages.yml) 自动执行，无需提交生成的 `assets/papers.js`。Pages 的发布源应保留为 **GitHub Actions**。为读取文件的真实提交时间，工作流签出完整历史。

按 `/` 聚焦搜索框，按 `Esc` 清空搜索。收藏、视图和主题使用浏览器本地存储，不会跨设备同步。
