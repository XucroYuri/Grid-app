
/**
 * Shared interfaces and helpers for Prompts
 */

export interface StoryboardContext {
  projectTitle?: string;
  sceneHeader?: string;
  beatSummary?: string;
  shotDesc: string;
  assets?: string;
}

/**
 * 辅助函数：获取目标语言的自然语言名称
 * 用于 Prompt 中明确指示模型输出特定语言
 */
export const getLangName = (lang: string) => lang === 'zh' ? '简体中文 (Simplified Chinese)' : 'English';
