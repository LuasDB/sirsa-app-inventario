import { useEffect, useState } from 'react';
import { fetchTools } from '../api.js';
import EditToolForm from './EditToolForm.jsx';

const PAGE_SIZE = 10;

export default function InventoryList({ refreshKey }) {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [localRefresh, setLocalRefresh] = useState(0);

  // Debounce: espera a que el usuario deje de escribir antes de buscar.
  useEffect(() => {
    const handle = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(handle);
  }, [searchInput]);

  useEffect(() => {
    fetchTools({ search, page, limit: PAGE_SIZE })
      .then(setData)
      .catch((err) => setError(err.message));
  }, [search, page, refreshKey, localRefresh]);

  function handleSaved() {
    setEditingId(null);
    setLocalRefresh((k) => k + 1);
  }

  if (error) return <p className="message message-error">{error}</p>;

  return (
    <div className="inventory">
      <input
        type="search"
        className="inventory-search"
        placeholder="Buscar herramienta o equipo…"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
      />

      {data.items.length === 0 ? (
        <p className="hint">
          {search
            ? `No se encontraron herramientas que coincidan con "${search}".`
            : 'Todavía no hay herramientas registradas.'}
        </p>
      ) : (
        <ul className="inventory-list">
          {data.items.map((tool) =>
            editingId === tool._id ? (
              <li key={tool._id} className="inventory-item inventory-item-editing">
                <EditToolForm tool={tool} onCancel={() => setEditingId(null)} onSaved={handleSaved} />
              </li>
            ) : (
              <li key={tool._id} className="inventory-item">
                <button
                  type="button"
                  className="edit-icon-button"
                  aria-label={`Editar ${tool.name}`}
                  onClick={() => setEditingId(tool._id)}
                >
                  ✏️
                </button>
                <img src={tool.imagePath} alt={tool.name} />
                <div>
                  <strong>{tool.name}</strong>
                  <span>{tool.totalQuantity} en existencia</span>
                  {tool.specsApply && (
                    <span className="specs-line">
                      {tool.brand} · {tool.model} · {tool.serialNumber}
                    </span>
                  )}
                  {tool.notes && <span className="notes-line">{tool.notes}</span>}
                </div>
              </li>
            )
          )}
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
