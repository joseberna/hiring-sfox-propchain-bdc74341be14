import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from './Navbar';
import { shortAddress } from '../../utils/format';

const renderNav = (props: { address: string|null; onOpenWalletModal: () => void }) =>
  render(
    <MemoryRouter>
      <Navbar {...props} />
    </MemoryRouter>
  );

describe('Navbar', () => {
  it('shows "Connect Wallet" when there is no address', () => {
    renderNav({ address: null, onOpenWalletModal: () => {} });
    expect(screen.getByText(/Connect Wallet/i)).toBeInTheDocument();
  });

  it('displays short address when connected', () => {
    const addr = '0x1234567890abcdef1234567890abcdef12345678';
    renderNav({ address: addr, onOpenWalletModal: () => {} });
    const expected = shortAddress(addr, 6, 4);
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it('triggers the opening of the modal on click', () => {
    const onOpen = vi.fn();
    renderNav({ address: null, onOpenWalletModal: onOpen });
    fireEvent.click(screen.getByRole('button', { name: /Connect Wallet/i }));
    expect(onOpen).toHaveBeenCalled();
  });
});
