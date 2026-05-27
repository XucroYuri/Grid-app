
/**
 * L2: Physical Scene Slicing (Regex Based)
 * 使用正则表达式提取剧本中的物理场景头 (Scene Headers)。
 * 支持英文 (INT./EXT.) 和多种中文剧本格式 (第x场, [地点], etc.)。
 */
export const extractSceneHeaders = (scriptText: string): string[] => {
  // Regex Breakdown:
  // 1. English Standard: INT., EXT., INT/EXT., I/E., EST. (Case insensitive)
  // 2. Chinese Standard (Scene Num): 第X场, 第X幕, 场景X
  // 3. Chinese Standard (Numbered Location): 1. 内景, 1、外景
  // 4. Chinese Brackets: 【XXX】, [XXX]
  // 5. Chinese Direct Location: 内景 XXX, 外景 XXX, 内/外景 XXX
  
  const sceneHeaderRegex = /^(?:(?:INT\.|EXT\.|INT\/EXT\.|I\/E\.|INT\s|EXT\s|EST\s).+|(?:\s*第[0-9一二三四五六七八九十百]+[场幕].*)|(?:\s*场景\s*[:：]?\s*[\d0-9一二三四五六七八九十]+.*)|(?:\s*\d+[.、]\s*(?:内|外|内\/外)景?.*)|(?:\s*[【\[][^】\]]+[】\]].*)|(?:\s*(?:内景|外景|内\/外景)\s+.+))$/gim;
  
  const matches = scriptText.match(sceneHeaderRegex);
  return matches || [];
};

/**
 * 预处理剧本：为每个场景头添加明确的 XML 标记，辅助 LLM 识别。
 * 这相当于 L2 切片层的“硬解析”，为 L3 原子化提供结构支撑。
 */
export const tagScriptSections = (scriptText: string): string => {
  const sceneHeaderRegex = /^((?:(?:INT\.|EXT\.|INT\/EXT\.|I\/E\.|INT\s|EXT\s|EST\s).+)|(?:\s*第[0-9一二三四五六七八九十百]+[场幕].*)|(?:\s*场景\s*[:：]?\s*[\d0-9一二三四五六七八九十]+.*)|(?:\s*\d+[.、]\s*(?:内|外|内\/外)景?.*)|(?:\s*[【\[][^】\]]+[】\]].*)|(?:\s*(?:内景|外景|内\/外景)\s+.+))$/gim;
  
  // Replace found headers with wrapped versions. 
  // We add a newline before to ensure separation.
  return scriptText.replace(sceneHeaderRegex, '\n<SCENE_HEADER>$1</SCENE_HEADER>');
};
