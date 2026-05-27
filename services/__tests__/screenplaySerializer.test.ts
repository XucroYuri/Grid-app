import { describe, expect, it } from 'vitest';
import { serializeProductionScriptForStoryboard } from '../screenplaySerializer';
import { ProductionScript } from '../../types';

describe('serializeProductionScriptForStoryboard', () => {
  it('turns L0 scene, action, dialogue, and transition blocks into stable screenplay text', () => {
    const l0: ProductionScript = {
      Screenplay: {
        Metadata: { Title: 'Engine Run' },
        ScriptSequence: [
          {
            Scene: {
              SceneHeading: { Location: 'INT. ENGINE ROOM', Time: 'NIGHT' },
              SceneContent: [
                { Action: { Text: 'The panels spark with blue light.', Props: ['panel'] } },
                {
                  Dialogue: {
                    Character: 'HERO',
                    Parenthetical: 'urgent',
                    Speech: 'We must go, the engines are failing!'
                  }
                }
              ]
            }
          },
          { Transition: 'CUT TO:' },
          {
            Scene: {
              SceneHeading: { Location: 'EXT. DOCK', Time: 'DAWN' },
              SceneContent: [{ Action: 'Waves slap the steel pylons.' }]
            }
          }
        ]
      }
    };

    expect(serializeProductionScriptForStoryboard(l0)).toBe([
      'TITLE: Engine Run',
      '',
      'INT. ENGINE ROOM - NIGHT',
      'The panels spark with blue light.',
      '[Props: panel]',
      '',
      'HERO',
      '(urgent)',
      'We must go, the engines are failing!',
      '',
      'CUT TO:',
      '',
      'EXT. DOCK - DAWN',
      'Waves slap the steel pylons.'
    ].join('\n'));
  });

  it('keeps action, sound, and visual metadata available for storyboard analysis', () => {
    const l0: ProductionScript = {
      Screenplay: {
        Metadata: { Title: 'Signal Bloom' },
        ScriptSequence: [
          {
            Scene: {
              SceneHeading: { Location: 'INT. OBSERVATORY', Time: 'MIDNIGHT' },
              SceneContent: [
                {
                  Action: {
                    Text: 'The glass dome opens above the console.',
                    Props: ['brass astrolabe', 'signal key'],
                    VFX: 'starlight threads descend through the room',
                    Camera: 'slow crane up from the console'
                  }
                },
                {
                  SoundEffect: {
                    Description: 'A low harmonic pulse rolls across the chamber.',
                    Source: 'the brass astrolabe'
                  }
                },
                {
                  VisualEffect: {
                    Description: 'A blue aperture blooms in the air.',
                    TechSpec: 'volumetric particles with soft bloom'
                  }
                }
              ]
            }
          }
        ]
      }
    };

    const text = serializeProductionScriptForStoryboard(l0);

    expect(text).toContain('The glass dome opens above the console.');
    expect(text).toContain('[Props: brass astrolabe, signal key]');
    expect(text).toContain('[VFX: starlight threads descend through the room]');
    expect(text).toContain('[Camera: slow crane up from the console]');
    expect(text).toContain('SFX: A low harmonic pulse rolls across the chamber.');
    expect(text).toContain('[Source: the brass astrolabe]');
    expect(text).toContain('VFX: A blue aperture blooms in the air.');
    expect(text).toContain('[TechSpec: volumetric particles with soft bloom]');
  });
});
