
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Language, AspectRatio, ImageSize, CustomStyle } from '../types';
import { obfuscate, deobfuscate } from '../utils/security';
import type { VideoProviderId } from '../services/video/types';

const DEFAULT_STYLE_PROMPT = "Japanese 2D anime style, clean line art, vibrant colors, cel shaded, flat color, high quality digital art";

export type AppModule = 'dashboard' | 'script' | 'video';

export interface APIConfig {
  zenmux: string;
  sorahk: string;
  volcengine: string;
  videoProvider?: VideoProviderId;
}

export interface UIConfigContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  script: string;
  setScript: React.Dispatch<React.SetStateAction<string>>;
  style: string;
  setStyle: (s: string) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (r: AspectRatio) => void;
  imageSize: ImageSize;
  setImageSize: (s: ImageSize) => void;
  isGlobalStyleEnabled: boolean;
  setIsGlobalStyleEnabled: (b: boolean) => void;
  globalStyle: string;
  setGlobalStyle: (s: string) => void;
  customStyles: CustomStyle[];
  addCustomStyle: (label: string, value: string) => void;
  deleteCustomStyle: (id: string) => void;
  isHeaderVisible: boolean;
  setIsHeaderVisible: (visible: boolean) => void;
  activeModule: AppModule;
  setActiveModule: (mod: AppModule) => void;
  apiConfig: APIConfig;
  setApiConfig: (config: APIConfig) => void;
}

const UIConfigContext = createContext<UIConfigContextType | undefined>(undefined);

const isVideoProviderId = (value: unknown): value is VideoProviderId => (
  value === 'sora-hk' || value === 'volcengine-seedance'
);

const defaultAPIConfig = (): APIConfig => ({ zenmux: '', sorahk: '', volcengine: '' });

export const UIConfigProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('gc-lang') as Language) || 'zh');
  const [script, setScript] = useState<string>(localStorage.getItem('gc-draft-script') || '');
  const [style, setStyle] = useState<string>(localStorage.getItem('gc-draft-style') || DEFAULT_STYLE_PROMPT);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>((localStorage.getItem('gc-draft-aspect-ratio') as AspectRatio) || AspectRatio.RATIO_16_9);
  const [imageSize, setImageSize] = useState<ImageSize>((localStorage.getItem('gc-draft-image-size') as ImageSize) || ImageSize.SIZE_1K);
  const [isGlobalStyleEnabled, setIsGlobalStyleEnabled] = useState<boolean>(() => localStorage.getItem('gc-is-global-style-enabled') === 'true');
  const [globalStyle, setGlobalStyle] = useState<string>(() => localStorage.getItem('gc-global-style') || DEFAULT_STYLE_PROMPT);
  const [customStyles, setCustomStyles] = useState<CustomStyle[]>(() => {
    const saved = localStorage.getItem('gc-custom-styles');
    return saved ? JSON.parse(saved) : [];
  });
  
  // [SECURITY] Initialize API Config with Deobfuscation & Migration
  const [apiConfig, setApiConfigState] = useState<APIConfig>(() => {
    const saved = localStorage.getItem('gc-api-config');
    if (!saved) return defaultAPIConfig();
    try {
        const parsed = JSON.parse(saved);
        // Migration: Check for old 'aihubmix' key if 'zenmux' is missing
        const zenmuxKey = parsed.zenmux 
            ? deobfuscate(parsed.zenmux) 
            : (parsed.aihubmix ? deobfuscate(parsed.aihubmix) : '');
            
        return {
            zenmux: zenmuxKey,
            sorahk: parsed.sorahk ? deobfuscate(parsed.sorahk) : '',
            volcengine: parsed.volcengine ? deobfuscate(parsed.volcengine) : '',
            videoProvider: isVideoProviderId(parsed.videoProvider) ? parsed.videoProvider : undefined
        };
    } catch (e) {
        console.warn("Failed to load/decrypt API config", e);
        return defaultAPIConfig();
    }
  });

  const [activeModule, setActiveModule] = useState<AppModule>('dashboard');
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);

  useEffect(() => { localStorage.setItem('gc-lang', lang); }, [lang]);
  useEffect(() => { localStorage.setItem('gc-draft-script', script); }, [script]);
  useEffect(() => { localStorage.setItem('gc-draft-style', style); }, [style]);
  useEffect(() => { localStorage.setItem('gc-draft-aspect-ratio', aspectRatio); }, [aspectRatio]);
  useEffect(() => { localStorage.setItem('gc-draft-image-size', imageSize); }, [imageSize]);
  useEffect(() => { localStorage.setItem('gc-is-global-style-enabled', String(isGlobalStyleEnabled)); }, [isGlobalStyleEnabled]);
  useEffect(() => { localStorage.setItem('gc-global-style', globalStyle); }, [globalStyle]);
  useEffect(() => { localStorage.setItem('gc-custom-styles', JSON.stringify(customStyles)); }, [customStyles]);

  // [SECURITY] Custom Setter to Obfuscate on Save
  const setApiConfig = useCallback((newConfig: APIConfig) => {
      setApiConfigState(newConfig);
      try {
          const secureStore = {
              zenmux: newConfig.zenmux ? obfuscate(newConfig.zenmux) : '',
              sorahk: newConfig.sorahk ? obfuscate(newConfig.sorahk) : '',
              volcengine: newConfig.volcengine ? obfuscate(newConfig.volcengine) : '',
              videoProvider: newConfig.videoProvider || ''
          };
          localStorage.setItem('gc-api-config', JSON.stringify(secureStore));
      } catch (e) {
          console.error("Failed to secure save API config", e);
      }
  }, []);

  const addCustomStyle = useCallback((label: string, value: string) => {
    const newStyle: CustomStyle = {
      id: crypto.randomUUID(),
      label: label.trim() || 'New Style',
      value: value.trim() || DEFAULT_STYLE_PROMPT
    };
    setCustomStyles(prev => [...prev, newStyle]);
  }, []);

  const deleteCustomStyle = useCallback((id: string) => {
    setCustomStyles(prev => prev.filter(s => s.id !== id));
  }, []);

  const value = {
    lang, setLang,
    script, setScript,
    style, setStyle,
    aspectRatio, setAspectRatio,
    imageSize, setImageSize,
    isGlobalStyleEnabled, setIsGlobalStyleEnabled,
    globalStyle, setGlobalStyle,
    customStyles, addCustomStyle, deleteCustomStyle,
    isHeaderVisible, setIsHeaderVisible,
    activeModule, setActiveModule,
    apiConfig, setApiConfig
  };

  return (
    <UIConfigContext.Provider value={value}>
      {children}
    </UIConfigContext.Provider>
  );
};

export const useUIConfigContext = () => {
  const context = useContext(UIConfigContext);
  if (!context) throw new Error("useUIConfigContext must be used within UIConfigProvider");
  return context;
};
