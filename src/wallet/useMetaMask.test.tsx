import { renderHook, act, waitFor } from '@testing-library/react';
import { useMetaMask } from './useMetaMask';

type MockEth = {
  isMetaMask: boolean;
  request: ReturnType<typeof vi.fn>;
  on: ReturnType<typeof vi.fn>;
  removeListener: ReturnType<typeof vi.fn>;
};

function createMockEthereum(): { mockEth: MockEth; listeners: Record<string, Function[]> } {
  const listeners: Record<string, Function[]> = { accountsChanged: [], chainChanged: [] };
  const mockEth: MockEth = {
    isMetaMask: true,
    request: vi.fn(),
    on: vi.fn((event: string, cb: Function) => {
      (listeners[event] ||= []).push(cb);
    }),
    removeListener: vi.fn((event: string, cb: Function) => {
      listeners[event] = (listeners[event] || []).filter(f => f !== cb);
    }),
  };
  (window as any).ethereum = mockEth;
  return { mockEth, listeners };
}

describe('*** useMetaMask', () => {
  afterEach(() => {
    (window as any).ethereum = undefined;
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('detects provider not available', () => {
    const { result } = renderHook(() => useMetaMask());
    expect(result.current.isAvailable).toBe(false);
    expect(result.current.isConnected).toBe(false);
  });

  it('connect and save account', async () => {
    const { mockEth } = createMockEthereum();
    mockEth.request.mockResolvedValueOnce(['0xAbc123']);

    const { result } = renderHook(() => useMetaMask());

    await act(async () => {
      await result.current.connect();
    });

    expect(result.current.isConnected).toBe(true);
    expect(result.current.address).toBe('0xAbc123');
    expect(localStorage.getItem('propchain:lastAccount')).toBe('0xAbc123');
  });

  it('displays error if user rejects (code 4001)', async () => {
    const { mockEth } = createMockEthereum();
    const err = Object.assign(new Error('User rejected'), { code: 4001 });
    mockEth.request.mockRejectedValueOnce(err);

    const { result } = renderHook(() => useMetaMask());

    await act(async () => {
      await result.current.connect();
    });

    expect(result.current.error).toMatch(/rechazada|rejected/i);
    expect(result.current.isConnected).toBe(false);
  });

  it('responds to accountsChanged by clearing session', async () => {
    const { mockEth, listeners } = createMockEthereum();
    mockEth.request.mockResolvedValueOnce(['0xAbc123']);

    const { result } = renderHook(() => useMetaMask());
    await act(async () => { await result.current.connect(); });

    // emulamos desconexión desde MetaMask
    await act(async () => {
      listeners['accountsChanged'][0]([]);
    });

    expect(result.current.isConnected).toBe(false);
    expect(result.current.address).toBeNull();
    expect(localStorage.getItem('propchain:lastAccount')).toBeNull();
  });

  it('rehydrate if there was already a session', async () => {
    const { mockEth } = createMockEthereum();
    localStorage.setItem('propchain:lastAccount', '0xPersisted');
    mockEth.request.mockResolvedValueOnce(['0xPersisted']); // para eth_accounts

    const { result } = renderHook(() => useMetaMask());

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true);
      expect(result.current.address).toBe('0xPersisted');
    });
  });

  it('recharge before chainChanged', async () => {
    const { listeners } = createMockEthereum();
    const reloadSpy = vi.spyOn(window.location, 'reload');

    renderHook(() => useMetaMask());

    await act(async () => {
      listeners['chainChanged'][0]('0x1');
    });

    expect(reloadSpy).toHaveBeenCalled();
  });
});
