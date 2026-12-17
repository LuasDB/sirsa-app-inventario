import { useEffect, useState } from 'react';
import { fetchLoans, returnLoan } from '../api.js';

const PAGE_SIZE = 10;

export default function LoanList({ refreshKey }) {
  const [statusFilter, setStatusFilter] = useState('prestado');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [error, setError] = useState('');
  const [returningId, setReturningId] = useState(null);
  const [localRefresh, setLocalRefresh] = useState(0);

  useEffect(() => {
    fetchLoans({ status: statusFilter, page, limit: PAGE_SIZE })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [statusFilter, page, refreshKey, localRefresh]);

  function handleFilterChange(next) {
    setStatusFilter(next);
    setPage(1);
  }

  async function handleReturn(loan) {
    setReturningId(loan._id);
    setError('');
    try {
      await returnLoan(loan._id);
      setLocalRefresh((k) => k + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setReturningId(null);
    }
  }

  return (
    <div className="loans">
      <nav className="subtabs">
        <button
          type="button"
          className={statusFilter === 'prestado' ? 'active' : ''}
          onClick={() => handleFilterChange('prestado')}
        >
          Activos
        </button>
        <button
          type="button"
          className={statusFilter === 'devuelto' ? 'active' : ''}
          onClick={() => handleFilterChange('devuelto')}
        >
          Historial
        </button>
      </nav>

      {error && <p className="message message-error">{error}</p>}

      {data.items.length === 0 ? (
        <p className="hint">
          {statusFilter === 'prestado'
            ? 'No hay préstamos activos.'
            : 'Todavía no hay devoluciones registradas.'}
        </p>
      ) : (
        <ul className="loan-list">
          {data.items.map((loan) => (
            <li key={loan._id} className="loan-item">
              <div>
                <strong>
                  {loan.quantity} × {loan.toolName}
                </strong>
                <span>
                  {loan.requesterName} · {loan.requesterDepartment}
                </span>
                <span>Prestó: {loan.lentBy}</span>
                <span className="loan-date">
                  Salida: {new Date(loan.loanDate).toLocaleDateString()}
                  {loan.returnDate &&
                    ` · Entrada: ${new Date(loan.returnDate).toLocaleDateString()}`}
                </span>
              </div>
              {statusFilter === 'prestado' && (
                <button
                  type="button"
                  className="return-button"
                  onClick={() => handleReturn(loan)}
                  disabled={returningId === loan._id}
                >
                  {returningId === loan._id ? 'Guardando…' : 'Registrar entrada'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {data.totalPages > 1 && (
        <div className="pagination">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            ← Anterior
          </button>
          <span>
            Página {data.page} de {data.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}
