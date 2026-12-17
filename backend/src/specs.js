export function resolveSpecs({ specsApply, brand, model, serialNumber }) {
  const applies = specsApply === 'true' || specsApply === true;

  if (!applies) {
    return { specsApply: false, brand: 'N/A', model: 'N/A', serialNumber: 'N/A' };
  }

  const trimmedBrand = (brand || '').toString().trim();
  const trimmedModel = (model || '').toString().trim();
  const trimmedSerial = (serialNumber || '').toString().trim();

  if (!trimmedBrand || !trimmedModel || !trimmedSerial) {
    return null;
  }

  return { specsApply: true, brand: trimmedBrand, model: trimmedModel, serialNumber: trimmedSerial };
}
