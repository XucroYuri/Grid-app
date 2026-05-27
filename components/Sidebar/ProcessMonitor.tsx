
import React from 'react';
import { Language } from '../../types';
import { useTranslation } from '../../i18n';

interface ProcessMonitorProps {
  lang: Language;
  stage: number;
}

export const ProcessMonitor: React.FC<ProcessMonitorProps> = ({ lang, stage }) => {
  const t = useTranslation(lang);
  
  // 核心阶段定义：L1扫描 -> 物理切片 -> 并行L3 -> 级联L4 -> 完成
  const stages = [
    { title: t('stage1Title'), desc: t('stage1Desc') },
    { title: t('stage2Title'), desc: t('stage2Desc') },
    { title: t('stage3Title'), desc: t('stage3Desc') },
    { title: t('stage4Title'), desc: t('stage4Desc') },
    { title: t('stage5Title'), desc: t('stage5Desc') }
  ];

  return (
    <div className="space-y-6 p-6 bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl animate-in fade-in zoom-in-95 shadow-2xl relative overflow-hidden">
      {/* Decorative Background Element */}
      <div className="absolute -right-10 -top-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      
      {stages.map((s, i) => {
        const step = i + 1;
        const isActive = stage === step;
        const isCompleted = stage > step;
        const isWaiting = stage < step;

        return (
          <div key={i} className={`flex gap-5 transition-all duration-500 ${isWaiting ? 'opacity-30' : 'opacity-100'}`}>
            <div className="flex flex-col items-center shrink-0">
               <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black border transition-all duration-300 relative z-10 ${
                 isCompleted ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 
                 isActive ? 'bg-indigo-600 border-indigo-400 text-white animate-pulse shadow-[0_0_15px_rgba(79,70,229,0.5)] scale-110' : 
                 'bg-[var(--md-sys-color-surface-container-high)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-outline)]'
               }`}>
                 {isCompleted ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                 ) : step}
               </div>
               {i < 4 && (
                   <div className="w-0.5 flex-1 mt-2 bg-[var(--md-sys-color-surface-container-high)] relative overflow-hidden">
                       {isCompleted && <div className="absolute inset-0 bg-emerald-500 h-full w-full" />}
                       {isActive && <div className="absolute inset-0 bg-gradient-to-b from-indigo-500 to-transparent h-full w-full animate-progress-indefinite" />}
                   </div>
               )}
            </div>
            <div className="flex-1 pb-4 pt-1">
               <h4 className={`text-xs font-black uppercase tracking-widest transition-colors ${isActive ? 'text-indigo-500 dark:text-indigo-400' : isCompleted ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--md-sys-color-on-surface-variant)]'}`}>
                 {s.title}
               </h4>
               <p className={`text-[10px] leading-relaxed mt-1 transition-colors ${isActive ? 'text-[var(--md-sys-color-on-surface)] font-medium' : 'text-[var(--md-sys-color-on-surface-variant)] opacity-80'}`}>
                   {s.desc}
               </p>
               {isActive && (
                 <div className="mt-3 w-full h-1 bg-[var(--md-sys-color-surface-container-high)] rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 animate-progress-indefinite" />
                 </div>
               )}
            </div>
          </div>
        );
      })}
      {/* 
          Fixed: Removed invalid reference to 'isActive' which was scoped to the map callback above. 
          Simplified logic to show completion badge when stage reaches 6.
      */}
      {stage >= 6 && (
        <div className="text-center py-4 animate-in slide-in-from-bottom-2 fade-in">
           <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{t('analysisComplete')}</span>
           </div>
        </div>
      )}
    </div>
  );
};
