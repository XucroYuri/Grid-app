
import { useState, useMemo } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';

export function useShotToolbarInteraction() {
  const { 
    lang, aspectRatio, setAspectRatio, 
    imageSize, setImageSize, 
    style, setStyle,
    customStyles, addCustomStyle, deleteCustomStyle
  } = useGlobalContext();
  const t = useTranslation(lang);
  
  const [isStyleOpen, setIsStyleOpen] = useState(false);
  const [isAddingStyle, setIsAddingStyle] = useState(false);
  const [newStyleTitle, setNewStyleTitle] = useState('');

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

  const handleSaveCurrentAsCustom = () => {
    if (!newStyleTitle.trim() || !style.trim()) return;
    addCustomStyle(newStyleTitle.trim(), style.trim());
    setNewStyleTitle('');
    setIsAddingStyle(false);
  };

  return {
    lang, aspectRatio, setAspectRatio,
    imageSize, setImageSize,
    style, setStyle,
    isStyleOpen, setIsStyleOpen,
    isAddingStyle, setIsAddingStyle,
    newStyleTitle, setNewStyleTitle,
    handleSaveCurrentAsCustom,
    deleteCustomStyle,
    presets: defaultPresets,
    customStyles,
    t
  };
}
