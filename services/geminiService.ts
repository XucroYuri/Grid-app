
import { ScriptAnalysis, Language, AspectRatio, ImageSize, AssetReference, AssetType, Shot, Beat } from "../types";
import { runScanner, runAtomizer } from "./gemini/analysisService";
import { runExpansion } from "./gemini/reasoningService";
import { generateStoryboardImage as genStoryboard, generateReferenceImage as genRef, constructStoryboardPrompt } from "./gemini/visualService";
import { StoryboardContext } from "../prompts/index";
import { apiDispatcher } from "./queueService";
import { GoogleGenAI } from "@google/genai";
import { extractPhysicalSlice } from "./scriptSlicing";

/**
 * 核心：高性能剧本分析流水线 v4.0
 * 采用 4 阶段扁平化并行架构：
 * 1. L1 全局扫描 (串行) -> 建立场景/节拍骨架
 * 2. 物理文本切片 (本地同步) -> 为各节拍提取原文
 * 3. L3 并行原子化 (扇出并行) -> 节拍分解为镜头
 * 4. L4 级联矩阵推演 (扇出并行) -> 镜头分解为 3x3 网格
 */
export const analyzeScriptIncremental = async (
    userId: string,
    scriptText: string,
    style: string,
    lang: Language,
    onUpdate: (analysis: ScriptAnalysis, stage: number, runId: string) => Promise<void>,
    signal?: AbortSignal,
    resumeFrom?: ScriptAnalysis
): Promise<ScriptAnalysis> => {
    const runId = crypto.randomUUID();
    
    // --- Throttling Logic ---
    let lastUpdateTime = 0;
    const UPDATE_THROTTLE_MS = 800; 

    const throttledUpdate = async (currentAnalysis: ScriptAnalysis, stage: number, force: boolean = false) => {
        const now = Date.now();
        if (force || (now - lastUpdateTime > UPDATE_THROTTLE_MS)) {
            lastUpdateTime = now;
            await onUpdate({ ...currentAnalysis }, stage, runId);
        }
    };

    // --- Phase 1: L1 全局扫描 ---
    let analysis: ScriptAnalysis;
    await throttledUpdate({} as any, 1, true); 

    if (resumeFrom) { 
        analysis = JSON.parse(JSON.stringify(resumeFrom)); 
    } else { 
        analysis = await runScanner(scriptText, lang); 
    }
    
    if (signal?.aborted) throw new Error("PROCESS_ABORTED_BY_USER");
    
    // --- Phase 2: 物理文本切片 (内存即时处理) ---
    await throttledUpdate({ ...analysis }, 2, true);

    const scriptSummary = analysis.script_meta.summary || "No Summary";
    const charMeta = analysis.script_meta.character_analysis || [];

    // --- Phase 3: L3 并行节拍原子化 (Batch Beats) ---
    const allBeats: { sceneHeader: string, sceneSummary: string, props: any[], beat: Beat }[] = [];
    analysis.scenes.forEach(scene => {
        (scene.beats || []).filter(b => !b.is_processed).forEach(beat => {
            allBeats.push({ sceneHeader: scene.header, sceneSummary: scene.scene_summary, props: scene.key_props || [], beat });
        });
    });

    await Promise.all(allBeats.map(async ({ sceneHeader, sceneSummary, props, beat }) => {
        if (signal?.aborted) return;

        const sliceResult = extractPhysicalSlice(scriptText, beat.start_text, beat.end_text);
        if (!sliceResult.matched) {
            console.warn("[Pipeline v4] Script slice fallback triggered", {
                beatId: beat.beat_id,
                reason: sliceResult.reason
            });
        }
        
        const shots = await apiDispatcher.enqueue<Shot[]>(
            userId, 'ANALYSIS', 'SCRIPT', `Atomizing Beat: ${beat.beat_id}`,
            () => runAtomizer({ ...beat, raw_script_slice: sliceResult.slice }, { 
                script_summary: scriptSummary,
                scene_summary: sceneSummary, 
                chars: charMeta, 
                props: props
            }, sceneHeader, lang),
            'HIGH'
        );

        beat.shots = shots;
        beat.is_processed = true;
        await throttledUpdate({ ...analysis }, 3);
    }));

    if (signal?.aborted) throw new Error("PROCESS_ABORTED_BY_USER");

    // --- Phase 4: L4 并行矩阵推演 (Batch All Produced Shots) ---
    const allShotsToReason: { shot: Shot, sceneSummary: string, beatSummary: string, props: any[] }[] = [];
    analysis.scenes.forEach(scene => {
        scene.beats.forEach(beat => {
            (beat.shots || []).filter(s => !s.is_reasoning_complete).forEach(shot => {
                allShotsToReason.push({ shot, sceneSummary: scene.scene_summary, beatSummary: beat.summary, props: scene.key_props || [] });
            });
        });
    });

    await Promise.all(allShotsToReason.map(async ({ shot, sceneSummary, beatSummary, props }) => {
        if (signal?.aborted) return;
        try {
            const matrix = await apiDispatcher.enqueue(
                userId, 'REASONING', 'STORYBOARD', `Expanding Shot: ${shot.shot_id}`,
                () => runExpansion(shot, { 
                    script_summary: scriptSummary,
                    scene_summary: sceneSummary,
                    beat_summary: beatSummary,
                    chars: charMeta, 
                    props: props 
                }, lang, style),
                'LOW'
            );
            
            shot.grid_prompt_matrix = matrix.map((m: any) => m.action);
            shot.cell_directives = matrix.map((m: any) => ({ 
                camera: m.camera, 
                lighting: m.lighting, 
                mood: m.mood 
            }));
            shot.is_reasoning_complete = true;
            
            await throttledUpdate({ ...analysis }, 4);
        } catch (e) { 
            console.error("[Pipeline v4] Shot reasoning failed:", shot.shot_id, e); 
        }
    }));

    if (signal?.aborted) throw new Error("PROCESS_ABORTED_BY_USER");
    
    await throttledUpdate({ ...analysis }, 5, true);
    return analysis;
};

export const generateStoryboardImage = async (
  userId: string,
  prompts: string[],
  style: string,
  aspectRatio: AspectRatio,
  imageSize: ImageSize,
  refs: AssetReference[],
  cellSpecificAssets: string[][] = [],
  context?: StoryboardContext
): Promise<string> => {
    return await genStoryboard(prompts, style, aspectRatio, imageSize, refs, cellSpecificAssets, context);
};

export const generateReferenceImage = async (
  userId: string,
  description: string, 
  style: string,
  assetType: AssetType,
  aspectRatio: string = '1:1',
  imageSize: string = '1K',
  references: string[] = [],
  styleReference?: string
): Promise<string> => {
    return await genRef(description, style, assetType, aspectRatio, imageSize, references, styleReference);
};

export { constructStoryboardPrompt };
