import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Layout/Navbar';
import { HomePage } from './pages/HomePage';
import { ListingsPage } from './pages/ListingsPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { DashboardPage } from './pages/DashboardPage';
import { WalletProvider, useWallet } from './wallet/WalletContext';
import { WalletModal } from './components/Wallet/WalletModal';

const AppContent: React.FC = () => {
  const [favorites, setFavorites] = useState(['1', '4']);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const navigate = useNavigate();

  const { address } = useWallet();

  const handleToggleFavorite = (propertyId: string) => {
    setFavorites(prev =>
      prev.includes(propertyId) ? prev.filter(id => id !== propertyId) : [...prev, propertyId]
    );
  };

  const handlePropertyClick = (propertyId: string) => {
    navigate(`/property/${propertyId}`);
  };

  return (
    <>
      <Navbar onOpenWalletModal={() => setWalletModalOpen(true)} address={address} />

      <Routes>
        <Route
          path="/"
          element={<HomePage onToggleFavorite={handleToggleFavorite} onPropertyClick={handlePropertyClick} />}
        />
        <Route
          path="/listings"
          element={<ListingsPage onToggleFavorite={handleToggleFavorite} onPropertyClick={handlePropertyClick} />}
        />
        <Route path="/property/:id" element={<PropertyDetailPage onToggleFavorite={handleToggleFavorite} />} />
        <Route
          path="/favorites"
          element={
            <FavoritesPage
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onPropertyClick={handlePropertyClick}
            />
          }
        />
        <Route
          path="/dashboard"
          element={
            // Puedes consumir el estado con useWallet() dentro de DashboardPage también
            <DashboardPage walletConnected={!!address} onConnectWallet={() => setWalletModalOpen(true)} />
          }
        />
      </Routes>

      <WalletModal open={walletModalOpen} onClose={() => setWalletModalOpen(false)} />
    </>
  );
};

function App() {
  return (
    <Router>
      <WalletProvider>
        <AppContent />
      </WalletProvider>
    </Router>
  );
}

export default App;
