import { MongoClient } from 'mongodb';

let client;
let db;

export async function connectDb() {
  if (db) return db;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Falta MONGODB_URI en las variables de entorno');
  }

  client = new MongoClient(uri);
  await client.connect();
  db = client.db(process.env.DB_NAME || 'inventario');

  await db.collection('tools').createIndex({ nameKey: 1 }, { unique: true });
  await db.collection('entries').createIndex({ toolId: 1 });
  await db.collection('loans').createIndex({ status: 1, loanDate: -1 });
  await db.collection('loans').createIndex({ toolId: 1 });

  return db;
}

export function getDb() {
  if (!db) {
    throw new Error('La base de datos no se ha inicializado. Llama a connectDb() primero.');
  }
  return db;
}
