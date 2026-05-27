
import { useState } from 'react';
import { useTranslation } from '../../i18n';
import { Language } from '../../types';

export function useAnalysisTreeInteraction(lang: Language) {
  const t = useTranslation(lang);
  const [expandedChars, setExpandedChars] = useState<Set<number>>(new Set());

  const toggleChar = (idx: number) => {
      setExpandedChars(prev => {
          const next = new Set(prev);
          if (next.has(idx)) next.delete(idx);
          else next.add(idx);
          return next;
      });
  };

  return { t, expandedChars, toggleChar };
}
