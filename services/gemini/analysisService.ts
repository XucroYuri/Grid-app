
import { L1_SCANNER_PROMPT, L3_ATOMIZER_PROMPT, L0_STANDARD_PROMPT } from "../../prompts/index";
import { ScriptAnalysis, Beat, Shot, ProductionScript, Language } from "../../types";
import { GoogleGenAI, Type } from "@google/genai";

const MODEL_ID = "gemini-3-flash-preview";

const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// Helper to clean Markdown JSON code blocks
const cleanJson = (text: string) => {
    return text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '');
};

const L1_RESPONSE_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        source_type: { type: Type.STRING },
        script_meta: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                detected_language: { type: Type.STRING },
                character_analysis: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            archetype: { type: Type.STRING },
                            visual_identifiers: { type: Type.STRING }
                        }
                    }
                }
            }
        },
        extracted_assets: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    type: { type: Type.STRING },
                    description: { type: Type.STRING }
                }
            }
        },
        scenes: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    scene_id: { type: Type.STRING },
                    header: { type: Type.STRING },
                    location_type: { type: Type.STRING },
                    scene_summary: { type: Type.STRING },
                    start_text: { type: Type.STRING },
                    end_text: { type: Type.STRING },
                    beats: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                beat_id: { type: Type.STRING },
                                summary: { type: Type.STRING },
                                start_text: { type: Type.STRING },
                                end_text: { type: Type.STRING }
                            }
                        }
                    }
                }
            }
        }
    }
};

const L3_RESPONSE_SCHEMA = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            shot_id: { type: Type.STRING },
            description: { type: Type.STRING },
            narrative_desc: { type: Type.STRING },
            characters: { type: Type.ARRAY, items: { type: Type.STRING } },
            audiovisual_content: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING },
                    visual_description: { type: Type.STRING },
                    camera_movement: { type: Type.STRING }
                }
            },
            grid_prompt_matrix: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
    }
};

const isScriptAnalysis = (value: any): value is ScriptAnalysis => {
    return !!value && typeof value === 'object' && !!value.script_meta && Array.isArray(value.scenes);
};

const isShotArray = (value: any): value is Shot[] => {
    return Array.isArray(value) && value.every(shot => (
        shot &&
        typeof shot.shot_id === 'string' &&
        typeof shot.narrative_desc === 'string'
    ));
};

export const runScanner = async (script: string, lang: Language): Promise<ScriptAnalysis> => {
    const ai = getClient();
    const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: L1_SCANNER_PROMPT(script, lang),
        config: {
            temperature: 0.1,
            responseMimeType: "application/json",
            responseSchema: L1_RESPONSE_SCHEMA
        }
    });

    const text = response.text;
    if (!text) throw new Error("ANALYSIS_EMPTY_RESPONSE");

    try {
        const parsed = JSON.parse(cleanJson(text));
        if (!isScriptAnalysis(parsed)) throw new Error("Invalid L1 analysis shape");
        return parsed;
    } catch (e: any) {
        console.error("L1 Scanner Parse Error", { error: e, text });
        throw new Error("ANALYSIS_PARSE_FAILED");
    }
};

export const runAtomizer = async (
    beat: Beat, 
    meta: { script_summary: string, scene_summary: string, chars: any[], props: any[] }, 
    header: string, 
    lang: Language
): Promise<Shot[]> => {
    const ai = getClient();
    const assetStr = [
        ...meta.chars.map(c => `[角色] "${c.name}": ${c.visual_identifiers || '标准描述'}`),
        ...meta.props.map(p => `[道具] "${p.name}": ${p.state || '存在'}`)
    ].join('\n');

    const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: L3_ATOMIZER_PROMPT(
            beat.raw_script_slice || beat.summary, 
            { 
                script_summary: meta.script_summary,
                scene_summary: meta.scene_summary,
                beat_summary: beat.summary,
                registered_assets: assetStr 
            }, 
            header, 
            lang
        ),
        config: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: L3_RESPONSE_SCHEMA
        }
    });

    const text = response.text;
    if (!text) return [];
    try {
        const parsed = JSON.parse(cleanJson(text));
        if (!isShotArray(parsed)) throw new Error("Invalid L3 shot list shape");
        return parsed.map(shot => ({
            ...shot,
            grid_prompt_matrix: shot.grid_prompt_matrix || []
        }));
    } catch (e) {
        console.warn("L3 Atomizer Parse Failed", { error: e, text });
        return [];
    }
};

export const runStandardizer = async (script: string): Promise<ProductionScript> => {
    const ai = getClient();
    const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: L0_STANDARD_PROMPT(script),
        config: {
            temperature: 0.1,
            responseMimeType: "application/json"
        }
    });

    const text = response.text;
    if (!text) throw new Error("STANDARDIZE_EMPTY");
    return JSON.parse(cleanJson(text));
};
