
import React from 'react';
import { Shot } from '../../../types';

interface GenerationPanelProps {
  activeShot: Shot | null;
  isGenerating: boolean;
  progress: number;
  error: string | null;
  prompt: string;
  setPrompt: (s: string) => void;
  motionStrength: number;
  setMotionStrength: (n: number) => void;
  duration: 5 | 10;
  setDuration: (n: 5 | 10) => void;
  useSourceImage: boolean;
  setUseSourceImage: (b: boolean) => void;
  hasSourceImage: boolean;
  onGenerate: () => void;
  onEnhancePrompt?: () => void;
  isEnhancing?: boolean;
}

const DURATION_BLOCKS: (5 | 10)[] = [5, 10];

export const GenerationPanel: React.FC<GenerationPanelProps> = ({
  activeShot, isGenerating, progress, error,
  prompt, setPrompt, motionStrength, setMotionStrength,
  duration, setDuration, useSourceImage, setUseSourceImage,
  hasSourceImage, onGenerate, onEnhancePrompt, isEnhancing
}) => {
  if (!activeShot) {
      return (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center gap-4 animate-in fade-in duration-500">
              <div className="w-12 h-12 rounded-2xl bg-[var(--md-sys-color-surface-container-high)] flex items-center justify-center opacity-20">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--md-sys-color-outline)]">
                  Waiting for Input
              </span>
          </div>
      );
  }

  return (
    <div className="flex flex-col h-full bg-[var(--md-sys-color-surface-container-low)]">
        <div className="h-14 border-b border-[var(--md-sys-color-outline-variant)] flex items-center px-6 shrink-0">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--md-sys-color-on-surface)]">
                {activeShot.formatted_id ?? 'Parameters'}
            </span>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
            <div className="space-y-3">
                <span className="text-[9px] font-black text-[var(--md-sys-color-outline)] uppercase tracking-widest px-1">Source Configuration</span>
                <div 
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                        useSourceImage && hasSourceImage 
                        ? 'bg-indigo-500/10 border-indigo-500/30' 
                        : 'bg-[var(--md-sys-color-surface)] border-[var(--md-sys-color-outline-variant)] opacity-60'
                    }`}
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${useSourceImage && hasSourceImage ? 'bg-indigo-500 text-white' : 'bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-outline)]'}`}>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs font-black text-[var(--md-sys-color-on-surface)] uppercase tracking-tight">I2V Protocol</span>
                            <span className="text-[8px] font-bold text-[var(--md-sys-color-outline)] uppercase">{hasSourceImage ? 'Storyboard Linked' : 'No Storyboard Found'}</span>
                        </div>
                    </div>
                    <button 
                        onClick={() => hasSourceImage && setUseSourceImage(!useSourceImage)}
                        disabled={!hasSourceImage || isGenerating}
                        className={`w-10 h-6 rounded-full transition-all relative ${useSourceImage && hasSourceImage ? 'bg-indigo-500' : 'bg-[var(--md-sys-color-surface-container-highest)]'} ${isGenerating ? 'opacity-50' : ''}`}
                    >
                        <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${useSourceImage && hasSourceImage ? 'translate-x-4' : ''}`} />
                    </button>
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                    <span className="text-[9px] font-black text-[var(--md-sys-color-outline)] uppercase tracking-widest">Motion Prompt</span>
                    {onEnhancePrompt && (
                        <button 
                            onClick={onEnhancePrompt} 
                            disabled={isEnhancing || isGenerating || !prompt.trim()}
                            className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider transition-all px-2 py-1 rounded-lg ${isEnhancing ? 'bg-indigo-500/10 text-indigo-500' : 'text-indigo-600 hover:bg-indigo-500/5'}`}
                        >
                            {isEnhancing ? (
                                <span className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            )}
                            Magic_Enhance
                        </button>
                    )}
                </div>
                <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    disabled={isGenerating}
                    className="w-full h-36 bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl p-4 text-xs text-[var(--md-sys-color-on-surface)] leading-relaxed focus:ring-2 focus:ring-indigo-500/20 outline-none resize-none custom-scrollbar placeholder:italic disabled:opacity-50"
                    placeholder="Describe the cinematic action and camera trajectory..."
                />
            </div>

            <div className="space-y-6">
                <div className="space-y-3">
                    <div className="flex justify-between text-[9px] uppercase font-black text-[var(--md-sys-color-outline)] tracking-widest px-1">
                        <span>Motion Dynamics</span>
                        <span className="text-indigo-500 font-mono">LV.{motionStrength}</span>
                    </div>
                    <div className="px-1 h-6 flex items-center relative">
                        <div className="h-1 w-full bg-[var(--md-sys-color-surface-container-highest)] rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${(motionStrength / 10) * 100}%` }} />
                        </div>
                        <input 
                            type="range" 
                            min="1" max="10" step="1" 
                            value={motionStrength} 
                            onChange={(e) => setMotionStrength(parseInt(e.target.value))}
                            disabled={isGenerating}
                            className="absolute inset-0 w-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <span className="text-[9px] font-black text-[var(--md-sys-color-outline)] uppercase tracking-widest px-1">Duration Block</span>
                    <div className="flex gap-2 p-1 bg-[var(--md-sys-color-surface-container)] rounded-xl border border-[var(--md-sys-color-outline-variant)]">
                        {DURATION_BLOCKS.map(d => (
                            <button 
                                key={d}
                                onClick={() => setDuration(d)}
                                disabled={isGenerating}
                                className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${duration === d ? 'bg-indigo-600 text-white shadow-md' : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)]'} disabled:opacity-50`}
                            >
                                {d} Seconds
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-xl flex items-start gap-3 animate-in shake duration-500">
                    <div className="shrink-0 mt-0.5 text-red-500">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4 className="text-[9px] font-black text-red-500 uppercase tracking-widest mb-1">Execution Failed</h4>
                        <p className="text-[10px] text-red-400/80 leading-relaxed font-mono break-words">{error}</p>
                    </div>
                </div>
            )}
        </div>

        <div className="p-5 border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]/50 backdrop-blur shrink-0">
            <button 
                onClick={onGenerate}
                disabled={isGenerating || !prompt.trim()}
                className={`
                    w-full py-4 rounded-xl text-xs font-black uppercase tracking-[0.3em] shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95
                    ${isGenerating 
                        ? 'bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-outline)] cursor-not-allowed border border-[var(--md-sys-color-outline-variant)] shadow-none' 
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20 border border-indigo-400/20'
                    }
                `}
            >
                {isGenerating ? (
                    <>
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        <span>Rendering {progress > 0 ? `${progress}%` : '...'}</span>
                    </>
                ) : (
                    <>
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                        <span>Start Video Synthesis</span>
                    </>
                )}
            </button>
        </div>
    </div>
  );
};
