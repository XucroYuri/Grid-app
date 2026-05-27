
import { useState } from 'react';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useTranslation } from '../../i18n';
import { useLightbox } from '../../components/Lightbox';
import { AspectRatio, ShotGenerationMeta } from '../../types';
import JSZip from 'jszip';

export function usePreviewInteraction(
  currentStoryboardUrl: string | null,
  savedMeta?: ShotGenerationMeta,
  onDownload?: () => void,
  filename?: string
) {
  const { lang, aspectRatio: globalRatio } = useGlobalContext();
  const t = useTranslation(lang);
  const { openLightbox } = useLightbox();
  const [isExportingSequence, setIsExportingSequence] = useState(false);
  
  const effectiveRatio = (currentStoryboardUrl && savedMeta) ? savedMeta.aspectRatio : globalRatio;

  const getAspectRatioClass = (ratio: AspectRatio) => {
    switch (ratio) {
      case AspectRatio.RATIO_16_9: return 'aspect-video w-full';
      case AspectRatio.RATIO_9_16: return 'aspect-[9/16] h-[50vh] md:h-[65vh] w-auto mx-auto'; 
      case AspectRatio.RATIO_1_1: return 'aspect-square h-[50vh] md:h-[65vh] w-auto mx-auto';
      case AspectRatio.RATIO_4_3: return 'aspect-[4/3] w-full';
      case AspectRatio.RATIO_3_4: return 'aspect-[3/4] h-[50vh] md:h-[65vh] w-auto mx-auto';
      default: return 'aspect-video w-full';
    }
  };

  const handlePreview = () => {
    if (currentStoryboardUrl) {
      openLightbox(currentStoryboardUrl, `grid_storyboard_${Date.now()}.png`);
    }
  };

  const handleExportSequence = async () => {
    if (!currentStoryboardUrl) return;
    
    setIsExportingSequence(true);
    try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = currentStoryboardUrl;
        
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
        });

        const zip = new JSZip();
        const baseName = filename || `shot_${Date.now()}`;

        // 1. Add Original Image
        const originalBlob = await (await fetch(currentStoryboardUrl)).blob();
        zip.file(`${baseName}_storyboard.png`, originalBlob);

        // 2. Add Frames
        const w = img.naturalWidth / 3;
        const h = img.naturalHeight / 3;

        // Slice 3x3
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(img, col * w, row * h, w, h, 0, 0, w, h);
                    const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/png'));
                    if (blob) {
                        const idx = row * 3 + col + 1;
                        zip.file(`${baseName}_panel_${idx}.png`, blob);
                    }
                }
            }
        }

        const content = await zip.generateAsync({ type: "blob" });
        const url = URL.createObjectURL(content);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${baseName}_sequence.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

    } catch (e) {
        console.error("Export sequence failed", e);
        alert("Failed to export sequence.");
    } finally {
        setIsExportingSequence(false);
    }
  };

  return { 
    t, 
    effectiveRatio, 
    globalRatio, 
    getAspectRatioClass, 
    handlePreview,
    handleExportSequence,
    isExportingSequence
  };
}
