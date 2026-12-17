export default function EquipmentSpecsFields({
  specsApply,
  onToggleSpecs,
  brand,
  model,
  serialNumber,
  onFieldChange,
  notes,
  onNotesChange,
}) {
  return (
    <div className="specs-fields">
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={specsApply}
          onChange={(e) => onToggleSpecs(e.target.checked)}
        />
        Aplica marca, modelo y serie
      </label>

      <label>
        Marca
        <input
          type="text"
          value={brand}
          disabled={!specsApply}
          onChange={(e) => onFieldChange('brand', e.target.value)}
          required={specsApply}
        />
      </label>

      <label>
        Modelo
        <input
          type="text"
          value={model}
          disabled={!specsApply}
          onChange={(e) => onFieldChange('model', e.target.value)}
          required={specsApply}
        />
      </label>

      <label>
        Serie
        <input
          type="text"
          value={serialNumber}
          disabled={!specsApply}
          onChange={(e) => onFieldChange('serialNumber', e.target.value)}
          required={specsApply}
        />
      </label>

      <label>
        Observaciones (opcional)
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
        />
      </label>
    </div>
  );
}
