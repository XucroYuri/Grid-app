import { describe, expect, it } from 'vitest';
import { extractPhysicalSlice } from '../scriptSlicing';

describe('extractPhysicalSlice', () => {
  it('starts the end anchor search after the matched start anchor', () => {
    const source = [
      'START alpha',
      'shared END',
      'middle',
      'START beta',
      'shared END'
    ].join('\n');

    expect(extractPhysicalSlice(source, 'START beta', 'shared END')).toEqual({
      slice: ['START beta', 'shared END'].join('\n'),
      matched: true
    });
  });

  it('returns a deterministic fallback when anchors are missing', () => {
    expect(extractPhysicalSlice('only source text', 'missing start', 'missing end')).toEqual({
      slice: 'missing start\n...\nmissing end',
      matched: false,
      reason: 'ANCHOR_NOT_FOUND'
    });
  });

  it('preserves exact Chinese punctuation in matched slices', () => {
    const source = '第1场\n她停下脚步……\n他说：“走吧！！！”\n第2场';

    expect(extractPhysicalSlice(source, '她停下脚步……', '他说：“走吧！！！”')).toEqual({
      slice: '她停下脚步……\n他说：“走吧！！！”',
      matched: true
    });
  });
});
