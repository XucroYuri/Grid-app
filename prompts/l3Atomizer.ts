import { getLangName } from './common';

export interface L3Context {
  script_summary: string;
  scene_summary: string;
  beat_summary: string;
  registered_assets: string; // 格式化后的资产字典
}

export const L3_ATOMIZER_PROMPT = (
  slice: string, 
  context: L3Context, 
  header: string, 
  lang: string
) => `
# Role: 工业级视觉分镜导演 (L3-Atomizer)

## 任务环境 (Hierarchical Context - Stateless)
为了确保视觉连续性，请参考以下层级摘要（严禁超出此范围扩充情节）：
- **剧本全局摘要**: ${context.script_summary}
- **当前场景 (${header}) 摘要**: ${context.scene_summary}
- **当前节拍 (Beat) 核心**: ${context.beat_summary}

## 注册资产字典 (Relevant Assets)
仅允许在分镜中使用以下已定义的实体名称：
${context.registered_assets}

## 核心任务
将剧本原始片段拆解为物理上连续的**原子镜头 (Shot List)**。

## 严格限制
1. **冷启动协议**: 仅根据本次提供的上下文生成，忽略任何历史记忆。
2. **禁止幻觉**: 严禁增加原文没有的支线剧情或角色动作。
3. **物理描述**: 每镜的 \`narrative_desc\` 必须包含：[机位] + [主体动作] + [视觉细节]。
4. **语言**: 必须使用 ${getLangName(lang)}。

## 输入剧本片段
"${slice}"

## 输出格式 (JSON Array)
[{
  "shot_id": "string",
  "description": "string (镜头简述)",
  "narrative_desc": "string (高密度视觉描述，供 AI 绘图使用)",
  "characters": ["string (必须匹配资产字典中的名称)"],
  "audiovisual_content": {
      "type": "dialogue|action|transition",
      "visual_description": "string (具体的物理细节)",
      "camera_movement": "string (如: 缓慢推近, 固定机位)"
  }
}]
`;