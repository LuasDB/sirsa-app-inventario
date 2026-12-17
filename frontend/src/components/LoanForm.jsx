import { useState } from 'react';
import ToolAutocomplete from './ToolAutocomplete.jsx';
import { createLoan } from '../api.js';

const emptyState = {
  name: '',
  selectedTool: null,
  quantity: '',
  requesterName: '',
  requesterDepartment: '',
  lentBy: '',
};

export default function LoanForm({ onRegistered }) {
  const [form, setForm] = useState(emptyState);
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ loading: true, error: '', success: '' });

    if (!form.selectedTool) {
      setStatus({ loading: false, error: 'Selecciona una herramienta existente de la lista.', success: '' });
      return;
    }

    try {
      const result = await createLoan({
        toolId: form.selectedTool._id,
        quantity: form.quantity,
        requesterName: form.requesterName,
        requesterDepartment: form.requesterDepartment,
        lentBy: form.lentBy,
      });

      setStatus({
        loading: false,
        error: '',
        success: `Salida registrada: ${result.loan.quantity} × "${result.loan.toolName}" para ${result.loan.requesterName}.`,
      });
      setForm(emptyState);
      onRegistered?.();
    } catch (err) {
      setStatus({ loading: false, error: err.message, success: '' });
    }
  }

  const availableQty = form.selectedTool?.totalQuantity ?? null;

  return (
    <form className="loan-form" onSubmit={handleSubmit}>
      <label>
        Herramienta o equipo
        <ToolAutocomplete
          value={form.name}
          onChange={(name) => setForm((prev) => ({ ...prev, name }))}
          selectedTool={form.selectedTool}
          onSelectTool={(selectedTool) => setForm((prev) => ({ ...prev, selectedTool }))}
          requireExisting
        />
      </label>

      <label>
        Cantidad a prestar
        <input
          type="number"
          min="1"
          max={availableQty ?? undefined}
          step="1"
          inputMode="numeric"
          value={form.quantity}
          onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
          disabled={!form.selectedTool || availableQty === 0}
          required
        />
      </label>

      <label>
        Nombre del solicitante
        <input
          type="text"
          value={form.requesterName}
          onChange={(e) => setForm((prev) => ({ ...prev, requesterName: e.target.value }))}
          required
        />
      </label>

      <label>
        Área o departamento
        <input
          type="text"
          value={form.requesterDepartment}
          onChange={(e) => setForm((prev) => ({ ...prev, requesterDepartment: e.target.value }))}
          required
        />
      </label>

      <label>
        Nombre de quien presta
        <input
          type="text"
          value={form.lentBy}
          onChange={(e) => setForm((prev) => ({ ...prev, lentBy: e.target.value }))}
          required
        />
      </label>

      {status.error && <p className="message message-error">{status.error}</p>}
      {status.success && <p className="message message-success">{status.success}</p>}

      <button type="submit" disabled={status.loading}>
        {status.loading ? 'Guardando…' : 'Registrar salida'}
      </button>
    </form>
  );
}
