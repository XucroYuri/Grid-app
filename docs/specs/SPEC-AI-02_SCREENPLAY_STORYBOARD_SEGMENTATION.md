# SPEC-AI-02: L0 ➔ L1-L4 剧本自驱动分镜推演设计 (Frictionless Screenplay-to-Storyboard Segmentation Block)

## 1. 业务痛点与技术定义
在传统工作流或目前的系统交互中，用户通过 AI Standardizer 将文本剧本转化为 L0 层的标准化 JSON (`ProductionScript`)。但由于缺少中间的**镜头剪辑与运动分割层**，用户难以直观控制影片节奏，且大模型由于需要一次性脑补画面和景别，生成的提示词质量两极分化严重。

为了实现真正的逻辑闭环与功能链路打通，GCDir 项目确立：**剧剧本（Screenplay, L0）向分镜模板（Storyboard, L1-L4）转化是一个自驱动的推理过程**。该阶段正式命名为 **Screenplay Storyboard Cuts (SS-Cuts)**。

---

## 2. 推演四阶段模型 (L0 ➔ L1-L4 Bridge)

```
[L0 Screenplay (剧本对白、大幕、地点与基础动作)]
   │
   ├── (AI 预镜头分裂器: 结合导演知识库与模板)
   │
   └── [Storyboard Cut Data (L1-L2 镜头段落/镜头索引定义)]
          │
          ├── [L3 Grid Prompt Matrix (九宫格机位提示词矩阵)]
          └── [L4 Render Params (精确参数: 焦段、快门、画面比例)]
```

### 2.1 结构映射规则层
输入一小节 Markdown 剧本场景或 L0 实体：
```json
{
  "Character": "HERO",
  "Speech": "We must go, the engines are failing!"
}
```
经过 `L0 ➔ L1-L4 推理生成器` 后，不再直接画图，而是输出多条**镜头调度指令卡**（每一卡对应一个 Storyboard 镜头）：

```json
{
  "shot_id": "ep1_sc1_shot3",
  "narrative_desc": "HERO points to the burning cockpit, panic in eyes.",
  "audiovisual_content": {
    "shot_size": "CU (Close-up)", // 景别候选: ECU | CU | MCU | MS | WS | EWS
    "camera_movement": "Push In",  // 运镜候选: Static | Pan | Tilt | Push In | Pull Out | Tracking
    "angle": "Low Angle",          // 机位角度
    "lighting": "High Contrast / Warm Flickering Light From Engine"
  },
  "grid_prompt_matrix": [
    "Close up of young pilot pointing at blazing panels, cinematic lighting, low angle, extreme detail",
    "Close up photo of HERO, face illuminated by orange engine fire, shouting, high-contrast shadows"
  ]
}
```

---

## 3. UI 交互体验设计与自动切换闭环 (Frictionless Jump UX)

1.  **第一步: 编辑剧本 (`ScriptEditor` 模块)**
    *   用户在 `Writer` 模式书写剧本，或导入外部脚本文稿。
    *   点击 **AI Standardizer (Magic L0)**，右侧显示场景与对话的骨骼卡。
2.  **第二步: 自驱动发起分镜设计 (SS-Cuts Prompting)**
    *   在 Preview 视窗或右侧 Inspector，新增高可视度操作：`⚡ Proceed to Storyboarding (产生分镜剧本设计)` 按钮。
    *   该操作将提示词模版结合当前剧本的动作、角色常数发送至通用 LLM 处理器，自动将剧本分裂、推演并规划成多帧镜头卡（具有上述 Schema parameters）。
3.  **第三步: 自动化状态转换，页面自动跳转 (Automatic Switch)**
    *   随着镜头切片分析完成，页面由 `'script'` 模块**全自动、平滑地切换至 `'dashboard'` (Storyboard)**。
    *   左侧侧边栏自动展开刚推演出的 `AnalysisTree`，同时中心核心 PreviewMonitor 显示首镜头骨骼状态（此时由于还未做图展示骨骼 placeholder，同时后台以“中低端后台队列通道”高速进行批量初版概念画制作）。

---

## 4. 实施里程碑计划
*   **第 1 阶段 (Data Standard)**: 固定 L1-L4 转化的 API 输入 Schema。
*   **第 2 阶段 (Core LLM Prompting Upgrade)**: 升级 `services/gemini/analysisService.ts` 方法及对应的提示词。
*   **第 3 阶段 (Automatic Routing)**: 为 `ScriptEditor` Inspector 注入 `handleGenerateStoryboardAndNavigate` 函数，支持优雅跳转。
