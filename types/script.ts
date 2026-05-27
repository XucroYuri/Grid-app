
import { AssetType } from './assets';

export interface ShotCellDirectives {
  camera?: string;
  lighting?: string;
  mood?: string;
}

export interface AudioVisualMeta {
  type: 'dialogue' | 'action' | 'transition' | 'general' | 'dual_dialogue';
  character?: string; // Speaking character
  dialogue?: string; // The speech text
  parenthetical?: string; // Emotion/Action cue inside dialogue
  extension?: string; // V.O. / O.S.
  visual_description?: string; // Detailed visual action for script readers
  
  // Technical Fields
  camera_movement?: string; // Specific camera move (Dolly, Pan)
  audio_cues?: string[]; // SFX (Sound Effects)
  music_cues?: string[]; // BGM (Background Music suggestions)
  vfx_cues?: string[]; // Visual Effects (Fire, Smoke, Magic)
  screen_text?: string; // Text overlay on screen
  lighting?: string; // Lighting description (e.g., "Cinematic, High Contrast")
}

export interface Shot {
  shot_id: string;
  formatted_id?: string; // Unified format: SHOT01_BEAT01_SC01
  description?: string; // Brief overview description of the shot's content
  narrative_desc: string; // Visual Prompt (Strictly for Image Gen)
  
  // Expanded Audiovisual Data (Script Source of Truth)
  audiovisual_content?: AudioVisualMeta; 
  
  grid_prompt_matrix: string[]; // Final 3x3 descriptions (Main Action)
  cell_directives?: (ShotCellDirectives | null)[]; // Structured cinematic data
  characters: string[] | null;
  cell_assets?: (string[] | null)[];
  context_clues?: string; // Lens context clues
  is_reasoning_complete?: boolean; // Reasoning completion flag
  duration?: number; // Duration in milliseconds (default 2000) for timeline playback
}

export interface Beat {
  beat_id: string;
  summary: string;
  start_text: string; // Original start anchor
  end_text: string;   // Original end anchor
  raw_script_slice?: string; // Extracted raw script text
  structured_content?: any; // L0 JSON Fragment (Array of SceneContent items)
  shots: Shot[];
  is_processed?: boolean; // Atomization completion flag
}

export interface PropDetail {
  name: string;
  aliases?: string[]; // Synonyms (e.g. Gun, Pistol)
  state: string; // Physical state (e.g. wet, broken)
  text_content?: string; // Text written on prop
}

export interface Scene {
  scene_id: string;
  header: string;
  location_type: 'INT' | 'EXT' | 'INT/EXT';
  scene_summary: string; // Environmental description + Atmosphere
  start_text: string; // Physical Anchor Start (Verbatim)
  end_text: string; // Physical Anchor End (Verbatim)
  key_props?: PropDetail[]; 
  beats: Beat[];
  structured_content?: any; // L0 JSON Scene Object
}

export interface ExtractedAsset {
  name: string;
  type: AssetType;
  description: string;
}

export interface CharacterMetadata {
  name: string;
  archetype: string;
  visual_identifiers?: string; // Key physical features
  micro_expressions?: string[]; // Habitual expressions
  aliases?: string[]; // For fuzzy matching
}

// L0 Schema Types
export interface ProductionScript {
  Screenplay: {
    Metadata: { Title?: string; Author?: string; };
    ScriptSequence: any[]; // Array of Scene Containers or Transitions
  }
}

export interface ScriptAnalysis {
  source_type?: 'raw_text' | 'l0_json';
  l0_data?: ProductionScript; // Optional L0 Data
  script_meta: {
    title: string;
    summary: string;
    detected_language?: string;
    character_analysis?: CharacterMetadata[];
    outline?: string; // Script outline
  };
  extracted_assets?: ExtractedAsset[];
  scenes: Scene[];
}
