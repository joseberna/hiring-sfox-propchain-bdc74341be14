
import React from 'react';
import { useWallet } from '../../wallet/WalletContext';
import { shortAddress } from '../../utils/format';
import metamask from '../../assets/MetaMask.png'; 


type WalletModalProps = {
  open: boolean;
  onClose: () => void;
};

export const WalletModal: React.FC<WalletModalProps> = ({ open, onClose }) => {
  const { isAvailable, isConnected, address, isConnecting, error, connect, disconnect } = useWallet();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[95%] max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Connect Wallet</h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        
        <div className="space-y-4">
          <button
            className="w-full border rounded-xl px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition disabled:opacity-60"
            onClick={connect}
            disabled={isConnecting || !isAvailable}
          >
            <div className="flex items-center gap-3">
              <img
                src={metamask}
                alt="MetaMask"
                className="w-6 h-6"
              />
              <span className="font-medium">MetaMask</span>
            </div>
            <span className="text-sm text-gray-500">
              {isConnecting ? 'Connecting...' : isAvailable ? 'Connect' : 'Not installed'}
            </span>
          </button>

          {!isAvailable && (
            <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
              MetaMask is not installed.{' '}
              <a
                href="https://metamask.io/download/"
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline"
              >
                Install it here!!!
              </a>
              .
            </div>
          )}

          {error && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>}

          {isConnected && address && (
            <div className="rounded-xl border p-3 flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-500">Connected account</div>
                <div className="font-mono">{shortAddress(address, 8, 6)}</div>
              </div>
              <button
                onClick={disconnect}
                className="px-3 py-1.5 text-sm rounded-lg border hover:bg-gray-50"
              >
                Disconnect
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
