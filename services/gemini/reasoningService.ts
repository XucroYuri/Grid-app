
import { L4_EXPANSION_PROMPT } from "../../prompts/index";
import { Shot } from "../../types";
import { GoogleGenAI } from "@google/genai";

export interface ExpansionResult {
    action: string;
    camera: string;
    lighting: string;
    mood: string;
}

const MODEL_ID = "gemini-3-flash-preview";
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// Helper to clean Markdown JSON code blocks
const cleanJson = (text: string) => {
    return text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '');
};

export const runExpansion = async (
    shot: Shot, 
    meta: { 
        script_summary: string, 
        scene_summary: string, 
        beat_summary: string, 
        chars: any[], 
        props: any[] 
    }, 
    lang: string,
    style: string = "Cinematic"
): Promise<ExpansionResult[]> => {
  const ai = getClient();
  const assetContext = [
      ...(shot.characters || []).map(name => {
          const charMeta = meta.chars?.find((c: any) => c.name === name);
          return `[角色] "${name}": ${charMeta?.visual_identifiers || '标准外观'}`;
      }),
      ...(meta.props || []).map(p => `[道具] "${p.name}": ${p.state || '在场'}`)
  ].join('\n');
  
  const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: L4_EXPANSION_PROMPT(
        {
            script_summary: meta.script_summary,
            scene_summary: meta.scene_summary,
            beat_summary: meta.beat_summary,
            shot_narrative: shot.narrative_desc,
            relevant_assets: assetContext
        }, 
        style, 
        lang
      ),
      config: {
          temperature: 0.1,
          responseMimeType: "application/json"
      }
  });

  const text = response.text;
  if (!text) throw new Error("Reasoning failed: Empty response");

  return JSON.parse(cleanJson(text));
};
