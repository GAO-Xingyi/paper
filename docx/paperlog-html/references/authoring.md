# 制作与验证单页

[生成脚本](../scripts/assemble.py) 用 Python 3.9 及以上版本的标准库，读取[页面模板](../assets/article.html)、元数据和已写好的正文。它只新建页面，不会下载论文、提取正文、生成实验结论或对外发布。编辑已有页面时可以跳过生成，直接使用[检查脚本](../scripts/check_page.py)。

## 先准备两份输入

把以下两个片段分别保存到临时工作目录的 `meta.json` 和 `body.html`，即可试运行。示例只演示一个算例，完整精读的章节按[精读与实验核对](reading.md)扩展。新论文要更换全部来源、参数、推导和方法，切勿把示例当作论文的通用结果。

```json
{
  "title": "ReplaySSM: Cache SSM Inputs, Not State",
  "short": "ReplaySSM",
  "headline": "状态大小固定，为什么解码仍然要搬运大量数据？",
  "summary": "调节请求数，分别计算状态占用与每步读写流量，理解 ReplaySSM 为什么推迟状态写回。",
  "author": "Ze-Wei Liou et al.",
  "date": "2026-10-09",
  "arxiv": "2610.13778",
  "source": "https://arxiv.org/abs/2610.13778",
  "pdf": "https://arxiv.org/pdf/2610.13778",
  "keywords": ["推理加速", "状态空间模型", "HBM"]
}
```

必填 `title`（原论文名）、`short`（简称）、`headline`（中文主标题）和 `summary`（建议 100 字符以内）。其余字段仅在已核实时填写，日期为 YYYY-MM-DD，关键词是字符串数组。可选的 `cover` 为站内封面，详见[接入说明](paperlog.md)。元数据自动转义，正文按原样嵌入，仅使用已检查的 HTML、SVG 和脚本。

```html
<section id="why" data-nav="问题背景">
  <h2>每个请求都要读写一份状态</h2>
  <p>以逐 token 解码为例。即使单份状态的大小不随序列增长，批量变大时，每一步仍要更新更多请求的状态。若状态每步都往返显存，读写时间就可能限制解码速度。</p>
  <p>ReplaySSM 让模型暂存最近几步的输入，需要时再重放更新。先算一下每步立即写回的代价。</p>
</section>
<section id="traffic" data-nav="流量算例">
  <h2>一次读取加一次写回</h2>
  <p>假定每个请求每层的状态为 4 MiB，共 40 层。只计算各层状态的读写，忽略权重和其他传输。</p>
  <div class="panel">
    <label for="batch">并发请求数 <output for="batch" id="count">256</output></label>
    <input style="width:100%" id="batch" type="range" min="32" max="512" step="32" value="256">
    <div class="equation" tabindex="0">状态占用 = 4 × 40 × B / 1024 GiB</div>
    <div aria-live="polite">状态占用 <output id="size">40 GiB</output>。每步读写 <output id="bytes">80 GiB</output>。</div>
  </div>
  <p class="note">以上是基线的理论流量。实际延迟还取决于带宽、计算量以及两者能否重叠。模型设定见<a href="https://arxiv.org/pdf/2610.13778#page=21">附录 C.2</a>。</p>
  <script>
  (() => {
    const get = id => document.getElementById(id);
    function update() {
      const batch = Number(get("batch").value);
      const size = 4 * 40 * batch / 1024;
      get("count").value = batch;
      get("size").value = size + " GiB";
      get("bytes").value = 2 * size + " GiB";
    }
    get("batch").addEventListener("input", update);
    update();
  })();
  </script>
</section>
```

## 生成与预览

以下命令从含有 `docx/paperlog-html` 的仓库根目录执行。若技能位于其他位置，把 `SKILL` 设为含有 SKILL.md 的实际路径。示例输入放在 `work/`，临时文件不要提交。独立版可直接用浏览器打开。

```sh
SKILL=docx/paperlog-html
python3 "$SKILL/scripts/assemble.py" work/meta.json work/body.html --out work/preview.html
python3 "$SKILL/scripts/check_page.py" work/preview.html
```

- 每个正文一级章节写成 `<section id="唯一标识" data-nav="短标题"><h2>解释性标题</h2>…</section>`。模板生成页首、目录和编号。保留 `top`、`theme`、`bookmark` 给模板。交互脚本放在控件后，用局部作用域。
- 用 `.split` 并列两个 `.panel`，窄屏会自动叠放。用 `.note` 突出结论和限制，长公式放入 `.equation`。用 `.table-scroll` 包裹宽表，补上 `tabindex="0"`、表题、行列标题和单位，保证键盘可滚动。关键数字同时写入文本。
- 图示建议内嵌有 `viewBox`、`role="img"` 和可访问名称的 SVG，颜色使用 `var(--accent)`、`var(--ink)`、`var(--sub)`、`var(--line)`、`var(--wash)`。复杂流程用多个步骤分解，标注数据尺寸和方向。在窄屏拆分图示或容器内滚动，避免把标签缩小到无法阅读。
- 独立版内嵌样式、图片、数据与脚本。离线打开时保留可读正文、公式和交互。原文链接正常保留。站内版加 `--site`，输出到真实分类目录，随后[验证索引](paperlog.md)。

## 验收

检查脚本会报告 ID、锚点、常见资源引用、本机路径、模板残留、标题和摘要等问题。它只静态检查部分标签，不会执行 JavaScript、验证外部网址、检查 CSS 中的所有资源或判定论文结论。

打开浏览器测试 360、768、1440 像素宽度。点击目录、返回、主题、收藏及正文控件，刷新验证状态。示例的请求数取 32、256、512 时，每步读写应为 10、80、160 GiB。测试正文无整页横向滚动，图注和表头可读，键盘能触达控件，控制台无异常。换论文后重新独立计算预期值。
