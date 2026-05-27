
import { STORYBOARD_GEN_PROMPT, StoryboardContext } from "../../prompts/index";
import { AspectRatio, ImageSize, AssetReference } from "../../types";
import { GoogleGenAI } from "@google/genai";

const MODEL_ID = "gemini-2.5-flash-image";
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const extractBase64 = (input: string | undefined): string | undefined => {
    if (!input) return undefined;
    if (input.includes('base64,')) return input.split('base64,')[1];
    return input;
};

export const constructStoryboardPrompt = (
  prompts: string[],
  style: string,
  assetDescriptions: string,
  refNames: string[],
  cellSpecificAssets: string[][],
  context?: StoryboardContext
): string => {
  const assetText = assetDescriptions || refNames.map(name => `[Asset: ${name}]`).join('; ');
  const gridSection = prompts.map((p, i) => {
      const linked = (cellSpecificAssets?.[i] || []).join(', ');
      return `Panel ${i + 1}: ${p}${linked ? ` (Linked Assets: ${linked})` : ''}`;
  }).join('\n');
  const base = STORYBOARD_GEN_PROMPT(style, { 
    ...context, 
    assets: assetText, 
    shotDesc: context?.shotDesc || 'Action Sequence' 
  });
  return `${base}\n\n## 3x3 GRID PANEL SEQUENCE (1-9):\n${gridSection}`;
};

export const generateStoryboardImage = async (
  prompts: string[],
  style: string,
  aspectRatio: AspectRatio,
  imageSize: ImageSize, 
  refs: AssetReference[],
  cellSpecificAssets: string[][] = [],
  context?: StoryboardContext
): Promise<string> => {
  const ai = getClient();
  let assetText = context?.assets || "";
  if (!assetText && refs.length > 0) {
      assetText = refs.map(r => `[Asset: ${r.name}] -> ${r.type?.toUpperCase()}`).join('; ');
  }
  const refNames = refs.map(r => r.name);
  
  const promptBody = constructStoryboardPrompt(
      prompts, style, assetText, refNames, cellSpecificAssets, context
  );

  const parts: any[] = [{ text: promptBody }];

  if (refs.length > 0) {
      refs.forEach(ref => {
          const b64 = extractBase64(ref.image);
          if (b64) {
              parts.push({
                  inlineData: {
                      mimeType: "image/png",
                      data: b64
                  }
              });
          }
      });
  }

  const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: { parts },
      config: {
          imageConfig: {
              aspectRatio: aspectRatio || "1:1"
          }
      }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("No image data returned from Gemini.");
};

export const generateReferenceImage = async (
  description: string, 
  style: string,
  assetType: any = 'character',
  aspectRatio: string = '1:1',
  imageSize: string = '1K',
  references: string[] = [],
  styleReference?: string
): Promise<string> => {
  const ai = getClient();
  const isScene = assetType === 'scene';
  const role = isScene ? 'Environment Concept Artist' : 'Character & Prop Designer';
  
  let promptBody = `# Role: ${role}\n## Art Style: ${style}\n## Visual DNA: ${description}`;
  if (styleReference) promptBody += "\nADOPT_STYLE_FROM_REFERENCE";

  const parts: any[] = [{ text: promptBody }];

  if (styleReference) {
      const b64 = extractBase64(styleReference);
      if (b64) parts.push({ inlineData: { mimeType: "image/png", data: b64 } });
  }
  
  if (references.length > 0) {
      references.forEach(ref => {
          const b64 = extractBase64(ref);
          if (b64) parts.push({ inlineData: { mimeType: "image/png", data: b64 } });
      });
  }

  const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: { parts },
      config: { 
          imageConfig: {
              aspectRatio: aspectRatio as any || "1:1"
          }
      }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image data returned from Gemini.");
};
