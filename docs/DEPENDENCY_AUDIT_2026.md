# Grid-Cine Director 外部依赖与模型端点核对清单 (Dependency & Endpoint Audit)

> **发布时间**: 2026-05-27
> **基准状态**: 准确记录开发现状、对齐未来开发规划、防范硬编码和废弃端点风险

本核对清单旨在梳理 **Grid-Cine Director (GCDir)** 目前代码库中实装的外部依赖包、API 密钥端点、正在使用的生成式模型 ID 以及未来演进规范。通过统一和对齐清单，可确保后续开发不产生偏差。

---

## 1. 当前已实装的核心依赖与技术底座 (Active Runtime SDKs & Libraries)

| 依赖库名称 | 实装版本 | 在本项目中的核心职责 | 存储/连接范围 | 备注 |
| :--- | :--- | :--- | :--- | :--- |
| **`@google/genai`** | `^1.34.0` | Google 官方下一代 GenAI SDK（取代旧 `@google/generative-ai`）。负责剧本解析、原子化、推理和故事版/参考图生成。 | 客户端原生直连，走全局/局部 BYOK API Key | **开发规范中强制要求核心底层，绝不允许引入遗留 API。** |
| **`firebase`** | `^12.7.0` | 远端协同、多用户元数据和云同步端点。提供 Firestore 数据持久化与 Auth 服务。 | 远端 Firebase Cloud | 遵循 `Local-First` 架构，仅作为协作同步或远端备份中转站。 |
| **`cos-js-sdk-v5`** | `1.8.0` | 腾讯云对象存储（COS）客户端 SDK。实现生成大图 Blob 的高性能云端托管。 | 腾讯云 COS 存储桶 | 属于可选配置选项，当未配置密匙时自适应降级至本地 `IndexedDB` 离线存储。 |
| **`yjs`** / **`y-webrtc`** | `13.6.15` / `10.3.0` | 树状协同机制。提供多视窗、多客户端本地协同冲突消解。 | WebRTC 局域网/信令对齐 | 支撑本地分布式多客户端（Local-First）多屏创作。 |
| **`@dnd-kit/core`等** | `6.1.0` - `8.0.0` | 提供故事版帧排序（Storyboard Reordering）与时间轴轨目的拖拽（Drag & Drop）。 | UI 渲染层（React 19+ 兼容） | 精准拖放、手势对齐。 |

---

## 2. 当前实装的模型端点 (Current Configured Model IDs)

### 2.1 语言与解析推理任务 (Text & Structured Reasoning)
当前代码定义于 `/services/gemini/analysisService.ts` 与 `/services/gemini/reasoningService.ts`：
*   **当前主力/推荐模型**: `gemini-3.5-flash`（已全面取代过渡期的 `gemini-3-flash-preview`）
*   **架构升级指标**: 
    1.  **多协议支持**: 支持 **OpenAI 兼容协议**、**Anthropic 协议**、**Gemini 官方协议** 三大主力协议栈。
    2.  **多 Provider 切换**: 适配支持 **OpenAI、Anthropic、Gemini 官方原生通道**，以及国内/海外第三方高可靠分发提供商（如 **DeepSeek、OpenRouter** 等）的自由订阅。
*   **主要任务线**: 
    1.  **L1 Scanner**: 全剧本结构分析，生成场景与节拍（Scene/Beat）框架。
    2.  **L0 Standardizer**: 文本段落解析，规范出标准剧本。
    3.  **L3 Atomizer**: 节拍切片语义拆解，输出具有导演镜头控制景别的 Action 卡。
    4.  **L4 Reasoning Expansion**: 并行网格推理，输出网格所需的 9 组 2D 镜头导演提示词矩阵。

### 2.2 视觉与参考图生成任务 (Visual & Reference Generation)
当前代码定义于 `/services/gemini/visualService.ts`：
*   **支持的模型与多源切换**:
    1.  **Gemini (Nano Banana 2 系列)**: Gemini 3.1 Flash Image 预览版模型 (`gemini-3.1-flash-image-preview`)。
    2.  **OpenAI (GPT Image 2 系列)**: GPT Image 2 模型 (`gpt-image-2-2026-04-21`)。
*   **架构升级指标**: 支持多 API 来源无缝切换与特定参考机位模型微调输入。
*   **应用领域**: 
    1.  **Grid Generate**: 为故事版连续渲染多机位画板（3x3 九宫格），融合角色一致性输入。
    2.  **Reference Reference**: 针对特定“角色常数”、“场景道具”提供视觉对齐设计草图。

### 2.3 视频生成任务 (Video Synthesis Rendering)
当前代码定义于 `/services/video/providers/SoraProvider.ts` 及新规划的 `VolcengineProvider.ts`：
*   **Sora 代理淘汰**: 旧有基于外部 Sora 代理服务搭载的 `sora-1.0` 模型（基于 `Sora.hk` 分发）**已被明确列入淘劣/废弃序列（Deprecated）**，未来全部由火山引擎新架构迭代顶替。
*   **重点建设模型（字节跳动火山引擎）**:
    -   `Doubao-Seedance-2.0`（模型 ID: `doubao-seedance-2-0-260128`）: 用于精确动作控制与视觉重构高保真渲染流。
    -   `Doubao-Seedance-2.0-fast`（模型 ID: `doubao-seedance-2-0-fast-260128`）: 用于敏捷快速出片及流式反馈。
*   **应用领域**: 对单帧草图（Image-to-Video）或者高级镜头脚本提示词进行全比例镜头视频批量渲染。

---

## 3. 未来明确引入的依赖与端点规划 (Future Dependencies & Endpoints Roadmap)

### 3.1 视频主底座：火山引擎大模型 (Bytedance Volcano Engine)
*   **预计接入 SDK/API**: 火山引擎 Node / 浏览器客户端适配层或官方开放标准 API。
*   **目标模型**: 
    -   `Doubao-Seedance-2.0` (模型 ID: `doubao-seedance-2-0-260128`): 用于精确动作控制与视觉重构高保真渲染流。
    -   `Doubao-Seedance-2.0-fast` (模型 ID: `doubao-seedance-2-0-fast-260128`): 用于极速和高频低能耗测试阶段。
*   **重构动作**: 取代旧有演示性质的 `Sora.hk` 端点，全方位实装批量编译 (Batch Compilation) 架构（即 `SPEC-ARCH-01` 规范）。

### 3.2 独立客户端本地环境底座
*   **预计接入的原生容器**: **Electron** 或 **Tauri** (取决于性能及安装体积，更倾向于采用体积极小且系统原生 API 结合紧密的 Tauri 2.0)。
*   **本地底层存储层**: `ILocalFileSystemStorage` 适配，通过调用 Tauri/Electron FS 沙箱 API 直写本地大文件（高分辨率 2K/4K 分镜序列与 MP4），避免浏览器 LocalStorage/IndexedDB 容器体积受限或频繁发生内存溢出。
