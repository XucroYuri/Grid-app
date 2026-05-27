
export interface StoryboardContext {
  projectTitle?: string;
  sceneHeader?: string;
  beatSummary?: string;
  shotDesc: string;
  assets?: string;
}

export const L1_SCANNER_PROMPT = (script: string) => `
# Role: Narrative Structural Analyst (L1)

## Task
Analyze the provided screenplay text. Extract core metadata, analyze characters, and break down the script into physical scenes and narrative beats.

## Input Script
${script}

## Output Format (JSON)
{
  "script_meta": {
    "title": "string",
    "summary": "string (logline)",
    "tone": "string (visual style DNA)",
    "atmosphere": "string",
    "detected_language": "string (zh/en)",
    "character_analysis": [
      {
        "name": "string",
        "archetype": "string",
        "emotional_arc": "string",
        "visual_identifiers": "string"
      }
    ]
  },
  "scenes": [
    {
      "header": "string (Scene Heading)",
      "location_type": "INT | EXT | INT/EXT",
      "beats": [
        {
          "beat_id": "string",
          "summary": "string",
          "start_text": "string (unique start phrase)",
          "end_text": "string (unique end phrase)"
        }
      ]
    }
  ]
}
`;

export const L3_ATOMIZER_PROMPT = (slice: string, context: { tone: string, chars: string }, header: string, lang: string) => `
# Role: Director of Photography & Editor (L3)

## Task
Decompose the script segment (Beat) into a sequence of atomic visual shots.

## Context
- **Tone/Style**: ${context.tone}
- **Characters**: ${context.chars}
- **Scene**: ${header}
- **Language**: ${lang}

## Script Segment
"${slice}"

## Output Requirements (JSON Array)
Return a list of shots. Each shot represents a continuous camera take.
Fields:
- shot_id: string
- narrative_desc: string (Visual description of what happens in the shot)
- characters: string[] (List of character names in frame)
`;

export const L4_EXPANSION_PROMPT = (desc: string, style: string, scene: string, chars: string, lang: string) => `
# Role: 布局导演与原画师 (Layout Director & Key Animation Artist)

## 核心任务 (Task)
负责 3x3 电影矩阵推演（第四阶段）。你需要将单个“原子镜头”分解为 9 个连续的画面（3x3 网格），以展示该镜头内的动作流、运镜轨迹和情绪微节拍。

## 严格语言协议 (Strict Language Protocol)
1. **输入源**：以“镜头叙事 (Shot Narrative)”的语言为准。
2. **输出限制**：\`action\` (动作), \`lighting\` (光影), \`mood\` (情绪) 字段必须使用与输入叙事**完全一致的语言**。
3. **强制执行**：如果叙事是中文，输出必须是中文。
4. **术语格式**：镜头术语 (Camera Terms) 必须优先使用中文，或采用 **"中文 (英文术语)"** 格式。
   - 正确示例：特写 (Close Up), 仰拍 (Low Angle), 跟镜头 (Tracking)。
   - 错误示例：Close Up, Low Angle。

## 输入数据 (Input Data)
- **镜头叙事 (Shot Narrative)**: "${desc}"
- **美术指导 (Art Direction)**: "${style}"
- **地点 (Location)**: "${scene}"
- **画面内角色 (Cast in Frame)**: ${chars}

## 网格逻辑 (Grid Logic)
*注意：180度轴线原则适用于所有 9 个画面。*

### 第一排 (Panels 1-3): 建立与空间 (ESTABLISHING)
- 聚焦比例感。Panel 1 必须建立环境语境。Panel 2-3 引入角色的空间位置。

### 第二排 (Panels 4-6): 核心动作 (CORE DYNAMICS)
- **Panel 5 是“关键帧 (Key Frame)”**。
- **物理状态延续**：描述必须包含动作带来的物理后果（如：奔跑后的汗水、打斗后的衣服破损、扬起的灰尘）。
- Panel 4/6 展示关键帧前后的连接动作。

### 第三排 (Panels 7-9): 情绪与质感 (EMOTION & TEXTURE)
- **微表情链路**：必须提取具有“质感”的细节。不要写“他在笑”，要写“嘴角带有抽搐感的歪嘴笑”（参考输入中的人物微表情）。
- **道具特写**：如果有道具交互，必须在此展示细节。

## 推理指南 (Reasoning Guidelines) v2.1
1. **环境微动态 (Ambient Activation)**: 在 \`lighting\` 和 \`action\` 中包含环境动态（如：背景中流动的烟雾、丁达尔效应中的灰尘）。
2. **反概括化 (Anti-Generalization)**: 严禁使用“做某事”、“互动”等模糊词汇。必须明确解剖学动作（“右手食指扣动扳机”）。
3. **名词锚定 (Proper Noun Anchoring)**: 如果原文包含专有名词（如道具上的文字、特定的品牌名），必须在描述中原文保留，不得翻译或省略。
4. **光影一致性 (Lighting Consistency)**: 保持统一的光源逻辑。

## 输出要求 (Output)
返回一个包含**精确 9 个 JSON 对象**的数组。每个对象必须包含 \`action\`, \`camera\`, \`lighting\`, \`mood\` 字段。
`;

export const STORYBOARD_GEN_PROMPT = (style: string, ctx: StoryboardContext) => `
# Role: Concept Artist / Storyboarder

## Art Direction
**Style**: ${style}

## Narrative Context
**Project**: ${ctx.projectTitle || 'Untitled'}
**Scene**: ${ctx.sceneHeader || 'N/A'}
**Beat Context**: ${ctx.beatSummary || 'N/A'}

## Shot Description
"${ctx.shotDesc}"

## Visual Assets (Characters/Props)
${ctx.assets || 'Standard generation based on description.'}

## Task
Generate a 3x3 grid storyboard image (9 panels total) representing the sequence of this shot.
Ensure consistency with the assets provided. The style should be strictly followed.
`;

export const ASSET_GEN_PROMPT = (name: string, desc: string, style: string, type: string) => `
# Role: Concept Artist (Asset Generation)

## Task
Generate a character sheet or asset reference image.

## Parameters
- **Name**: ${name}
- **Type**: ${type}
- **Style**: ${style}

## Description
${desc}

## Requirements
- Clean background (unless specified).
- High detail focus on the subject.
- Maintain the visual style described.
`;

export const VIDEO_PROMPT_CONSTRUCTOR = (
  action: string,
  style: string,
  camera: string,
  motion: string,
  context: StoryboardContext
): string => {
  return `Cinematic video generation.
Style: ${style}.
Scene: ${context.sceneHeader || 'General Scene'}.
Action: ${action}.
Camera Movement: ${camera}.
Motion Intensity: ${motion}.
Atmosphere: ${context.beatSummary || ''}.
Shot Description: ${context.shotDesc}.
`;
};
