# Paperlog

[打开论文库](https://gao-xingyi.github.io/paper/)

这个静态站点按主题整理大语言模型与 AI 系统论文。首批 12 篇为中文导读，包含原论文链接。封面为示意图，实验数据与方法细节请以原文为准。

| 分类 | 目录 | 主题 |
| --- | --- | --- |
| tech-report | [技术报告](papers/tech-report/) | 模型系列、训练与评测报告 |
| training | [训练方法](papers/training/) | 预训练、微调、强化学习与对齐 |
| architecture | [模型架构](papers/architecture/) | 注意力机制、状态空间模型 |
| infra | [基础设施](papers/infra/) | 推理服务、显存管理、GPU 优化 |

## 添加一篇论文

1. 将独立 HTML 文件放到对应的分类目录中。文件名建议使用小写英文、数字和短横线，例如 `papers/training/my-paper.html`。可以直接放入已有的独立网页。如果希望沿用站内排版，复制 [LoRA 导读](papers/training/lora.html)，修改标题、描述、正文和底部的原文链接。
2. 在 [assets/papers.js](assets/papers.js) 的 `papers` 数组里添加一项。下面以现有的 LoRA 为例。将各字段换成新论文信息，确保 `id` 对应实际文件路径，去掉开头的 `papers/` 和结尾的 `.html`。

```js
{
  id: 'training/lora',
  short: 'LoRA',
  title: 'LoRA: Low-Rank Adaptation of Large Language Models',
  author: 'Edward J. Hu et al.',
  date: '2021-06-17',
  arxiv: '2106.09685',
  topics: ['低秩适配', 'PEFT', '参数高效微调'],
  summary: '冻结原始权重，只训练两个小矩阵表示权重的变化。'
},
```

3. 刷新首页，确认卡片和子页都能正常打开。提交到 `main` 并推送，GitHub Pages 会从仓库根目录重新发布。

- `date` 按首次公开日期填写，格式为 YYYY-MM-DD。首页默认从新到旧排序。
- `title`、`topics`、`cover` 可省略。自定义插图可写成 `cover: 'assets/covers/my-paper.svg'`。无自定义插图时使用分类默认图。
- 站内模板优先使用 `arxiv` 编号生成原文和 PDF 链接。其他来源可用 `source` 填写原文 URL，另可用 `pdf` 指定 PDF 地址。
- 新分类只要新建文件夹并填写相应的 `id`，例如 `multimodal/my-paper`，就会自动出现在首页。每篇文章所在的位置固定为分类目录下一级。
- 自带样式和脚本的独立网页可以保留原本的布局。若希望详情页也支持站内收藏、主题和相关推荐，请使用站内模板。
- 将配图等本地资源一起提交，链接使用相对路径。请勿上传密钥、私人信息或未经授权的全文。

## 本地预览与发布

在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，浏览器访问 [本地预览](http://127.0.0.1:8000/)。无需安装项目依赖或执行构建。直接双击首页也能浏览，但浏览器对本地文件的跨页面存储支持不一致。

按 `/` 聚焦搜索框，按 `Esc` 清空搜索。搜索、分类和排序状态可通过网址分享。收藏、视图和主题使用浏览器本地存储，不会上传或跨设备同步。更换浏览器、清除站点数据或切换域名后，收藏不会随之迁移。

GitHub Pages 发布源为 **Settings → Pages → Deploy from a branch → main → / (root)**。站点只使用 HTML、CSS、JavaScript 和 SVG。`.nojekyll` 让静态资源直接发布。
