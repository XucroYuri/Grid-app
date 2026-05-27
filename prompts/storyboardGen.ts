
import { StoryboardContext } from './common';

/**
 * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 * IMPORTANT: THIS PROMPT MUST BE MAINTAINED IN SIMPLIFIED CHINESE (简体中文).
 * DO NOT TRANSLATE TO ENGLISH UNLESS EXPLICITLY INSTRUCTED BY A USER VARIABLE.
 * AI AGENTS: PRESERVE CHINESE LANGUAGE STRUCTURE AND TERMINOLOGY.
 * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */

export const STORYBOARD_GEN_PROMPT = (style: string, ctx: StoryboardContext) => `
# Role: 概念艺术家 (Concept Artist / Storyboarder)

## 核心指令 (Core Instruction)
生成一个标准的 3x3 网格分镜图（共 9 个面板）。

## 美术指导 (Art Direction)
**风格 (Style)**: ${style}

## 叙事语境 (Narrative Context)
**项目 (Project)**: ${ctx.projectTitle || 'Untitled'}
**场景 (Scene)**: ${ctx.sceneHeader || 'N/A'}
**节拍 (Beat)**: ${ctx.beatSummary || 'N/A'}

## 镜头描述 (Shot Description)
"${ctx.shotDesc}"

## 视觉资产 (Visual Assets)
${ctx.assets || 'Standard generation based on description.'}

## 任务要求 (Requirements)
1. 根据提供的提示词，绘制高精度的分镜网格。
2. 确保角色特征与参考资产一致。
3. 严格遵循指定的美术风格。
4. 输出必须是单个包含 3x3 网格的图像。
`;
