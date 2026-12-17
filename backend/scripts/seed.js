import 'dotenv/config';
import { connectDb } from '../src/db.js';
import { normalizeName } from '../src/normalizeName.js';
import { PLACEHOLDER_IMAGE_PATH } from '../src/upload.js';

const simpleTools = [
  { name: 'Martillo', quantity: 12 },
  { name: 'Desarmador plano', quantity: 25 },
  { name: 'Desarmador de cruz', quantity: 25 },
  { name: 'Llave inglesa', quantity: 8 },
  { name: 'Pinzas de presión', quantity: 10 },
  { name: 'Cincel', quantity: 15 },
  { name: 'Nivel de burbuja', quantity: 6 },
  { name: 'Cinta métrica', quantity: 20 },
  { name: 'Serrucho', quantity: 7 },
  { name: 'Espátula', quantity: 14 },
  { name: 'Carretilla', quantity: 4 },
  { name: 'Escalera de tijera', quantity: 5 },
];

const equipment = [
  {
    name: 'Taladro',
    quantity: 3,
    brand: 'Bosch',
    model: 'GSB 13RE',
    serialNumber: 'SN-00123',
    notes: '',
  },
  {
    name: 'Rotomartillo',
    quantity: 2,
    brand: 'DeWalt',
    model: 'D25133K',
    serialNumber: 'SN-77812',
    notes: 'Revisar broca antes de cada uso.',
  },
  {
    name: 'Compresora de aire',
    quantity: 1,
    brand: 'Ingersoll Rand',
    model: 'SS3L3',
    serialNumber: 'SN-44210',
    notes: 'Drenar tanque semanalmente.',
  },
  {
    name: 'Soldadora eléctrica',
    quantity: 2,
    brand: 'Lincoln Electric',
    model: 'Tombstone 225',
    serialNumber: 'SN-99887',
    notes: '',
  },
  {
    name: 'Generador eléctrico',
    quantity: 1,
    brand: 'Honda',
    model: 'EU2200i',
    serialNumber: 'SN-55012',
    notes: 'Revisar nivel de aceite antes de encender.',
  },
  {
    name: 'Pulidora angular',
    quantity: 4,
    brand: 'Makita',
    model: 'GA9020',
    serialNumber: 'SN-33441',
    notes: '',
  },
  {
    name: 'Sierra circular',
    quantity: 3,
    brand: 'DeWalt',
    model: 'DWE575',
    serialNumber: 'SN-22310',
    notes: '',
  },
  {
    name: 'Multímetro digital',
    quantity: 5,
    brand: 'Fluke',
    model: '117',
    serialNumber: 'SN-11029',
    notes: 'Calibración anual pendiente.',
  },
  {
    name: 'Compactadora de placa',
    quantity: 1,
    brand: 'Wacker Neuson',
    model: 'VP1550A',
    serialNumber: 'SN-66531',
    notes: '',
  },
  {
    name: 'Montacargas manual',
    quantity: 2,
    brand: 'Toyota BT',
    model: 'Lifter LHM230',
    serialNumber: 'SN-88120',
    notes: 'Capacidad máxima 2 toneladas.',
  },
  {
    name: 'Cortadora de concreto',
    quantity: 1,
    brand: 'Husqvarna',
    model: 'K770',
    serialNumber: 'SN-19045',
    notes: 'Requiere disco diamantado.',
  },
  {
    name: 'Fuente de poder portátil',
    quantity: 2,
    brand: 'Milwaukee',
    model: 'MXF POWER',
    serialNumber: 'SN-30187',
    notes: '',
  },
];

function randomDateWithinDays(days) {
  const now = Date.now();
  const past = now - Math.floor(Math.random() * days) * 24 * 60 * 60 * 1000;
  return new Date(past);
}

async function seed() {
  const db = await connectDb();
  const toolsCollection = db.collection('tools');
  const entriesCollection = db.collection('entries');

  const items = [
    ...simpleTools.map((t) => ({ ...t, specsApply: false, brand: 'N/A', model: 'N/A', serialNumber: 'N/A', notes: t.notes || '' })),
    ...equipment.map((e) => ({ ...e, specsApply: true })),
  ];

  let insertedCount = 0;
  let skippedCount = 0;

  for (const item of items) {
    const nameKey = normalizeName(item.name);
    const existing = await toolsCollection.findOne({ nameKey });
    if (existing) {
      console.log(`Omitido (ya existe): ${item.name}`);
      skippedCount += 1;
      continue;
    }

    const createdAt = randomDateWithinDays(30);

    const insertResult = await toolsCollection.insertOne({
      name: item.name,
      nameKey,
      totalQuantity: item.quantity,
      imagePath: PLACEHOLDER_IMAGE_PATH,
      specsApply: item.specsApply,
      brand: item.brand,
      model: item.model,
      serialNumber: item.serialNumber,
      notes: item.notes,
      createdAt,
      updatedAt: createdAt,
    });

    await entriesCollection.insertOne({
      toolId: insertResult.insertedId,
      toolName: item.name,
      quantity: item.quantity,
      imagePath: PLACEHOLDER_IMAGE_PATH,
      createdAt,
    });

    console.log(`Creado: ${item.name} (${item.quantity} piezas)`);
    insertedCount += 1;
  }

  console.log(`\nListo. Insertados: ${insertedCount}, omitidos: ${skippedCount}.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Error al sembrar datos:', err);
  process.exit(1);
});
