import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { WalletProvider } from '../../wallet/WalletContext';
import { WalletModal } from './WalletModal';

function withProvider(ui: React.ReactElement) {
    return <WalletProvider>{ui}</WalletProvider>;
}

describe('*** WalletModal', () => {
    afterEach(() => {
        (window as any).ethereum = undefined;
        localStorage.clear();
        vi.clearAllMocks();
    });

    it('shows message to install MetaMask if there is no provider', () => {
        render(withProvider(<WalletModal open onClose={() => { }} />));
        expect(screen.getByText(/MetaMask is not installed/i)).toBeInTheDocument();
        const link = screen.getByRole('link', { name: /Install it here!!!/i });
        expect(link).toHaveAttribute('href', 'https://metamask.io/download/');
    });

    it('allows you to connect and displays the account', async () => {
        (window as any).ethereum = {
            isMetaMask: true,
            request: vi.fn()
                .mockResolvedValueOnce(['0xCafeCafe'])
            ,
            on: vi.fn(),
            removeListener: vi.fn(),
        };

        render(withProvider(<WalletModal open onClose={() => { }} />));

        const btn = screen.getByRole('button', { name: /connect/i });
        fireEvent.click(btn);

        await waitFor(() => {
            expect(screen.getByText(/Connected account/i)).toBeInTheDocument();
            expect(screen.getByText(/0xCafe/i)).toBeInTheDocument();
        });
    });
});
