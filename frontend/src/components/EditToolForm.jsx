import { useState } from 'react';
import { updateTool } from '../api.js';
import { NO_IMAGE_PATH } from '../constants.js';
import EquipmentSpecsFields from './EquipmentSpecsFields.jsx';

export default function EditToolForm({ tool, onCancel, onSaved }) {
  const [name, setName] = useState(tool.name);
  const [quantity, setQuantity] = useState(String(tool.totalQuantity));
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(tool.imagePath);
  const [removeImage, setRemoveImage] = useState(false);
  const [specsApply, setSpecsApply] = useState(Boolean(tool.specsApply));
  const [brand, setBrand] = useState(tool.brand || 'N/A');
  const [model, setModel] = useState(tool.model || 'N/A');
  const [serialNumber, setSerialNumber] = useState(tool.serialNumber || 'N/A');
  const [notes, setNotes] = useState(tool.notes || '');
  const [status, setStatus] = useState({ loading: false, error: '' });

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setRemoveImage(false);
    setImagePreview(URL.createObjectURL(file));
  }

  function handleRemoveImage() {
    setImageFile(null);
    setRemoveImage(true);
    setImagePreview(NO_IMAGE_PATH);
  }

  function handleToggleSpecs(checked) {
    setSpecsApply(checked);
    if (checked) {
      setBrand((prev) => (prev === 'N/A' ? '' : prev));
      setModel((prev) => (prev === 'N/A' ? '' : prev));
      setSerialNumber((prev) => (prev === 'N/A' ? '' : prev));
    } else {
      setBrand('N/A');
      setModel('N/A');
      setSerialNumber('N/A');
    }
  }

  function handleSpecFieldChange(field, value) {
    if (field === 'brand') setBrand(value);
    if (field === 'model') setModel(value);
    if (field === 'serialNumber') setSerialNumber(value);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ loading: true, error: '' });

    try {
      const result = await updateTool({
        id: tool._id,
        name,
        quantity,
        imageFile,
        removeImage,
        specsApply,
        brand,
        model,
        serialNumber,
        notes,
      });
      onSaved(result.tool);
    } catch (err) {
      setStatus({ loading: false, error: err.message });
    }
  }

  const hasImage = imagePreview !== NO_IMAGE_PATH;

  return (
    <form className="edit-form" onSubmit={handleSubmit}>
      <label>
        Nombre
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
      </label>

      <label>
        Existencia
        <input
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />
      </label>

      <img className="image-preview" src={imagePreview} alt={name} />

      <div className="edit-image-actions">
        <label className="file-button">
          Cambiar imagen
          <input type="file" accept="image/*" onChange={handleImageChange} hidden />
        </label>
        {hasImage && (
          <button type="button" className="link-button" onClick={handleRemoveImage}>
            Quitar imagen
          </button>
        )}
      </div>

      <EquipmentSpecsFields
        specsApply={specsApply}
        onToggleSpecs={handleToggleSpecs}
        brand={brand}
        model={model}
        serialNumber={serialNumber}
        onFieldChange={handleSpecFieldChange}
        notes={notes}
        onNotesChange={setNotes}
      />

      {status.error && <p className="message message-error">{status.error}</p>}

      <div className="edit-actions">
        <button type="button" className="secondary" onClick={onCancel} disabled={status.loading}>
          Cancelar
        </button>
        <button type="submit" disabled={status.loading}>
          {status.loading ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
}
