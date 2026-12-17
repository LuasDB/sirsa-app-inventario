import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { getDb } from '../db.js';

export const loansRouter = Router();

// GET /api/loans?status=prestado|devuelto|todos&page=&limit= -> lista paginada de préstamos
loansRouter.get('/loans', async (req, res) => {
  const db = getDb();
  const status = (req.query.status || 'prestado').toString();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const filter = status === 'todos' ? {} : { status };

  const loansCollection = db.collection('loans');
  const total = await loansCollection.countDocuments(filter);
  const items = await loansCollection
    .find(filter)
    .sort({ loanDate: -1 })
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

// POST /api/loans -> registra una salida (préstamo de una herramienta ya existente)
loansRouter.post('/loans', async (req, res) => {
  try {
    const db = getDb();
    const { toolId, quantity, requesterName, requesterDepartment, lentBy } = req.body;

    if (!toolId || !ObjectId.isValid(toolId)) {
      return res.status(400).json({ error: 'Debes seleccionar una herramienta existente.' });
    }

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0 || !Number.isInteger(qty)) {
      return res.status(400).json({ error: 'La cantidad debe ser un número entero positivo.' });
    }

    const name = (requesterName || '').toString().trim();
    const department = (requesterDepartment || '').toString().trim();
    const lender = (lentBy || '').toString().trim();

    if (!name || !department || !lender) {
      return res.status(400).json({
        error: 'Nombre del solicitante, área y nombre de quien presta son obligatorios.',
      });
    }

    const toolsCollection = db.collection('tools');
    const tool = await toolsCollection.findOne({ _id: new ObjectId(toolId) });
    if (!tool) {
      return res.status(404).json({ error: 'La herramienta no existe.' });
    }

    if (qty > tool.totalQuantity) {
      return res.status(400).json({
        error: `Solo hay ${tool.totalQuantity} disponibles de "${tool.name}".`,
      });
    }

    const now = new Date();

    await toolsCollection.updateOne(
      { _id: tool._id },
      { $inc: { totalQuantity: -qty }, $set: { updatedAt: now } }
    );

    const insertResult = await db.collection('loans').insertOne({
      toolId: tool._id,
      toolName: tool.name,
      quantity: qty,
      requesterName: name,
      requesterDepartment: department,
      lentBy: lender,
      status: 'prestado',
      loanDate: now,
      returnDate: null,
    });

    const loan = await db.collection('loans').findOne({ _id: insertResult.insertedId });
    res.status(201).json({ loan });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ocurrió un error al registrar el préstamo.' });
  }
});

// PUT /api/loans/:id/return -> registra la entrada (devolución) de un préstamo activo
loansRouter.put('/loans/:id/return', async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Id de préstamo inválido.' });
    }

    const loansCollection = db.collection('loans');
    const loan = await loansCollection.findOne({ _id: new ObjectId(id) });
    if (!loan) {
      return res.status(404).json({ error: 'El préstamo no existe.' });
    }
    if (loan.status === 'devuelto') {
      return res.status(400).json({ error: 'Este préstamo ya fue devuelto.' });
    }

    const now = new Date();

    await db.collection('tools').updateOne(
      { _id: loan.toolId },
      { $inc: { totalQuantity: loan.quantity }, $set: { updatedAt: now } }
    );

    await loansCollection.updateOne(
      { _id: loan._id },
      { $set: { status: 'devuelto', returnDate: now } }
    );

    const updated = await loansCollection.findOne({ _id: loan._id });
    res.json({ loan: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ocurrió un error al registrar la entrada.' });
  }
});
