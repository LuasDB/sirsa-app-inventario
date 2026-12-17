import { useState } from 'react';
import ToolAutocomplete from './ToolAutocomplete.jsx';
import EquipmentSpecsFields from './EquipmentSpecsFields.jsx';
import { createEntry } from '../api.js';

const emptyState = {
  name: '',
  quantity: '',
  selectedTool: null,
  imageFile: null,
  imagePreview: null,
  specsApply: false,
  brand: 'N/A',
  model: 'N/A',
  serialNumber: 'N/A',
  notes: '',
};

export default function RegisterForm({ onRegistered }) {
  const [form, setForm] = useState(emptyState);
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm((prev) => ({
      ...prev,
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
    }));
  }

  function handleToggleSpecs(checked) {
    setForm((prev) => ({
      ...prev,
      specsApply: checked,
      brand: checked ? '' : 'N/A',
      model: checked ? '' : 'N/A',
      serialNumber: checked ? '' : 'N/A',
    }));
  }

  function handleSpecFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ loading: true, error: '', success: '' });

    try {
      const result = await createEntry({
        name: form.name,
        quantity: form.quantity,
        toolId: form.selectedTool?._id,
        imageFile: form.imageFile,
        specsApply: form.specsApply,
        brand: form.brand,
        model: form.model,
        serialNumber: form.serialNumber,
        notes: form.notes,
      });

      setStatus({
        loading: false,
        error: '',
        success: result.created
          ? `“${result.tool.name}” se creó con ${result.tool.totalQuantity} piezas.`
          : `Se sumaron piezas a “${result.tool.name}”. Total: ${result.tool.totalQuantity}.`,
      });
      setForm(emptyState);
      onRegistered?.();
    } catch (err) {
      setStatus({ loading: false, error: err.message, success: '' });
    }
  }

  return (
    <form className="register-form" onSubmit={handleSubmit}>
      <label>
        Nombre o identificador de la herramienta
        <ToolAutocomplete
          value={form.name}
          onChange={(name) => setForm((prev) => ({ ...prev, name }))}
          selectedTool={form.selectedTool}
          onSelectTool={(selectedTool) => setForm((prev) => ({ ...prev, selectedTool }))}
        />
      </label>

      <label>
        Piezas a registrar
        <input
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          placeholder="Ej. 5"
          value={form.quantity}
          onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
          required
        />
      </label>

      <label>
        Foto de la herramienta (opcional)
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleImageChange}
        />
      </label>

      {form.imagePreview ? (
        <img className="image-preview" src={form.imagePreview} alt="Vista previa" />
      ) : (
        <p className="hint">Si no adjuntas una foto, se usará una imagen genérica.</p>
      )}

      {!form.selectedTool && (
        <EquipmentSpecsFields
          specsApply={form.specsApply}
          onToggleSpecs={handleToggleSpecs}
          brand={form.brand}
          model={form.model}
          serialNumber={form.serialNumber}
          onFieldChange={handleSpecFieldChange}
          notes={form.notes}
          onNotesChange={(notes) => setForm((prev) => ({ ...prev, notes }))}
        />
      )}

      {status.error && <p className="message message-error">{status.error}</p>}
      {status.success && <p className="message message-success">{status.success}</p>}

      <button type="submit" disabled={status.loading}>
        {status.loading ? 'Guardando…' : 'Registrar'}
      </button>
    </form>
  );
}
