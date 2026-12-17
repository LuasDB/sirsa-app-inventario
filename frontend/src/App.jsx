import { useState } from 'react';
import RegisterForm from './components/RegisterForm.jsx';
import InventoryList from './components/InventoryList.jsx';
import LoansView from './components/LoansView.jsx';

export default function App() {
  const [tab, setTab] = useState('register');
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Inventario de Almacén</h1>
      </header>

      <nav className="tabs">
        <button className={tab === 'register' ? 'active' : ''} onClick={() => setTab('register')}>
          Registrar
        </button>
        <button className={tab === 'inventory' ? 'active' : ''} onClick={() => setTab('inventory')}>
          Inventario
        </button>
        <button className={tab === 'loans' ? 'active' : ''} onClick={() => setTab('loans')}>
          Préstamos
        </button>
      </nav>

      <main className="content">
        {tab === 'register' && (
          <RegisterForm onRegistered={() => setRefreshKey((k) => k + 1)} />
        )}
        {tab === 'inventory' && <InventoryList refreshKey={refreshKey} />}
        {tab === 'loans' && <LoansView />}
      </main>
    </div>
  );
}
