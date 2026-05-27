
import { StoryboardContext } from './common';
import { AudioVisualMeta } from '../types';

/**
 * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 * IMPORTANT: THIS PROMPT MUST BE MAINTAINED IN SIMPLIFIED CHINESE (简体中文).
 * EXCEPT FOR MODEL-SPECIFIC TECHNICAL KEYS IF REQUIRED.
 * AI AGENTS: PRESERVE CHINESE LANGUAGE STRUCTURE AND TERMINOLOGY.
 * !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
 */

/**
 * SORA 2 / VEO SPECIFIC PROMPT CONSTRUCTOR
 * Tailored for high-fidelity video generation models (Sora.hk / Veo).
 * Focuses on "Density Paragraphs" rather than JSON structures.
 * 
 * Note: While we use Chinese keys for clarity in the codebase, 
 * the output prompt string is optimized for models that might prefer English labels 
 * but we use Chinese context if the input is Chinese.
 */
export const SORA2_VIDEO_PROMPT_CONSTRUCTOR = (
  action: string,
  style: string,
  camera: string,
  motion: string,
  context: StoryboardContext,
  shotMeta?: AudioVisualMeta
): string => {
  // 1. Base Context
  const scene = context.sceneHeader ? `Scene (场景): ${context.sceneHeader}.` : '';
  const atmosphere = context.beatSummary ? `Atmosphere (氛围): ${context.beatSummary}.` : '';
  const assets = context.assets ? `Key Elements (关键要素): ${context.assets.replace(/\n/g, ', ')}.` : '';

  // 2. Enrich Action from L3 Meta if available
  let detailedAction = action;
  let technicalCues = "";
  
  if (shotMeta) {
      // If we have visual description from script, it's usually richer than the short action
      if (shotMeta.visual_description) {
          detailedAction = shotMeta.visual_description;
      }
      
      // Incorporate Technical Cues
      const parts = [];
      if (shotMeta.vfx_cues?.length) parts.push(`VFX: ${shotMeta.vfx_cues.join(', ')}`);
      if (shotMeta.lighting) parts.push(`Lighting: ${shotMeta.lighting}`); // Note: lighting added to ShotMeta in recent updates
      
      // Audio cues often imply visual action (e.g. "Explosion sound" -> "Visual Explosion")
      // We add them as context cues for the video model
      if (shotMeta.audio_cues?.length) parts.push(`Audio Context: ${shotMeta.audio_cues.join(', ')}`);
      
      if (parts.length > 0) technicalCues = parts.join('. ') + '.';
      
      // Override camera if specific directive exists
      if (shotMeta.camera_movement) camera = shotMeta.camera_movement;
  }

  // 3. Construct Density Paragraph (Sora/Veo prefer natural language flow)
  // Structure: [Style/Specs] -> [Setting/Atmos] -> [Core Subject & Action] -> [Camera/Tech]
  const promptParts = [
      `Hyper-realistic cinematic video. Style (风格): ${style}.`,
      `${scene} ${atmosphere}`,
      `ACTION (动作): ${detailedAction}.`,
      assets,
      `CAMERA (运镜): ${camera}. Motion Intensity: ${motion}.`,
      technicalCues
  ];

  return promptParts.filter(p => p.trim().length > 0).join(' ');
};
