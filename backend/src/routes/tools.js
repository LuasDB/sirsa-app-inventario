import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { getDb } from '../db.js';
import { normalizeName, escapeRegex } from '../normalizeName.js';
import { upload, PLACEHOLDER_IMAGE_PATH } from '../upload.js';
import { resolveSpecs } from '../specs.js';

export const toolsRouter = Router();

// GET /api/tools?search=mar&page=1&limit=10 -> catálogo paginado con existencias
toolsRouter.get('/tools', async (req, res) => {
  const db = getDb();
  const search = (req.query.search || '').toString().trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const filter = search
    ? { nameKey: { $regex: escapeRegex(normalizeName(search)), $options: 'i' } }
    : {};

  const toolsCollection = db.collection('tools');
  const total = await toolsCollection.countDocuments(filter);
  const items = await toolsCollection
    .find(filter)
    .sort({ name: 1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .toArray();

  res.json({
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

// GET /api/tools/search?q=mar -> sugerencias para el autocompletado
toolsRouter.get('/tools/search', async (req, res) => {
  const db = getDb();
  const q = (req.query.q || '').toString().trim();

  if (!q) {
    return res.json([]);
  }

  const key = normalizeName(q);
  const matches = await db
    .collection('tools')
    .find({ nameKey: { $regex: escapeRegex(key), $options: 'i' } })
    .sort({ name: 1 })
    .limit(8)
    .toArray();

  res.json(matches);
});

// GET /api/entries -> historial de registros (más recientes primero)
toolsRouter.get('/entries', async (req, res) => {
  const db = getDb();
  const entries = await db
    .collection('entries')
    .find({})
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();
  res.json(entries);
});

// POST /api/entries -> registra una nueva entrada (crea la herramienta si no existe)
toolsRouter.post('/entries', upload.single('image'), async (req, res) => {
  try {
    const db = getDb();
    const { name, quantity, toolId, specsApply, brand, model, serialNumber, notes } = req.body;

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0 || !Number.isInteger(qty)) {
      return res.status(400).json({ error: 'La cantidad debe ser un número entero positivo.' });
    }

    const rawName = (name || '').toString();
    if (!rawName.trim()) {
      return res.status(400).json({ error: 'El nombre de la herramienta es obligatorio.' });
    }

    const nameKey = normalizeName(rawName);
    const uploadedImagePath = req.file ? `/uploads/${req.file.filename}` : null;
    const now = new Date();

    const toolsCollection = db.collection('tools');
    let tool = null;

    if (toolId && ObjectId.isValid(toolId)) {
      tool = await toolsCollection.findOne({ _id: new ObjectId(toolId) });
    }
    if (!tool) {
      tool = await toolsCollection.findOne({ nameKey });
    }

    let created = false;
    let entryImagePath;

    if (tool) {
      // Si no se adjunta una imagen nueva, se conserva la imagen actual de la herramienta.
      entryImagePath = uploadedImagePath || tool.imagePath;
      await toolsCollection.updateOne(
        { _id: tool._id },
        {
          $inc: { totalQuantity: qty },
          $set: { imagePath: entryImagePath, updatedAt: now },
        }
      );
      tool = await toolsCollection.findOne({ _id: tool._id });
    } else {
      const specs = resolveSpecs({ specsApply, brand, model, serialNumber });
      if (!specs) {
        return res.status(400).json({
          error: 'Si aplica marca, modelo y serie, debes llenar los tres campos.',
        });
      }

      entryImagePath = uploadedImagePath || PLACEHOLDER_IMAGE_PATH;
      const insertResult = await toolsCollection.insertOne({
        name: rawName.trim(),
        nameKey,
        totalQuantity: qty,
        imagePath: entryImagePath,
        ...specs,
        notes: (notes || '').toString().trim(),
        createdAt: now,
        updatedAt: now,
      });
      tool = await toolsCollection.findOne({ _id: insertResult.insertedId });
      created = true;
    }

    await db.collection('entries').insertOne({
      toolId: tool._id,
      toolName: tool.name,
      quantity: qty,
      imagePath: entryImagePath,
      createdAt: now,
    });

    res.status(created ? 201 : 200).json({ tool, created });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ocurrió un error al registrar la herramienta.' });
  }
});

// PUT /api/tools/:id -> edita nombre, existencia y/o imagen de una herramienta ya creada
toolsRouter.put('/tools/:id', upload.single('image'), async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Id de herramienta inválido.' });
    }

    const toolsCollection = db.collection('tools');
    const existing = await toolsCollection.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ error: 'La herramienta no existe.' });
    }

    const { name, quantity, removeImage, specsApply, brand, model, serialNumber, notes } = req.body;

    const rawName = (name || '').toString();
    if (!rawName.trim()) {
      return res.status(400).json({ error: 'El nombre de la herramienta es obligatorio.' });
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty < 0 || !Number.isInteger(qty)) {
      return res.status(400).json({ error: 'La existencia debe ser un número entero mayor o igual a 0.' });
    }

    const specs = resolveSpecs({ specsApply, brand, model, serialNumber });
    if (!specs) {
      return res.status(400).json({
        error: 'Si aplica marca, modelo y serie, debes llenar los tres campos.',
      });
    }

    const nameKey = normalizeName(rawName);

    const conflict = await toolsCollection.findOne({ nameKey, _id: { $ne: existing._id } });
    if (conflict) {
      return res.status(409).json({ error: `Ya existe otra herramienta llamada "${conflict.name}".` });
    }

    let imagePath = existing.imagePath;
    if (req.file) {
      imagePath = `/uploads/${req.file.filename}`;
    } else if (removeImage === 'true') {
      imagePath = PLACEHOLDER_IMAGE_PATH;
    }

    await toolsCollection.updateOne(
      { _id: existing._id },
      {
        $set: {
          name: rawName.trim(),
          nameKey,
          totalQuantity: qty,
          imagePath,
          ...specs,
          notes: (notes || '').toString().trim(),
          updatedAt: new Date(),
        },
      }
    );

    const tool = await toolsCollection.findOne({ _id: existing._id });
    res.json({ tool });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ocurrió un error al actualizar la herramienta.' });
  }
});
