import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { APIKeyManager } from '../APIKeyManager';

const mocks = vi.hoisted(() => ({
  setApiConfig: vi.fn(),
  apiConfig: {
    zenmux: '',
    sorahk: '',
    volcengine: '',
    videoProvider: undefined as undefined | 'sora-hk' | 'volcengine-seedance'
  }
}));

vi.mock('../../../contexts/GlobalContext', () => ({
  useGlobalContext: () => ({
    apiConfig: mocks.apiConfig,
    setApiConfig: mocks.setApiConfig,
    lang: 'en'
  })
}));

vi.mock('../../../i18n', () => ({
  useTranslation: () => (key: string) => key
}));

describe('APIKeyManager video provider settings', () => {
  beforeEach(() => {
    mocks.setApiConfig.mockReset();
    mocks.apiConfig = {
      zenmux: '',
      sorahk: '',
      volcengine: '',
      videoProvider: undefined
    };
  });

  it('saves the Volcengine Ark key and Seedance provider selection', () => {
    render(<APIKeyManager onClose={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('ark-...'), {
      target: { value: 'ark-key' }
    });
    fireEvent.click(screen.getByRole('button', { name: /seedance 2.0/i }));
    fireEvent.click(screen.getByRole('button', { name: /save securely/i }));

    expect(mocks.setApiConfig).toHaveBeenCalledWith(expect.objectContaining({
      volcengine: 'ark-key',
      videoProvider: 'volcengine-seedance'
    }));
  });
});
