export interface PhysicalSliceResult {
  slice: string;
  matched: boolean;
  reason?: 'ANCHOR_NOT_FOUND';
}

export const extractPhysicalSlice = (
  fullText: string,
  startText: string,
  endText: string
): PhysicalSliceResult => {
  const start = startText || '';
  const end = endText || '';
  const fallback = `${start}\n...\n${end}`;

  if (!fullText || !start || !end) {
    return { slice: fallback, matched: false, reason: 'ANCHOR_NOT_FOUND' };
  }

  const startIndex = fullText.indexOf(start);
  if (startIndex === -1) {
    return { slice: fallback, matched: false, reason: 'ANCHOR_NOT_FOUND' };
  }

  const endSearchStart = start === end ? startIndex : startIndex + start.length;
  const endIndex = fullText.indexOf(end, endSearchStart);
  if (endIndex === -1) {
    return { slice: fallback, matched: false, reason: 'ANCHOR_NOT_FOUND' };
  }

  return {
    slice: fullText.substring(startIndex, endIndex + end.length),
    matched: true
  };
};
