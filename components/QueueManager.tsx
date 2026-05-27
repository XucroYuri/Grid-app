
import React, { useState } from 'react';
import { GlobalTaskStatus, TaskType, TaskPayload, User } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useGlobalContext } from '../contexts/GlobalContext';
import { useTranslation } from '../i18n';

interface QueueManagerProps {
  isOpen: boolean;
  onClose: () => void;
  status: GlobalTaskStatus;
  onCancelTask: (id: string) => void;
  onPrioritizeTask: (id: string) => void;
}

const getTypeColor = (type: TaskType) => {
  switch (type) {
    case 'ANALYSIS': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
    case 'REASONING': return 'text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
    case 'RENDERING': return 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    default: return 'text-[var(--md-sys-color-on-surface-variant)] bg-[var(--md-sys-color-surface-container)] border-[var(--md-sys-color-outline-variant)]';
  }
};

interface RenderTaskRowProps {
  task: TaskPayload;
  index: number;
  isActive: boolean;
  user: User | null;
  onPrioritizeTask: (id: string) => void;
  onCancelTask: (id: string) => void;
  t: (key: any) => string;
}

const RenderTaskRow: React.FC<RenderTaskRowProps> = ({ 
  task, index, isActive, user, onPrioritizeTask, onCancelTask, t 
}) => (
  <div className={`flex items-center gap-4 p-3 border rounded-lg relative overflow-hidden group ${isActive ? 'bg-[var(--md-sys-color-surface-container)] border-blue-500/30' : 'bg-[var(--md-sys-color-surface-container-low)] border-[var(--md-sys-color-outline-variant)] hover:bg-[var(--md-sys-color-surface-container-high)]'}`}>
      {isActive && <div className="absolute bottom-0 left-0 h-0.5 bg-blue-500 w-full animate-progress-indefinite" />}
      
      <div className="flex flex-col items-center gap-1 min-w-[24px]">
          <span className="text-[10px] font-mono text-[var(--md-sys-color-outline)] font-bold">#{index + 1}</span>
      </div>
      
      <div className="flex-1 min-w-0 z-10">
          <div className="flex items-center gap-2 mb-1">
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${getTypeColor(task.type)} uppercase`}>{task.type}</span>
              <span className="text-[9px] text-[var(--md-sys-color-outline)] font-mono">[{task.module}]</span>
              {isActive && <span className="text-[9px] text-blue-500 font-mono font-bold animate-pulse">{t('statusRunning')}</span>}
              {task.priority === 'HIGH' && !isActive && <span className="text-[9px] bg-red-500/10 text-red-500 border border-red-500/20 px-1.5 rounded font-bold uppercase tracking-wider">{t('statusPriority')}</span>}
          </div>
          <div className="text-xs text-[var(--md-sys-color-on-surface)] font-medium truncate font-mono">{task.label}</div>
      </div>

      {task.ownerId === user?.id && (
          <div className={`flex items-center gap-2 transition-opacity ${isActive ? '' : 'opacity-0 group-hover:opacity-100'}`}>
              {!isActive && task.priority !== 'HIGH' && (
                  <button 
                    onClick={() => onPrioritizeTask(task.id)}
                    className="p-1.5 bg-[var(--md-sys-color-surface-container-high)] text-blue-500 hover:bg-blue-600 hover:text-white rounded border border-[var(--md-sys-color-outline-variant)] transition-all"
                    title={t('actionPrioritize')}
                  >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                  </button>
              )}
              <button 
                onClick={() => onCancelTask(task.id)}
                className="p-1.5 bg-[var(--md-sys-color-surface-container-high)] text-red-500 hover:bg-red-600 hover:text-white rounded border border-[var(--md-sys-color-outline-variant)] transition-all"
                title={t('cancel')}
              >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
          </div>
      )}
  </div>
);

export const QueueManager: React.FC<QueueManagerProps> = ({ 
  isOpen, onClose, status, onCancelTask, onPrioritizeTask 
}) => {
  const { user } = useAuth();
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);
  const [viewMode, setViewMode] = useState<'MINE' | 'SYSTEM'>('MINE');

  if (!isOpen) return null;

  const activeList = viewMode === 'MINE' 
    ? status.activeDetails.filter(t => t.ownerId === user?.id)
    : status.activeDetails;

  const queuedList = viewMode === 'MINE'
    ? status.queuedDetails.filter(t => t.ownerId === user?.id)
    : status.queuedDetails;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--md-sys-color-outline-variant)] flex items-center justify-between bg-[var(--md-sys-color-surface-container-low)]">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-lg bg-[var(--md-sys-color-surface-container-high)] flex items-center justify-center text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline-variant)]">
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            </div>
            <div>
               <h3 className="text-sm font-bold text-[var(--md-sys-color-on-surface)] uppercase tracking-wider">{t('processManager')}</h3>
               <p className="text-[10px] text-[var(--md-sys-color-outline)] font-bold uppercase tracking-wider">{t('systemMonitor')}</p>
            </div>
          </div>
          
          <div className="flex bg-[var(--md-sys-color-surface-container-high)] p-1 rounded-lg border border-[var(--md-sys-color-outline-variant)]">
              <button 
                onClick={() => setViewMode('MINE')} 
                className={`px-4 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${viewMode === 'MINE' ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] shadow' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'}`}
              >
                  {t('myTasks')} ({status.userStats.activeAnalysis + status.userStats.activeRendering + status.userStats.activeReasoning})
              </button>
              <button 
                onClick={() => setViewMode('SYSTEM')} 
                className={`px-4 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${viewMode === 'SYSTEM' ? 'bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] shadow' : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'}`}
              >
                  {t('systemLoad')}
              </button>
          </div>

          <button onClick={onClose} className="p-2 text-[var(--md-sys-color-outline)] hover:text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] rounded-lg transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8 bg-[var(--md-sys-color-surface-container-lowest)]">
           
           {/* Active Section */}
           <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em] flex items-center gap-2">
                 {t('activeThreads')}
                 <span className="bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded text-[9px] border border-blue-500/20 font-mono">{activeList.length}</span>
              </h4>
              {activeList.length === 0 ? (
                  <div className="p-4 rounded-lg border border-dashed border-[var(--md-sys-color-outline-variant)] text-center bg-[var(--md-sys-color-surface-container-low)]">
                      <span className="text-[10px] text-[var(--md-sys-color-outline)] font-bold uppercase tracking-widest">{t('statusIdle')}</span>
                  </div>
              ) : (
                  <div className="space-y-2">
                      {activeList.map((task, idx) => (
                        <RenderTaskRow 
                          key={task.id} 
                          task={task} 
                          index={idx} 
                          isActive={true} 
                          user={user}
                          onPrioritizeTask={onPrioritizeTask}
                          onCancelTask={onCancelTask}
                          t={t}
                        />
                      ))}
                  </div>
              )}
           </div>

           {/* Queue Section */}
           <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-[var(--md-sys-color-outline)] uppercase tracking-[0.2em] flex items-center gap-2">
                 {t('waiting')}
                 <span className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)] px-2 py-0.5 rounded text-[9px] border border-[var(--md-sys-color-outline-variant)] font-mono">{queuedList.length}</span>
              </h4>
              
              {queuedList.length === 0 ? (
                  <div className="p-6 rounded-lg border border-dashed border-[var(--md-sys-color-outline-variant)] text-center flex flex-col items-center gap-2 bg-[var(--md-sys-color-surface-container-low)]">
                      <span className="text-[10px] text-[var(--md-sys-color-outline)] font-bold uppercase tracking-widest">{t('queueEmpty')}</span>
                  </div>
              ) : (
                  <div className="space-y-2">
                      {queuedList.map((task, idx) => (
                        <RenderTaskRow 
                          key={task.id} 
                          task={task} 
                          index={idx} 
                          isActive={false}
                          user={user}
                          onPrioritizeTask={onPrioritizeTask}
                          onCancelTask={onCancelTask}
                          t={t}
                        />
                      ))}
                  </div>
              )}
           </div>

        </div>
        
        {/* Footer Stats */}
        <div className="bg-[var(--md-sys-color-surface-container-low)] px-6 py-3 border-t border-[var(--md-sys-color-outline-variant)] flex justify-between items-center text-[10px] font-mono text-[var(--md-sys-color-outline)]">
            <span>{t('dispatcherVer')} ({viewMode})</span>
            <div className="flex gap-4">
                <span>{t('renderingStat')}: {viewMode === 'MINE' ? status.userStats.activeRendering : status.globalStats.activeRendering}</span>
                <span>{t('logicStat')}: {viewMode === 'MINE' ? status.userStats.activeReasoning : status.globalStats.activeReasoning}</span>
            </div>
        </div>
      </div>
    </div>
  );
};
