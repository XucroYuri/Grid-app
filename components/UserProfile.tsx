
import React, { useRef } from 'react';
import { useTranslation } from '../i18n';
import { useGlobalContext } from '../contexts/GlobalContext';
import { useAuth } from '../contexts/AuthContext';

interface UserProfileProps {
  onClose: () => void;
  onOpenProKey?: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ onClose, onOpenProKey }) => {
  const { lang, exportProject, importProject } = useGlobalContext();
  const { user, logout } = useAuth();
  const t = useTranslation(lang);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  return (
    <div className="w-[300px] bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 origin-top-right">
      <div className="p-5 bg-[var(--md-sys-color-surface-container)] border-b border-[var(--md-sys-color-outline-variant)] flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
            {user.name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
            <h3 className="text-xs font-bold text-[var(--md-sys-color-on-surface)] truncate">{user.name}</h3>
            <p className="text-[10px] text-[var(--md-sys-color-on-surface-variant)] truncate">{user.email}</p>
        </div>
      </div>

      <div className="p-2 space-y-1">
          {onOpenProKey && (
              <div className="px-2 py-2">
                  <button 
                      onClick={onOpenProKey}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 transition-colors text-xs font-black uppercase tracking-widest border border-indigo-500/20"
                  >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
                      {t('apiKeys') || 'Select Pro Key'}
                  </button>
                  <p className="text-[8px] text-center mt-2 opacity-40 uppercase tracking-tighter">Requires paid GCP project. <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline">Billing Info</a></p>
              </div>
          )}

          <div className="h-px bg-[var(--md-sys-color-outline-variant)] mx-2 my-1" />

          <button onClick={() => exportProject()} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)] transition-colors text-xs font-bold uppercase tracking-wider">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              {t('exportBackup')}
          </button>
          
          <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)] transition-colors text-xs font-bold uppercase tracking-wider">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4-4m4 4v12" /></svg>
              {t('importBackup')}
          </button>
          <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={(e) => e.target.files?.[0] && importProject(e.target.files[0])} />
      </div>

      <div className="p-2 border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]">
         <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors text-xs font-bold uppercase tracking-wider">
            {t('signOut')}
         </button>
      </div>
    </div>
  );
};
