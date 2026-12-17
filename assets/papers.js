// id 对应 papers/ 下的相对路径，省略 .html。日期取 arXiv 首次提交日。
// short 是卡片标题，title 是完整标题（相同时可省略）。
const papers = [
  {
    id: 'tech-report/qwen3', short: 'Qwen3 Technical Report',
    cover: 'assets/covers/qwen3.svg',
    author: 'An Yang et al.', date: '2025-05-14', arxiv: '2505.09388',
    topics: ['Qwen', 'MoE', '推理预算', '混合推理', '通义千问'],
    summary: '在同一个模型中切换思考与非思考模式，用推理预算平衡回答质量与响应速度。'
  },
  {
    id: 'architecture/native-sparse-attention', short: 'Native Sparse Attention',
    cover: 'assets/covers/native-sparse-attention.svg',
    title: 'Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention',
    author: 'Jingyang Yuan et al.', date: '2025-02-16', arxiv: '2502.11089',
    topics: ['NSA', '稀疏注意力', '长上下文', 'DeepSeek'],
    summary: '将长序列压缩成粗粒度表示，再挑选关键区块细读，让稀疏注意力从预训练阶段就能生效。'
  },
  {
    id: 'training/deepseek-r1', short: 'DeepSeek-R1',
    cover: 'assets/covers/deepseek-r1.svg',
    title: 'DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning',
    author: 'DeepSeek-AI', date: '2025-01-22', arxiv: '2501.12948',
    topics: ['强化学习', 'GRPO', '推理', '蒸馏', 'RL'],
    summary: '对比纯强化学习与加入冷启动数据的训练流程，观察模型如何学会自检、纠错和推理。'
  },
  {
    id: 'infra/flashinfer', short: 'FlashInfer',
    cover: 'assets/covers/flashinfer.svg',
    title: 'FlashInfer: Efficient and Customizable Attention Engine for LLM Inference Serving',
    author: 'Zihao Ye et al.', date: '2025-01-02', arxiv: '2501.01005',
    topics: ['推理服务', 'KV Cache', 'GPU', 'CUDA Graph'],
    summary: '用可组合的缓存布局和动态调度，让同一套注意力引擎适配不同长度的推理请求。'
  },
  {
    id: 'tech-report/deepseek-v3', short: 'DeepSeek-V3 Technical Report',
    cover: 'assets/covers/deepseek-v3.svg',
    author: 'DeepSeek-AI', date: '2024-12-27', arxiv: '2412.19437',
    topics: ['MoE', 'MLA', 'FP8', '多词元预测'],
    summary: '拆解混合专家模型的训练成本，理解专家负载均衡、多词元预测和 FP8 混合精度训练。'
  },
  {
    id: 'tech-report/qwen2-5', short: 'Qwen2.5 Technical Report',
    cover: 'assets/covers/qwen2-5.svg',
    author: 'Qwen Team', date: '2024-12-19', arxiv: '2412.15115',
    topics: ['Qwen', '预训练', '后训练', '指令微调', '通义千问'],
    summary: '追踪预训练数据扩展、监督微调与多阶段强化学习如何影响指令遵循和长文本生成。'
  },
  {
    id: 'architecture/mamba', short: 'Mamba',
    cover: 'assets/covers/mamba.svg',
    title: 'Mamba: Linear-Time Sequence Modeling with Selective State Spaces',
    author: 'Albert Gu, Tri Dao', date: '2023-12-01', arxiv: '2312.00752',
    topics: ['SSM', '状态空间模型', '选择性扫描', '序列建模'],
    summary: '让输入决定哪些信息写入状态、哪些可以遗忘，以线性复杂度处理长序列。'
  },
  {
    id: 'infra/paged-attention', short: 'PagedAttention / vLLM',
    cover: 'assets/covers/paged-attention.svg',
    title: 'Efficient Memory Management for Large Language Model Serving with PagedAttention',
    author: 'Woosuk Kwon et al.', date: '2023-09-12', arxiv: '2309.06180',
    topics: ['vLLM', 'KV Cache', '显存管理', '推理服务'],
    summary: '借用操作系统的分页思路，按需分配和共享 KV 缓存，减少大模型推理中的显存浪费。'
  },
  {
    id: 'training/dpo', short: 'Direct Preference Optimization',
    cover: 'assets/covers/dpo.svg',
    title: 'Direct Preference Optimization: Your Language Model is Secretly a Reward Model',
    author: 'Rafael Rafailov et al.', date: '2023-05-29', arxiv: '2305.18290',
    topics: ['DPO', '偏好优化', '对齐', 'RLHF'],
    summary: '从一对回答的偏好标签直接训练语言模型，省去单独拟合奖励模型与在线采样的步骤。'
  },
  {
    id: 'infra/flash-attention', short: 'FlashAttention',
    cover: 'assets/covers/flash-attention.svg',
    title: 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness',
    author: 'Tri Dao et al.', date: '2022-05-27', arxiv: '2205.14135',
    topics: ['IO', 'GPU', '分块计算', '注意力机制', 'Softmax'],
    summary: '分块计算精确注意力，在片上合并中间结果，减少 GPU 显存与片上存储之间的数据搬运。'
  },
  {
    id: 'training/lora', short: 'LoRA',
    cover: 'assets/covers/lora.svg',
    title: 'LoRA: Low-Rank Adaptation of Large Language Models',
    author: 'Edward J. Hu et al.', date: '2021-06-17', arxiv: '2106.09685',
    topics: ['低秩适配', 'PEFT', '参数高效微调'],
    summary: '冻结原始权重，只训练两个小矩阵表示权重的变化，让多个下游任务共享一份基础模型。'
  },
  {
    id: 'architecture/transformer', short: 'Attention Is All You Need',
    cover: 'assets/covers/transformer.svg',
    author: 'Ashish Vaswani et al.', date: '2017-06-12', arxiv: '1706.03762',
    topics: ['Transformer', '自注意力', '多头注意力', '位置编码'],
    summary: '从机器翻译出发，理解 Transformer 如何通过多头注意力和位置编码并行处理序列。'
  }
];
