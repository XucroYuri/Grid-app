# Grid-Cine Director 架构审计报告 (Status: ACTIVE)

> **版本**: 2026-Q2 (Revised v3)
> **战略核心**: 桌面级导演创作体验 + IP-Hierarchy 多层域工作流 + 火山引擎 Seedance 视频集成 + 独立本地优先架构 (Local-First Desktop Client Path)

---

## 1. 战略决策矩阵 (Strategic Decision Matrix)

### 1.1 核心体验与流程 (Core Experience & Pipeline)
为了实现高质量、深层次、自驱动的“影视动画专业生产链条”，系统必须进行核心工作流治理：

*   **[P0] 场景切分与分镜分段 (Screenplay Storyboard Cuts)**
    *   **决策**: 开发剧本至分镜的独立转化机制。在 L0 脚本（Magic Format）之后，增加中间推演动作，使用结构化微步骤来划分景别、运动轴与镜头聚焦，不再从剧本直接硬跳无逻辑画面。
    *   **对应 Spec**: `SPEC-AI-02`
    
*   **[P0] 线性时间轴 (Timeline View)**
    *   **决策**: 维持底部可折叠高联动 Timeline 交互，深度适配 2K/4K 专业工作室桌面分辨率。不早于主要发布期进行过度精细的低端移动端 UI/UX 功能对齐。
    *   **对应 Spec**: `SPEC-UI-01`

*   **[P0] 剧本分析强韧化 (Prompt Robustness)**
    *   **决策**: 使用强 JSON Schema 或结构化 schema 限制模型逻辑分裂，保障 L1/L3 段落对齐。
    *   **对应 Spec**: `SPEC-AI-01`

### 1.2 架构演进与多模底座 (Architecture & Engine Evolution)
为了应对工业级模型更替和独立本地运行（Local Client）长期发展规划，GCD 制定以下设计：

*   **[P1] 火山引擎 Seedance 2.0 视频底座集成 (Modular Video Engine)**
    *   **决策**: 单镜头视频生成和冗余轮询逻辑升级重构。全面接入字节跳动火山引擎视频模型（Seedance 2.0），设计满足批量多镜头同步排队并推演（Batch Video Compilation）的高性能 Provider。
    *   **对应 Spec**: `SPEC-ARCH-01`

*   **[P1] 多维 IP-Project-Season-Episode 层级结构**
    *   **决策**: 将系统由扁平项目转化为符合漫威/迪士尼等专业影视动漫制作风格的角色IP、作品Season多层级协调结构。
    *   **对应 Spec**: `SPEC-ARCH-05`

*   **[P1] 本地化及协作双模 (Local-First & Sync)**
    *   **决策**: 支持系统向独立桌面 App 演进。重构持久层，确保文件 Blob 写入宿主文件目录，同时通过服务端同步网络。BYOK 密钥全程仅存在浏览器本地，严禁传输至任何第三方服务器。
    *   **对应 Spec**: `SPEC-ARCH-03` 和 `SPEC-004`

---

## 2. 风险雷达 (Risk Radar)

| 风险点 | 等级 | 应对策略 |
| :--- | :--- | :--- |
| **Vendor Lock-in (厂商锁定)** | High | 全面在 `Video`/`LLM`/`Image` 层级采用统一的 Adapter Provider 机制，快速切换端点（如 Gemini $\rightarrow$ 火山引擎 / SORA）。 |
| **Concurrency & Token Costs (费用与并发限制)** | High | 实施 `SPEC-ARCH-03` 用户自带 API Key (BYOK) 并开启多通道路由分流。 |
| **Consistency Split (一致性同步缺陷)** | Medium | 双向 Local-First 镜像对齐机制，防止复杂剧本及海量本地预览媒体损坏或分叉。 |
| **Premature Mobilization (早熟性客户端适配)** | Low | 明确“PC/专业宽屏主导”决策，不将极有限的工程资源浪费在大比例缩略显示兼容上。 |
