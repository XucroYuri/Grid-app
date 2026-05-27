# SPEC-ARCH-05: IP-Project-Season-Episode 影视多层级生产结构 (Hierarchical Production Workflow)

## 1. 原理与背景
传统的创作软件往往将每个项目视为独立的隔离域（Project Sandboxing）。但在专业影视、动漫、动画生产体系中，多部系列片或电影宇宙（MCU 风格）需要共享一致的世界观（Lore）、角色资产（Character Consensuses）和多周期的制作计划。

为了解决 GCDir 目前的项目沙箱隔离局限，本设计参考主流影视数字资产管理器（DAM）和工业管线（Pipeline），构建以下面向创作者的层级逻辑。

---

## 2. 领域层级关系树 (Domain Tier Tree)

```
[IP CORE (世界观共识与角色常数)]
   │
   ├── [PROJECT 1 (长期总制作与多阶段统筹)]
   │      │
   │      └── [SEASON 1 (季制作工料包 - 整合核心资产与剧集组)]
   │             │
   │             ├── [EPISODE 1 (工作集/最小单元) = 剧本L0 + 专属资产]
   │             └── [EPISODE 2]
   │
   └── [PROJECT 2]
```

### 2.1 各层级核心职责与边界

| 层级 | 英文标签 | 对应业务实体与主存储类型 | 核心管理内容与资产范围 | 上下文继承关系 (Context Upstream) |
| :--- | :--- | :--- | :--- | :--- |
| **IP 层** | **IP Core** | `IpMeta`, `CharacterConsensus[]` | 世界观世界线背景、主视觉色调基准、角色核心特征与共识设定（如钢铁侠的装甲标准配色、特征语调）。 | 全网根节点，无上级。角色资产在此定义后可跨项目“串场、客串”。 |
| **项目层** | **Project** | `ProjectDoc`, `GlobalMilestones` | 长周期、跨部门进度统筹；作品整体风格常数。 | 继承关联 IP。 |
| **季层** | **Season** | `SeasonWorkspace`, `AssetLibrary` | 一般等价于原先的“单一文件夹项目”（如 *Season 1* , *WandaVision S1*）。包含专门针对季度制作的场景资产（Scenes）、道具（Props）、通用角色模型，及产出的图片/分镜剪辑包。 | 继承 Project 的统筹基准 + 继承 IP 的角色模型设定。 |
| **集层** | **Episode** | `EpisodeUnit` { `L0_Script`, `ShotSequence` } | **跨功能全自动制作与递推的最小敏捷单位**。包含该剧集的专属 L0 剧本，和专为该剧集创建的补充资产。 | 自动挂接 Season 级资产，并以 **前一剧集（Previous Episode）的分镜、对白和剧终上下文状态** 作为生成大模型（LLM）的检索参考，保持全剧的一致性（Consistency Continuity）。 |

---

## 3. 技术数据结构定义

```typescript
export interface VisualStyleConfig {
    styleName: string; // 例如: "90s Retro Anime", "Studio Ghibli", "Cyberpunk Cel-shaded"
    basePrompt: string; // 核心视觉提示词，例如: "90s anime style, cel shaded, flat colors, subtle film grain"
    guidanceScale?: number; // 针对生成模型的控制强度推荐值
    isCustom?: boolean;
}

export interface CharacterConsensus {
    id: string;
    name: string;
    aliasName?: string;
    coreVisualDescription: string; // 保证多镜头生成的 Prompt 一致性
    referencedImageUrls: string[]; // 角色关键帧对齐底图
    voiceProfileId?: string; // TTS 关联特征
    metadata: Record<string, any>;
}

export interface IpMeta {
    id: string;
    title: string;
    loreBookUrl?: string; // 背景设定说明书，提供 RAG 检索
    defaultVisualStyle?: VisualStyleConfig; // 整个IP世界观设定的默认视觉风格基调
    visualStandardMarkdown?: string;
    characters: CharacterConsensus[];
}

// （附加定义，用于理解项目和季度的配置继承）
export interface ProjectDoc {
    id: string;
    ipId: string;
    overrideVisualStyle?: VisualStyleConfig; // 项目级风格覆写，可选
    // ...
}

export interface SeasonWorkspace {
    id: string;
    projectId: string;
    overrideVisualStyle?: VisualStyleConfig; // 季度级风格覆写，可选，如“特别篇水墨画风”
    // ...
}

export interface EpisodeUnit {
    id: string;
    seasonId: string;
    episodeNumber: number;
    title: string;
    status: 'DRAFT' | 'SCRIPT_ANALYZED' | 'STORYBOARD_GENERATED' | 'VIDEO_COMPILED' | 'ARCHIVED';
    
    // 剧本与切片
    l0ScriptData?: any; // ProductionScript (L0)
    storyboardCutId?: string; // 关联的 L1-L4 分镜剧本设计 (SPEC-AI-02)
    
    // 局部专属关联资产，季级资产的局部重写
    overrideAssets?: {
        overrideVisualStyle?: VisualStyleConfig; // 允许集或具体镜头层级临时切换风格，并支持自定义 Prompt
        characterCustomPrompt?: Record<string, string>; // 只在这集中对衣服进行微调 Prompt
    };
}
```

---

## 4. 全自动连接交互与逻辑闭环
当用户进入 `Dashboard` 的层次结构浏览器时：
1.  **新建 Episode**: 用户导入包含 4 集的合并文本剧本，算法基于 Episode 语法自动将剧本按 `EPISODE` 标记拆分成一系列 `EpisodeUnit`。
2.  **角色跨集联袂**: 在任一集编辑时，新增自定义角色将自动提报给 `Season` 或 `IP Core` 进行对齐注册，并更新 `CharacterConsensus`，让后续剧集自动获得全精度的 Prompt 特征，避免“集数之间角色频繁变脸”的问题。
3.  **继承历史脉络**: 集 L5 级“视频批量编译”中，后续集（例如 Episode 2）的开首镜头，将调用上级 `IpMeta` 描述以及 Episode 1 的结尾镜头生成的 Prompt 语义和存储地址作为引导，实现分镜平滑过度。
4.  **视觉风格继承与动态覆写 (Visual Style Cascading & Override)**: 在具体制作环节（分镜草图、多机位九宫格、最终视频渲染），系统读取的 `VisualStyleConfig` 按 `Episode -> Season -> Project -> IP Core` 优先级由下往上回溯。用户在分镜生成界面，可以临时下拉切换其他预设（或输入完全自定义的 `basePrompt`），该行为将存入对应镜头的覆写数据中，通过 Prompt 框架直联底层的绘图/视频大模型。
