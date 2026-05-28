import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ScriptInspector } from '../ScriptInspector';

vi.mock('../../../../contexts/GlobalContext', () => ({
  useGlobalContext: () => ({ lang: 'en' })
}));

vi.mock('../../../../i18n', () => ({
  useTranslation: () => (key: string) => {
    const labels: Record<string, string> = {
      scriptInspector: 'Script Inspector',
      stats: 'Stats',
      lint: 'Lint',
      aiStandardize: 'AI Standardize',
      aiStandardizeDesc: 'Format the script',
      runFormat: 'Run Format',
      statusThinking: 'Thinking',
      proceedToStoryboarding: 'Proceed to Storyboarding',
      proceedToStoryboardingDesc: 'Generate storyboard cuts from this screenplay',
      scenes: 'Scenes',
      dialogues: 'Dialogues',
      castBreakdown: 'Cast Breakdown',
      noChars: 'No characters',
      lines: 'Lines',
      keyProps: 'Key Props',
      noProps: 'No props',
      structureValid: 'Structure Valid',
      structureValidDesc: 'The structure is valid'
    };
    return labels[key] || key;
  }
}));

describe('ScriptInspector storyboard action', () => {
  it('shows a Proceed to Storyboarding action once L0 data is ready', () => {
    const onProceed = vi.fn();

    render(
      <ScriptInspector
        stats={{ sceneCount: 1, totalDialogues: 0, sortedChars: [], props: [] }}
        inspectorTab="BREAKDOWN"
        setInspectorTab={vi.fn()}
        isProcessing={false}
        scriptHasContent
        handleMagicFormat={vi.fn()}
        canProceedToStoryboard
        handleProceedToStoryboarding={onProceed}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Proceed to Storyboarding/i }));

    expect(onProceed).toHaveBeenCalledOnce();
  });

  it('disables AI actions when the script editor is read-only', () => {
    render(
      <ScriptInspector
        stats={{ sceneCount: 1, totalDialogues: 0, sortedChars: [], props: [] }}
        inspectorTab="BREAKDOWN"
        setInspectorTab={vi.fn()}
        isProcessing={false}
        scriptHasContent
        readOnly
        handleMagicFormat={vi.fn()}
        canProceedToStoryboard
        handleProceedToStoryboarding={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /Run Format/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Proceed to Storyboarding/i })).toBeDisabled();
  });
});
