import { useState } from 'react';
import LoanForm from './LoanForm.jsx';
import LoanList from './LoanList.jsx';

export default function LoansView() {
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  function handleRegistered() {
    setShowForm(false);
    setRefreshKey((k) => k + 1);
  }

  return (
    <div className="loans-view">
      <button type="button" className="toggle-form-button" onClick={() => setShowForm((s) => !s)}>
        {showForm ? 'Cancelar' : '+ Nuevo préstamo'}
      </button>

      {showForm && <LoanForm onRegistered={handleRegistered} />}

      <LoanList refreshKey={refreshKey} />
    </div>
  );
}
