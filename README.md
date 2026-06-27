# Grid-Cine Director (GCDir) v3.0.0 Beta

![GCDir v3.0](https://img.shields.io/badge/Status-Beta_v3.0-blueviolet?style=for-the-badge)
![AI-Powered](https://img.shields.io/badge/AI-Gemini_3.0_Pro_%2B_Sora-blue?style=for-the-badge)
![Tech-Stack](https://img.shields.io/badge/Stack-React_19_%2B_TS_%2B_Tailwind-61DAFB?style=for-the-badge)

**Grid-Cine Director (GCDir)** 是一款专为导演、编剧和视觉艺术家打造的工业级 AI 电影预演控制台。它不仅是一个绘图工具，更是一套深度的“叙事理解引擎”，能够将线性文本通过 **L1-L5 电影级推理流水线** 转化为高精度的 3x3 分镜矩阵及动态视频预览。

---

## 🧠 核心架构：L1-L4 扇出式并行管线

GCDir v3.0 弃用了传统的串行分析，转而采用高性能的扇出式（Fan-out）架构，极大提升了剧本处理效率：

1.  **L1 全局结构扫描 (Global Scan)**：Gemini 3.0 理解全剧本视觉 DNA，提取场景边界与叙事节拍骨架。
2.  **L2 物理文本切片 (Physical Slicing)**：采用正则与 AI 双重锚定协议，确保各节拍原文的 100% 还原。
3.  **L3 并行节拍原子化 (Beat Atomization)**：多线程分解节拍为连续的“原子镜头”，预测景别、运动和角色方位。
4.  **L4 级联矩阵推演 (Matrix Reasoning)**：为每个镜头推演 3x3 构图矩阵（Panels 1-9），模拟多机位拍摄逻辑。
5.  **L5 数据同步 (Console Sync)**：全量数据实时同步至本地控制台，准备渲染。

---

## 🎥 视频工作站 (Video Studio)

集成 **Sora.hk** 适配器，支持高保真视频合成：
- **I2V 协议**：将生成的 3x3 分镜作为关键帧参考，生成具有高度动作一致性的视频片段。
- **密度提示词构造器**：自动将 L3 元数据转化为适用于视频模型的高密度参数描述。
- **Motion Dynamics**：支持 LV.1-10 动态强度调节与运镜轨迹定义。

---

## 🎨 UI/UX 哲学：Obsidian Tech

我们遵循 **"Vibe Coding"** 与 **Material 3** 的深度融合设计：
- **Dark Mode 优先**：采用 Obsidian Tech 色彩规范，降低长时间创作的视觉疲劳。
- **Thumb Zone 优化**：移动端所有核心操作（分析、切换、添加资产）均位于底部“拇指区”，符合 Fitts's Law。
- **线性叙事轨道**：新增 Timeline 轨道，支持拖拽排序与线性轮播，实现从单帧到连续影像的跨越。

---

## 🛠️ 技术栈 (Technical Stack)

- **Frontend**: React 19 (Hooks Only) + TypeScript + Tailwind CSS
- **AI Backend**: 
    - 文本与推理：`gemini-3-pro-preview` / `gemini-3-flash-preview`
    - 图像生成：`gemini-2.5-flash-image` (Nano Banana Pro)
    - 视频合成：`sora-1.0` (via Sora.hk Adapter)
- **Persistence**: 
    - 项目数据 & 媒体资产：**IndexedDB** (去中心化、本地加密)
    - UI 配置：LocalStorage
- **Architecture**: 严格的 **UI (Skin) / Logic (Brain)** 分离协议。

---

## 🛡️ 安全与商业化 (BYOK)

- **混合网关策略**：支持 Public Lane (系统 Key) 与 Fast Lane (用户私有 Key) 动态路由。
- **端到端混淆**：用户的 API Key 使用设备指纹在本地进行混淆加密存储，GCDir 服务端无法读取。
- **隐私沙箱**：所有重型资产（4K 图片、视频）均存储在用户浏览器本地，确保创意产权不外泄。

---

## 🚀 开发者指南

### 环境配置
创建 `.env` 文件：
```env
API_KEY=your_google_ai_studio_key
COS_SECRET_ID=optional_for_cloud_storage
COS_SECRET_KEY=optional_for_cloud_storage
```

### 运行
```bash
npm install
npm run dev
```

---

© 2026 Grid-Cine Systems. Built for Directors who think in Grids.

## 支持项目

<!-- SUPPORT-PROJECT:START -->
如果这个项目对你有帮助，可以自愿赞赏支持后续维护。赞赏不是付费咨询服务，也不构成任何结果承诺；请不要在转账备注中填写姓名、手机号、证件号等敏感信息。

<p align="center">
  <img src="https://raw.githubusercontent.com/XucroYuri/lever-gaokao/main/docs/assets/sponsor/alipay-card.png" alt="支付宝赞助二维码" width="260">
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/XucroYuri/lever-gaokao/main/docs/assets/sponsor/wechat-reward-card.png" alt="微信赞赏二维码" width="260">
</p>

<p align="center"><strong>时不我待，功不唐捐</strong></p>
<!-- SUPPORT-PROJECT:END -->
