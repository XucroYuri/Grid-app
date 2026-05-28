import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { UIConfigProvider, useUIConfigContext } from '../UIConfigContext';
import { obfuscate, deobfuscate } from '../../utils/security';

const ConfigProbe = () => {
  const { apiConfig, setApiConfig } = useUIConfigContext();

  return (
    <div>
      <span data-testid="zenmux">{apiConfig.zenmux}</span>
      <span data-testid="sorahk">{apiConfig.sorahk}</span>
      <span data-testid="volcengine">{apiConfig.volcengine}</span>
      <span data-testid="video-provider">{apiConfig.videoProvider || 'auto'}</span>
      <button
        onClick={() => setApiConfig({
          zenmux: 'zen-new',
          sorahk: 'sora-new',
          volcengine: 'ark-new',
          videoProvider: 'volcengine-seedance'
        })}
      >
        Save
      </button>
    </div>
  );
};

describe('UIConfigProvider API config migration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('migrates old stored API config without requiring new video fields', () => {
    localStorage.setItem('gc-api-config', JSON.stringify({
      zenmux: obfuscate('zen-old'),
      sorahk: obfuscate('sora-old')
    }));

    render(
      <UIConfigProvider>
        <ConfigProbe />
      </UIConfigProvider>
    );

    expect(screen.getByTestId('zenmux')).toHaveTextContent('zen-old');
    expect(screen.getByTestId('sorahk')).toHaveTextContent('sora-old');
    expect(screen.getByTestId('volcengine')).toHaveTextContent('');
    expect(screen.getByTestId('video-provider')).toHaveTextContent('auto');
  });

  it('persists Volcengine keys obfuscated and the provider selection plainly', () => {
    render(
      <UIConfigProvider>
        <ConfigProbe />
      </UIConfigProvider>
    );

    screen.getByRole('button', { name: /save/i }).click();

    const saved = JSON.parse(localStorage.getItem('gc-api-config') || '{}');
    expect(deobfuscate(saved.zenmux)).toBe('zen-new');
    expect(deobfuscate(saved.sorahk)).toBe('sora-new');
    expect(deobfuscate(saved.volcengine)).toBe('ark-new');
    expect(saved.videoProvider).toBe('volcengine-seedance');
  });
});
