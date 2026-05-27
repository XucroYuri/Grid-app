# Grid-Cine Director: 实施总计划 (Execution Roadmap)

本计划基于 `docs/AUDIT_REPORT.md` 与 `docs/GCD_PROJECT_REVIEW_2026.md` 制定，用以统筹影视自驱动视频工厂核心的研发节奏。

---

## 🚀 Phase 1: 体验与流程核心 (Design & Pipeline Core)
*目标：在超宽屏设备及专业桌面端闭环完成“剧本段落结构化 -> 分镜动作分割 -> 段落视觉对齐”的创作链路。*

| 优先级 | 任务 ID | 对应 Spec | 核心描述 |
| :--- | :--- | :--- | :--- |
| **P0** | **TASK-UI-01** | `SPEC-UI-01_TIMELINE_VIEW.md` | **线性时间轴**。Timeline 底部面板，支持播放与剪辑点平滑联动。并采用 **PC优先展示**，避免移动端早熟性过多投入。 |
| **P0** | **TASK-AI-01** | `SPEC-AI-01_PROMPT_ROBUSTNESS.md` | **Prompt 强韧化**。规范结构化 Screenplay Sequence JSON Schema，避免切片丢失。 |
| **P0** | **TASK-AI-02** | `SPEC-AI-02_SCREENPLAY_STORYBOARD_SEGMENTATION.md` | **分镜镜头剧本分割 (L0 ➔ L1-L4)**。在 Magic Format 之后，由算法自驱动，将 screenplay dialogue 与 action 分裂映射出具体镜头控制、视觉焦点、景别设置与机位运动。这是产出分镜图的第一工作依据。 |

---

## 🛠️ Phase 2: 架构解耦与工业级适配 (Infrastructure Decoupling)
*目标：实现全渠道视频模型适配，并在未来支持独立的本地离线运行（Local-First Client）。*

| 优先级 | 任务 ID | 对应 Spec | 核心描述 |
| :--- | :--- | :--- | :--- |
| **P1** | **TASK-ARCH-01** | `SPEC-ARCH-01_MODULAR_VIDEO_ARCH.md` | **火山引擎 Seedance 2.0 视频适配器**。解耦传统/Veo轮询限制，全面支持字节跳动视频大模型（Seedance 2.0 API），并提供批量高并发排队与渲染机制（Batch Compilation）。 |
| **P1** | **TASK-ARCH-02** | `SPEC-ARCH-02_LLM_ABSTRACTION.md` | **LLM 适配器**。实现通用 `ILLMProvider` 协议，动态调度 Gemini 系列或 DeepSeek 进行脚本分析与对话。 |
| **P1** | **TASK-ARCH-03** | `SPEC-ARCH-03_MULTI_TENANCY_BYOK.md` | **BYOK 密钥本地隔离与本地优先规划**。在未来作为原生桌面 App（如 Electron 等）封装，将 API Secrets 和 Blobs 存储在本地，不上传至服务端服务器。 |
| **P1** | **TASK-ARCH-04** | `SPEC-ARCH-04_IMAGE_PROVIDER.md` | **绘图适配器**。提供 `IImageProvider` 契约，除 Gemini Visual 外支持未来灵活增调 Imagen 3, Stable Diffusion, Midjourney 等大图产品。 |
| **P1** | **TASK-ARCH-05** | `SPEC-ARCH-05_IP_PROJECT_SEASON_EPISODE_HIERARCHY.md` | **IP -> Project -> Season -> Episode 树形多层域统筹**。打破单一项目隔离沙箱，支持多剧集管理、角色/世界观常数跨系列一致性继承。 |

---

## 🧊 Archived / Legacy (已归档历史文档)
为避免在快速迭代中产生信息噪音，以下旧版本及草稿式技术规约已归档：
*   `SPEC-001` -> **ARCHIVED** (多机协同草稿)
*   `SPEC-002` -> **ARCHIVED** (旧规则匹配)
*   `SPEC-003` -> **ARCHIVED** (Veo 极早期限制规范)
*   `SPEC-004` -> **ARCHIVED** (旧本地缓存规划)
*   `SPEC-005` -> **ARCHIVED** (单一 API 限流规则)
*   `SPEC-007` -> **ARCHIVED** (微调控制草稿)
