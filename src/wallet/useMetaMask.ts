import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type WalletState = {
    address: string | null;
    isConnected: boolean;
    isAvailable: boolean;
    isConnecting: boolean;
    error: string | null;
};

const STORAGE_KEY = 'propchain:lastAccount';

export function useMetaMask() {
    const [state, setState] = useState<WalletState>({
        address: null,
        isConnected: false,
        isAvailable: typeof window !== 'undefined' && !!window.ethereum?.isMetaMask,
        isConnecting: false,
        error: null,
    });

    const handlersRef = useRef({
        onAccountsChanged: (accounts: string[]) => {
            if (!accounts || accounts.length === 0) {
                setState(s => ({ ...s, address: null, isConnected: false }));
                localStorage.removeItem(STORAGE_KEY);
            } else {
                const addr = accounts[0];
                setState(s => ({ ...s, address: addr, isConnected: true, error: null }));
                localStorage.setItem(STORAGE_KEY, addr);
            }
        },
        onChainChanged: (_chainId: string) => {
            window.location.reload();
        },
    });

    const connect = useCallback(async () => {
        if (!window.ethereum?.isMetaMask) {
            setState(s => ({
                ...s,
                error: 'MetaMask is not installed. Install it to continue.',
            }));
            return;
        }

        try {
            setState(s => ({ ...s, isConnecting: true, error: null }));
            const accounts: string[] = await window.ethereum.request({
                method: 'eth_requestAccounts',
            });
            if (accounts && accounts.length > 0) {
                const addr = accounts[0];
                setState(s => ({
                    ...s,
                    address: addr,
                    isConnected: true,
                    isConnecting: false,
                    error: null,
                }));
                localStorage.setItem(STORAGE_KEY, addr);
            } else {
                setState(s => ({
                    ...s,
                    isConnecting: false,
                    error: 'Cant get account',
                }));
            }
        } catch (err: any) {
            const isEs =
                typeof navigator !== 'undefined' &&
                navigator.language?.toLowerCase().startsWith('es');

            const message =
                err?.code === 4001
                    ? (isEs ? 'Conexión rechazada por el usuario.' : 'Connection rejected by user.')
                    : err?.message || (isEs ? 'Error al conectar la wallet.' : 'Failed to connect wallet.');

            setState(s => ({ ...s, isConnecting: false, error: message }));
        }
    }, []);

    const disconnect = useCallback(() => {
        setState(s => ({ ...s, isConnected: false, address: null, error: null }));
        localStorage.removeItem(STORAGE_KEY);
    }, []);


    useEffect(() => {
        const last = localStorage.getItem(STORAGE_KEY);
        if (window.ethereum?.isMetaMask && last) {
            window.ethereum
                .request({ method: 'eth_accounts' })
                .then((accs: string[]) => {
                    if (accs && accs.length > 0) {
                        setState(s => ({ ...s, isConnected: true, address: accs[0] }));
                    } else {
                        localStorage.removeItem(STORAGE_KEY);
                    }
                })
                .catch(() => { });
        }
    }, []);

    useEffect(() => {
        if (!window.ethereum?.isMetaMask) return;
        const eth = window.ethereum;
        const { onAccountsChanged, onChainChanged } = handlersRef.current;

        eth.on('accountsChanged', onAccountsChanged);
        eth.on('chainChanged', onChainChanged);

        return () => {
            eth.removeListener('accountsChanged', onAccountsChanged);
            eth.removeListener('chainChanged', onChainChanged);
        };
    }, []);

    return useMemo(
        () => ({
            ...state,
            connect,
            disconnect,
        }),
        [state, connect, disconnect]
    );
}
