const API_BASE = '/api';

export async function searchTools(query) {
  if (!query.trim()) return [];
  const res = await fetch(`${API_BASE}/tools/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error('No se pudo buscar herramientas.');
  return res.json();
}

export async function fetchTools({ search = '', page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  params.set('page', page);
  params.set('limit', limit);

  const res = await fetch(`${API_BASE}/tools?${params.toString()}`);
  if (!res.ok) throw new Error('No se pudo cargar el inventario.');
  return res.json();
}

export async function createEntry({
  name,
  quantity,
  toolId,
  imageFile,
  specsApply,
  brand,
  model,
  serialNumber,
  notes,
}) {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('quantity', quantity);
  if (toolId) formData.append('toolId', toolId);
  if (imageFile) formData.append('image', imageFile);

  // Las especificaciones solo aplican al crear una herramienta nueva.
  if (!toolId) {
    formData.append('specsApply', specsApply ? 'true' : 'false');
    formData.append('brand', brand);
    formData.append('model', model);
    formData.append('serialNumber', serialNumber);
    formData.append('notes', notes);
  }

  const res = await fetch(`${API_BASE}/entries`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo registrar la herramienta.');
  }
  return data;
}

export async function updateTool({
  id,
  name,
  quantity,
  imageFile,
  removeImage,
  specsApply,
  brand,
  model,
  serialNumber,
  notes,
}) {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('quantity', quantity);
  if (imageFile) formData.append('image', imageFile);
  if (removeImage) formData.append('removeImage', 'true');
  formData.append('specsApply', specsApply ? 'true' : 'false');
  formData.append('brand', brand);
  formData.append('model', model);
  formData.append('serialNumber', serialNumber);
  formData.append('notes', notes);

  const res = await fetch(`${API_BASE}/tools/${id}`, {
    method: 'PUT',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo actualizar la herramienta.');
  }
  return data;
}

export async function fetchLoans({ status = 'prestado', page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams();
  params.set('status', status);
  params.set('page', page);
  params.set('limit', limit);

  const res = await fetch(`${API_BASE}/loans?${params.toString()}`);
  if (!res.ok) throw new Error('No se pudo cargar los préstamos.');
  return res.json();
}

export async function createLoan({ toolId, quantity, requesterName, requesterDepartment, lentBy }) {
  const res = await fetch(`${API_BASE}/loans`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ toolId, quantity, requesterName, requesterDepartment, lentBy }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo registrar el préstamo.');
  }
  return data;
}

export async function returnLoan(id) {
  const res = await fetch(`${API_BASE}/loans/${id}/return`, { method: 'PUT' });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo registrar la entrada.');
  }
  return data;
}
