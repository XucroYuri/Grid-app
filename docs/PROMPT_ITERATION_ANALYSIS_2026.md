# Grid-Cine Director 剧本及分镜 Prompt 迭代演进分析报告 (Prompt Iteration Analysis)

> **发布时间**: 2026-05-27
> **文档属性**: 针对 L3 Atomizer (原子镜头) 与 L4 Expansion (矩阵推演) Prompt 的比较研究及优化思路，聚焦于 2D 动画工作团队与火山 Seedance 2.0 视频生成集成。

---

## 1. 原有 Prompt 分析及其局限性

在对目前系统使用的 `services/prompts/` 核心提示词进行解析后，发现其偏重于概念性的场景拆分，与工业级大模型分镜产出的要求存在一定落差。

### L3 Atomizer (拆分原子镜头)
- **现存状态**：以 JSON 格式输出 `shot_id`，`description`，`narrative_desc` 和 `audiovisual_content`。重点约束了“只使用注册角色”和“零幻觉”及基于当前 Beat 拆分。
- **主要局限性**：
  - 输出的 `narrative_desc` 虽然标注为"高密度"，但是没有向大模型灌输具体行业术语级别的电影摄影机参数和场面调度（Blocking）方法，生成的文字极其容易变成文学性流水账。
  - 对于视频大模型（特别是 `Doubao-Seedance-2.0`），缺乏时序切片、准确的机位移动状态（Push In, Tracking 等标准操作）、景别的微缩化硬控制。

### L4 Expansion (3x3 空间格矩阵推演)
- **现存状态**：把单一镜头强行按时间流推演切分为 9 格（3x3 矩阵：1-3建立环境、4-6高潮、7-9物理后果）。
- **主要局限性**：
  - 这种严格的三步结构容易陷入刻板。如果当前是一个静态对白镜头，也会被强行演绎出所谓的高潮动作，并不贴合电影实际转折点的特征（即在情感和权力的转移处才出现明显的帧切换）。
  - 没有画幅和节奏比例规则意识。

---

## 2. 外部顶级参考 Prompt 核心特征提炼

基于外部优秀的 Seedance Cinematographer 和 Storyboard Break-down Prompt，我们总结了以下在高阶视频流生成中的卓越策略：

### 参考 A：Seedance 2.0 工业化电影摄影师提示词 (Cinematographer-Prompter)
- **极端致密的摄影说明（Dense Technical Prose）**：以 `Camera:`、`Light:`、`Style:` 等开头的一句一行的标准化控制，去除了任何无用的"文学感"修饰。
- **场面调度与视觉反应链（Actor Blocking & Reaction）**：强制要求同时描写 "正在干活的人的长相、占位" 与 "旁边倾听者的肢体反应 (Silent reaction)"，保证视频中没有人物被降级为“木头人”。
- **无安抚性或祈使废话（No Closing Directives）**：禁止提示词中出现“请保持人物面部不变”这种在扩散模型中常导致画蛇添足的安抚语句。

### 参考 B：情感受驱动的分镜拆分 (Emotional Beats Storyboard)
- **情绪决定切片**：不为了动作而加分镜，只有发生情感转变、启示和对话内核交锋时，才切换视角（提取出 6 个 Keyframes 组合 3x2）。
- **镜头节奏感控制（Rhythm）**：严禁相邻两次的分镜使用相同的景别，要求在 CU (特写) / MS (中景) / WS (全景) 里面循环构建镜头的节奏感（Rhythm）。
- **严格的大比例尺画幅绑定**：强调所有出图形必须遵循 16:9 横版渲染，不可出方格。

---

## 3. 面向 GCDir 2D 动画工作流的未来升级迭代规划 (Proposed Iterations)

需要特别注意的是：GCDir 的核心艺术指引是 **2D 影视动画**。许多好莱坞真人电影的摄像机型号（如 `ARRI Alexa 35`）应用在文生图或图生视频时，非常容易把 2D 动画带偏向“实拍/3D 渲染质感”。因此，我们的提示词演进路线必须在吸收上述逻辑核心的基础上，打足“2D 原画”标签。以下是具体的指导方案建议（将在后续的版本迭代中实装）：

### 3.1 对 L3 Atomizer (Atomizer) 的演化方向建议
1. **替换 3D 器材视角为 2D 赛璐璐特制调度术语**：
   - 摒弃：物理相机型号、胶片制式。
   - 采用：`Anime style`, `Cel shaded`, `Multiplane Camera parallax (多平面摄影台视差)`, `Background Pan (平移背景绘制)`, `Character cel sliding (角色层滑动)`, `Dynamic anime action perspective (动态动画透视)`。
2. **实施严格化字段契约**：
   - 替代 `camera_movement` 的模糊化输入为强限制词典（如：`Static | Pan | Tilt | Push In | Tracking`）。
   - 将 `visual_description` 的生成规则强制化：必须以 `[角色Blocking（相对左/右侧与面向）] - [单行动向] - [光影方向] - [哑剧反应]` 结构成句。

### 3.2 对 L4 Expansion (Matrix Deduction) 的演化方向建议
1. **采用“情感-叙事节拍（Emotional Beats）”对推演帧数进行弹性降维**：
   - 不再强制进行 9 格纯机械连续推演，可修改为生成 6 格的核心表演关键帧（Key Poses），主要侧重在对讲或动作交互中的权力与情感偏移。
2. **要求构图节奏律动（Compositional Rhythm）**：
   - 在提供的上下文中强制模型去避免重复景别。例如向模型加入约束："不要在连续序列中使用相同的摄像机距离，交替建立空间关系与特写表演"。
3. **补充长宽比及动画打光规范（Lighting/Ratio Specification）**：
   - 要求大模型在每网格 Prompt 后侧自带隐式的 `16:9 widescreen composition` 指令。并辅之以 2D 动画常见的 `cinematic rim light (电影感边缘背光)` 或 `flat graphic shadows (平面图形化阴影)` 限制。

### 3.3 本地化与中文优先策略 (Localization & Chinese-First Prompting)
在面向最终用户的输出以及后台 AI 的提示词设计上，系统须全面推进**中文内核**策略，使得交互和输出更贴近大中华区与中文创作者的工作流：
1. **用户侧可见内容中文优先**：不管是界面提示、报错信息，还是 AI 输出的剧情分析卡片、分镜解释说明等，都要以流利、专业的中文进行展示。
2. **Prompt 设计的“中英混写”兼容**：后台发往大模型的主体提示词（Role, Task, Rules）及对话内容，优先使用结构化的中文进行定义（如“你是一个专业的2D动画分镜师...”），以大幅提升模型在生成中文对话和中文剧情解析时的自然度和语境连续性。
3. **关键工业术语的英文留存**：在镜头景别（如 `Close-up`, `Medium Shot`, `Wide Shot`）、特殊运镜（`Push In`, `Pan`）和特定的底层引擎标签（如 `16:9 widescreen`）这些工业标准名词体系上，允许并鼓励保留英文和专业词汇，以确保对接底层生图/生视频模型（如 Midjourney, Seedance 2.0 等由于训练集偏差导致更听得懂英文指令的模型）时不会出现理解失真。

### 3.4 视觉风格的动态注入与覆写网络 (Dynamic Visual Style Injection)
未来的生成流程必须告别“硬编码 (Hardcoded)”的画风指定（例如把 `Anime style` 写死在后台 Prompt 当中）。结合 `SPEC-ARCH-05` 中提出的 `VisualStyleConfig` 体系，提示词框架应当具备动态接收并插入用户所选风格的能力：
1. **基础骨架中的预留插槽**：提示词基础模版应保留 `{{VISUAL_STYLE_PROMPT}}` 插槽，这部分将完全由 `Episode -> Season -> Project -> IP Core` 多级继承下来的配置（或是直接被画板中下拉指定的预设）所填充。
2. **多态化预设模版支持**：除了基础提示，系统需内置或允许用户自行配置“风格化后缀”（如 `cyberpunk`, `ghibli`, `vintage 90s cel-shaded` 等）以及对应的提示词权重（`Guidance Scale`），这些选项可以联动到用户在 UI 界面的自定义风格输入框，给用户开放对画面的最终调配权。
3. **隔离剧本动作与画面基调**：要求在底层 Prompt 中将场景动作（推演层）与视觉风格（装饰层）明确区分为独立的段落结构进行处理。例如：将"Lighting & Style"段落的数据绑定给用户选择的 `VisualStyleConfig`，而 "Scene Setup & Blocking" 继续交由 AI 的分析模型产生。
