# PropChain – Wallet Connect Challenge


# JOSE FERNANDO BERNA MOLANO - josefbernam@gmail.com

A lightweight, production‑minded implementation of **MetaMask wallet connect** for a React + TypeScript + Vite app. The goal is to turn a mock “Connect Wallet” button into a real, robust UX with solid state management, clean code, and good DX.

---

## 1) Challenge Requirements (Given)

- Add real functionality to the **“Connect Wallet”** button.
- On click, open a **modal** with available wallets (MetaMask for this test).
- On selecting MetaMask:
  - Request connection via `window.ethereum`.
  - If successful, display the **connected address** (`0xabc…123`) in the modal.
  - If MetaMask is not installed, show a helpful message with a link to install.
- Store the connected account in app state (context or local state).
- When connected, the navbar button should show the short address instead of “Connect Wallet”.

**Evaluation points**: clean and readable TS/React, async/await with error handling, UX details (loading, rejection, errors), and modular/reusable logic.

---

## 2) Result 

A minimal, extensible wallet layer with:
- A typed **MetaMask hook** (`useMetaMask`) handling connection, errors, re‑hydration, and provider events.
- A **Context** (`WalletProvider`) exposing the wallet state across the app without prop‑drilling.
- A **Modal** component (`WalletModal`) that lists available wallets (MetaMask) and shows the current account, loading, and errors.
- **Navbar integration** that swaps “Connect Wallet” with a short address when connected.
- **Type definitions** for `window.ethereum` to keep TypeScript strict and DX pleasant.
- **Persistence** via `localStorage` and re‑hydration on load.
- **Event handling** for `accountsChanged` and `chainChanged`.

This is intentionally small and dependency‑free (no ethers/web3) to focus on fundamentals. It’s easy to swap the transport for ethers later.

---

## 3) Tech Stack

- **React 18 + TypeScript** (Vite)
- **TailwindCSS** for styles already present in the base project
- **No web3 libraries**; only `window.ethereum` provider API
- **LocalStorage** for account persistence
- **Strict typing** with a small `ethereum.d.ts`

---

## 4) Quick Start

Prereqs:
- Node.js **>= 18**
- A browser with **MetaMask** (or install from https://metamask.io/download/)

Run locally:
```bash
npm install
npm run dev
# open the printed localhost URL
```

Flow:
1. Click **Connect Wallet** in the navbar.
2. The modal opens. Choose **MetaMask**.
3. Approve connection in MetaMask.
4. The navbar shows your short address; the modal displays the full connected account.
5. Refreshing the page keeps the session (re‑hydration from `localStorage`).

---

## 5) Project Structure (new/edited files)

```
src/
  components/
    Layout/
      Navbar.tsx            # updated to open modal & show short address
    Wallet/
      WalletModal.tsx       # wallet selection + connection status UI
  types/
    ethereum.d.ts           # minimal types for window.ethereum
  utils/
    format.ts               # shortAddress(addr) helper
  wallet/
    WalletContext.tsx       # context that exposes wallet state/actions
    useMetaMask.ts          # hook with all MetaMask logic
App.tsx                     # wraps routes with <WalletProvider> and mounts <WalletModal>
```

---

## 6) How It Works

### a) `useMetaMask` (core logic)
- Detects provider (`window.ethereum?.isMetaMask`).
- Connects via `eth_requestAccounts` with `async/await`.
- Persists the selected account to `localStorage` and **re‑hydrates** on page load using `eth_accounts`.
- Subscribes to provider events:
  - `accountsChanged` → updates state or clears session if empty.
  - `chainChanged` → simple strategy: **reload** to keep app state consistent (swapping networks can change assumptions).
- Handles user rejection (`error.code === 4001`) and other errors with friendly messages.

### b) `WalletContext`
- Wraps the hook and exposes `{ address, isConnected, isConnecting, error, connect, disconnect }`.
- Used anywhere via `useWallet()` without prop drilling.

### c) `WalletModal`
- Minimal wallet list (MetaMask for this test).
- Shows “Connecting…”, errors, and the **connected account**.
- If MetaMask is not present, shows a guided message with an **install link**.
- Includes a `Disconnect` action that clears local state (MetaMask itself does not provide a programmatic disconnect).

### d) `Navbar` integration
- Clicking the button opens the modal (no direct connection logic in UI).
- When connected, the button shows the short address: `0x1234…ABCD`.

---

## 7) Key Code Snippets

**Short address helper**
```ts
// utils/format.ts
export const shortAddress = (addr?: string, left = 6, right = 4) =>
  addr ? `${addr.slice(0, left)}...${addr.slice(-right)}` : '';
```

**Type safety for the provider**
```ts
// types/ethereum.d.ts
interface EthereumProvider {
  isMetaMask?: boolean;
  request: (args: { method: string; params?: any[] | object }) => Promise<any>;
  on: (event: string, handler: (...args: any[]) => void) => void;
  removeListener: (event: string, handler: (...args: any[]) => void) => void;
}

interface Window {
  ethereum?: EthereumProvider;
}
declare const window: Window;
```

**Event handling strategy**
```ts
// wallet/useMetaMask.ts (excerpt)
useEffect(() => {
  if (!window.ethereum?.isMetaMask) return;
  const eth = window.ethereum;
  const onAccountsChanged = (accounts: string[]) => {
    // update or clear local session
  };
  const onChainChanged = (_chainId: string) => {
    window.location.reload();
  };
  eth.on('accountsChanged', onAccountsChanged);
  eth.on('chainChanged', onChainChanged);
  return () => {
    eth.removeListener('accountsChanged', onAccountsChanged);
    eth.removeListener('chainChanged', onChainChanged);
  };
}, []);
```


## 8) Automated Tests (Vitest + Testing Library)

**Goal: keep the wallet logic tight and regression-proof without overengineering.**

### Test stack

- Vite-st (runner, assertions, coverage)
- @testing-library/react + user-event (DOM interactions)
- jsdom environment
- Minimal provider mock for window.ethereum

### What’s covered

## 1) useMetaMask (unit)
    - Provider detection (isAvailable).
    - Happy path connect (eth_requestAccounts) + persist to localStorage.
    - User rejection (error.code === 4001) → friendly error message (ES/EN).
    - accountsChanged → updates or clears session when empty.
    - Re-hydration on load via eth_accounts.
    - chainChanged → triggers location.reload().

## 2) WalletModal (component)
    - No provider → shows guidance + install link + disabled connect button.
    - Connect button flow → shows “Connected account” and rendered address.

## 3) Navbar (component)
    - Without address → shows “Connect Wallet”.
    - With address → renders shortAddress(addr).
    - Button triggers modal open callback.

---

## 9) UX Details

- **Modal** is keyboard‑dismissible via the ✕ button and outside click.
- **Disabled** state while connecting to prevent double requests.
- **Helpful copy** when MetaMask is missing, with a direct install link.
- **Consistent feedback** for user rejection or provider errors.

---

## 10) Error Handling & Edge Cases

- User rejects connection → clear loading, show “Connection rejected by user.”
- No accounts returned → show “No account was returned.”
- Provider missing → show install prompt; button disabled.
- Accounts changed to empty → treat as logout (clear state + storage).
- Network changed → page reload to keep assumptions consistent.

---

## 11) Persistence Model

- Store the last account in `localStorage` (`propchain:lastAccount`).
- On load, check `eth_accounts`; if non‑empty, keep session; otherwise, clear storage.
- This keeps the UX snappy without needing background polling.

---

## 12) Security Notes 

- Never store **private keys** or sensitive secrets in the frontend.
- Treat the connected address as **public identifier** only.
- If you sign messages/txs later, always show clear intent to the user.
- Consider **chain allow‑lists** and explicit `wallet_switchEthereumChain` prompts for your target networks.
- Implement **CSRF** / **replay** protections server‑side if you later add login flows based on signed messages (e.g., EIP‑4361 “Sign‑In with Ethereum”).

---

## 13) Testing 

1. With MetaMask installed, open the app and click **Connect Wallet**.
2. Approve connection in MetaMask → check that:
   - Navbar shows a short address.
   - Modal shows full account.
3. Switch accounts in MetaMask → the app updates immediately.
4. Disconnect account from MetaMask (or lock it) → the app clears session.
5. Change network in MetaMask → app reloads.
6. Open in a browser **without** MetaMask → modal shows install guidance.

---

## 14) Trade‑offs & Extensibility

- **No ethers/web3** now: the provider API is enough for this challenge and keeps the footprint tiny. Swapping to **ethers v6** later is straightforward.
- **Reload on chain change** is simple and safe for small apps. Larger apps can hot‑swap providers/signers without reload.
- Modal lists a single wallet (**MetaMask**) to match the requirements. Adding WalletConnect/Coinbase is a UI extension + a new hook.
- State is client‑side. If you need auth, plan a backend with nonce‑based challenge and signed proofs.

---

## 15) Troubleshooting

- **“MetaMask not installed”**: Install it, refresh the page.
- **Button stuck on “Connecting…”**: Ensure the MetaMask popup is not blocked or hidden behind windows.
- **Account not persisted**: Ensure `localStorage` is available; check devtools → Application → Local Storage.
- **Type errors in editor**: Verify `src/types/ethereum.d.ts` is included and TypeScript server has reloaded.

---

## 16) Scripts

- `npm run dev` – start Vite dev server
- `npm run build` – production build
- `npm run preview` – preview built app
- `npm run test` – run vitest in CI mode
- `npm run test:ui` – interactive watch mode
- `npm run test:coverage` – coverage report

---

## 16) Future Work Ideas

- Show **chain name / chainId** and allow switching to a required network.
- Add **ENS** reverse resolution for a friendlier display when available.
- Add **ethers** and a read‑only provider for on‑chain reads (balances, NFTs).
- Unit tests for `useMetaMask` using React Testing Library + provider mocks.
- Multi‑wallet support with a thin connector interface.

---

### Author’s Note

The implementation favors **clarity, strict typing, and small, composable units**. The hook is framework‑agnostic enough to be moved to other projects; the context and modal are thin wrappers around that logic. This keeps the surface area small while hitting the requirements cleanly.
