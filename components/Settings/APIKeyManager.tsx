
import React, { useState } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { APIKeyInput } from './APIKeyInput';
import { useTranslation } from '../../i18n';
import type { VideoProviderId } from '../../services/video/types';

interface APIKeyManagerProps {
  onClose: () => void;
}

export const APIKeyManager: React.FC<APIKeyManagerProps> = ({ onClose }) => {
  const { apiConfig, setApiConfig, lang } = useGlobalContext();
  const t = useTranslation(lang);
  const [keys, setKeys] = useState({
      ...apiConfig,
      volcengine: apiConfig.volcengine || ''
  });
  const [isSaved, setIsSaved] = useState(false);

  const selectedVideoProvider: VideoProviderId = keys.videoProvider || (keys.volcengine ? 'volcengine-seedance' : 'sora-hk');

  const setVideoProvider = (provider: VideoProviderId) => {
      setKeys({ ...keys, videoProvider: provider });
  };

  const handleSaveKeys = () => {
      setApiConfig(keys);
      setIsSaved(true);
      setTimeout(() => {
          setIsSaved(false);
          onClose(); 
      }, 800);
  };

  return (
      <div className="w-[360px] bg-[var(--md-sys-color-surface)] border border-[var(--md-sys-color-outline-variant)] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 origin-top-right flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-[var(--md-sys-color-outline-variant)] flex items-center justify-between bg-[var(--md-sys-color-surface-container)]">
              <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-500">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
                  </div>
                  <h3 className="text-sm font-black text-[var(--md-sys-color-on-surface)] uppercase tracking-widest">{t('apiKeys')}</h3>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-[var(--md-sys-color-surface-container-high)] rounded-full transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
          </div>
          
          <div className="p-6 space-y-8 flex-1 bg-[var(--md-sys-color-surface)] overflow-y-auto max-h-[70vh] custom-scrollbar">
              
              <div className="space-y-6">
                <APIKeyInput 
                    label="ZENMUX (Unified)"
                    value={keys.zenmux}
                    onChange={(v) => setKeys({...keys, zenmux: v})}
                    placeholder="sk-..."
                    description="[CORE] 用于剧本分析、分镜绘图 (Gemini 3.0)。Zenmux Unified Gateway."
                    color="indigo"
                    link={{ url: "https://zenmux.ai", text: "获取密钥" }}
                />

                <APIKeyInput 
                    label="Sora.hk (Video Only)"
                    value={keys.sorahk}
                    onChange={(v) => setKeys({...keys, sorahk: v})}
                    placeholder="sora-..."
                    description="[VIDEO] 兼容保留的视频生成通道，可作为 Seedance 之外的 fallback。"
                    color="purple"
                    link={{ url: "https://sora.hk", text: "获取密钥" }}
                />

                <APIKeyInput 
                    label="Volcengine Ark (Seedance)"
                    value={keys.volcengine}
                    onChange={(v) => setKeys({...keys, volcengine: v})}
                    placeholder="ark-..."
                    description="[VIDEO] Seedance 2.0 官方 Ark API Key，用于单镜头文生/图生视频任务。"
                    color="emerald"
                    link={{ url: "https://console.volcengine.com/ark", text: "获取密钥" }}
                />

                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase tracking-widest">Video Provider</span>
                        <span className="text-[9px] text-[var(--md-sys-color-outline)] uppercase tracking-widest">Local BYOK</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--md-sys-color-surface-container)] p-1 border border-[var(--md-sys-color-outline-variant)]">
                        <button
                            type="button"
                            aria-pressed={selectedVideoProvider === 'sora-hk'}
                            onClick={() => setVideoProvider('sora-hk')}
                            className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${selectedVideoProvider === 'sora-hk' ? 'bg-purple-600 text-white shadow-sm' : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)]'}`}
                        >
                            Sora.hk
                        </button>
                        <button
                            type="button"
                            aria-pressed={selectedVideoProvider === 'volcengine-seedance'}
                            onClick={() => setVideoProvider('volcengine-seedance')}
                            className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${selectedVideoProvider === 'volcengine-seedance' ? 'bg-emerald-600 text-white shadow-sm' : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)]'}`}
                        >
                            Seedance 2.0
                        </button>
                    </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--md-sys-color-outline-variant)]">
                  <div className="p-4 bg-[var(--md-sys-color-surface-container-low)] rounded-2xl border border-[var(--md-sys-color-outline-variant)] space-y-3">
                      <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                          <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">End-to-End Obfuscation</span>
                      </div>
                      <p className="text-[9px] text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
                          您的密钥将使用设备指纹进行混淆加密，仅存储在本地浏览器中，GCDir 服务器无法读取。
                      </p>
                  </div>
              </div>

              <button 
                  onClick={handleSaveKeys}
                  className={`w-full py-4 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 ${isSaved ? 'bg-emerald-600 text-white shadow-emerald-500/20' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'}`}
              >
                  {isSaved ? (
                      <>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M5 13l4 4L19 7" /></svg>
                        Encryption Applied
                      </>
                  ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                        Save Securely
                      </>
                  )}
              </button>
          </div>
      </div>
  );
};
