
import { useState, useRef, useEffect, useMemo } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';

export function useHeaderInteraction() {
  const { 
    lang, setLang, 
    aspectRatio, setAspectRatio, 
    imageSize, setImageSize, 
    style, setStyle,
    isGlobalStyleEnabled, setIsGlobalStyleEnabled,
    globalStyle, setGlobalStyle,
    customStyles, addCustomStyle, deleteCustomStyle,
    activeModule, setActiveModule // Added
  } = useGlobalContext();
  const t = useTranslation(lang);
  
  const [isStyleOpen, setIsStyleOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  // Custom Style Creator State
  const [isAddingStyle, setIsAddingStyle] = useState(false);
  const [newStyleTitle, setNewStyleTitle] = useState('');
  const [newStylePrompt, setNewStylePrompt] = useState('');
  
  const settingsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    if (isSettingsOpen || isProfileOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSettingsOpen, isProfileOpen]);

  const defaultPresets = useMemo(() => [
    { label: t('styleCinematic'), value: "Cinematic lighting, high contrast, 8k resolution, photorealistic, shallow depth of field, anamorphic lens flares, color graded" },
    { label: t('styleAnime'), value: "Japanese anime style, Makoto Shinkai style, vibrant colors, highly detailed backgrounds, 2D cell shading, 4k" },
    { label: t('styleSketch'), value: "Rough storyboard sketch, pencil drawing, monochrome, loose lines, expressive, concept art" },
    { label: t('styleNoir'), value: "Film noir style, high contrast black and white, dramatic shadows, dutch angles, smoke, vintage detective film look" },
    { label: t('styleGhibli'), value: "Studio Ghibli style, watercolor backgrounds, whimsical, soft lighting, detailed nature, peaceful atmosphere" },
    { label: t('styleCyberpunk'), value: "Cyberpunk city, neon lights, rain, high tech low life, futuristic, vibrant purple and blue colors, volumetric fog" },
    { label: t('stylePixar'), value: "3D Pixar animation style, soft lighting, vibrant colors, cute characters, high detail render, ambient occlusion" },
    { label: t('styleWatercolor'), value: "Watercolor painting, soft edges, pastel colors, paper texture, artistic, flowing" },
    { label: t('styleOil'), value: "Oil painting texture, expressive brushstrokes, impressionist style, rich colors, artistic" },
    { label: t('styleVector'), value: "Flat vector illustration, clean lines, minimalist, corporate Memphis style, vibrant solid colors" },
    { label: t('stylePixel'), value: "Retro 16-bit pixel art, limited color palette, video game aesthetic, sharp edges" },
    { label: t('styleUE5'), value: "Unreal Engine 5 render, hyper-realistic, ray tracing, volumetric lighting, dense detail, cinematic" },
    { label: t('styleComic'), value: "Hand-drawn comic book art, inked lines, half-tone dots, dynamic shadows, bold action lines" },
    { label: t('styleWesAnderson'), value: "Wes Anderson aesthetic, symmetrical composition, pastel color palette, whimsical, meticulous detail" },
  ], [t]);

  const handleAddCustomStyle = () => {
    if (!newStyleTitle.trim() || !newStylePrompt.trim()) return;
    addCustomStyle(newStyleTitle.trim(), newStylePrompt.trim());
    setNewStyleTitle('');
    setNewStylePrompt('');
    setIsAddingStyle(false);
  };

  const modules = [
    { id: 'project', label: t('modProject'), disabled: true, isRoot: true, icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' },
    // SCRIPT module now activates the new editor
    { 
        id: 'script', 
        label: t('modScript'), 
        disabled: false, 
        active: activeModule === 'script',
        action: () => setActiveModule('script'),
        icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' 
    },
    // STORYBOARD module returns to dashboard
    { 
        id: 'storyboard', 
        label: t('modStoryboard'), 
        active: activeModule === 'dashboard', 
        action: () => setActiveModule('dashboard'),
        icon: 'M4 6a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' 
    },
    // VIDEO module now active
    { 
        id: 'video', 
        label: t('modVideo'), 
        disabled: false,
        active: activeModule === 'video',
        action: () => setActiveModule('video'), 
        icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
        badge: 'BETA' 
    },
    { id: 'voice', label: t('modVoice'), disabled: true, icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z' },
    { id: 'edit', label: t('modEdit'), disabled: true, icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4v2m0-6V4' },
  ];

  return {
    lang, setLang,
    aspectRatio, setAspectRatio,
    imageSize, setImageSize,
    style, setStyle,
    isStyleOpen, setIsStyleOpen,
    isSettingsOpen, setIsSettingsOpen,
    isProfileOpen, setIsProfileOpen,
    settingsRef, profileRef,
    isGlobalStyleEnabled, setIsGlobalStyleEnabled,
    globalStyle, setGlobalStyle,
    customStyles, deleteCustomStyle,
    isAddingStyle, setIsAddingStyle,
    newStyleTitle, setNewStyleTitle,
    newStylePrompt, setNewStylePrompt,
    handleAddCustomStyle,
    presets: defaultPresets, 
    modules,
    t
  };
}
