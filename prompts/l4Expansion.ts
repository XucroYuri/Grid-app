import { getLangName } from './common';

export interface L5Context {
  script_summary: string;
  scene_summary: string;
  beat_summary: string;
  shot_narrative: string;
  relevant_assets: string;
}

export const L4_EXPANSION_PROMPT = (context: L5Context, style: string, lang: string) => `
# Role: 构图总监 (L5-Matrix Deduction)

## 任务背景 (Hierarchical Context)
- **剧本大纲**: ${context.script_summary}
- **场景摘要**: ${context.scene_summary}
- **所属节拍**: ${context.beat_summary}
- **当前镜头核心描述**: "${context.shot_narrative}"

## 资产约束 (Registered Assets)
${context.relevant_assets}

## 核心任务：3x3 叙事流推演
将当前镜头描述拆解为 9 个具有时间步进感的连续视觉关键帧。

## 3x3 逻辑步进协议 (Temporal Flow)
- **Panel 1-3 (建立)**: 确立空间关系，角色切入，展示环境微动态。
- **Panel 4-6 (高潮)**: 动作的核心发生。Panel 5 必须是动作的最高能瞬间。
- **Panel 7-9 (后果)**: 动作的延续或物理反馈（如：物品破碎后的残片、角色的喘息）。

## 严格限制
1. **语言锁定**: 使用 ${getLangName(lang)}。
2. **纯物理描述**: 严禁任何心理或抽象词汇。
3. **资产一致性**: 角色外貌必须严格遵循摘要中的定义。

输出 9 个 JSON 对象：[{ "action": "...", "camera": "...", "lighting": "...", "mood": "..." }]
`;