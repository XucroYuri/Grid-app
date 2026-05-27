// Added: React import for MouseEvent type
import React from 'react';
import { useTranslation } from '../../i18n';
import { useGlobalContext } from '../../contexts/GlobalContext';
import { useLightbox } from '../../components/Lightbox';
import { HistoryItem } from '../../types';

export function useHistoryListInteraction() {
  const { lang } = useGlobalContext();
  const t = useTranslation(lang);
  const { openLightbox } = useLightbox();

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleThumbnailClick = (e: React.MouseEvent, item: HistoryItem) => {
    e.stopPropagation();
    if (item.thumbnailUrl) {
        openLightbox(item.thumbnailUrl, `thumb_${item.id}.png`);
    }
  };

  return { t, lang, formatDate, handleThumbnailClick };
}