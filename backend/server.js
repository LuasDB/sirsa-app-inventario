import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDb } from './src/db.js';
import { toolsRouter } from './src/routes/tools.js';
import { loansRouter } from './src/routes/loans.js';
import { uploadsDir, publicDir } from './src/upload.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));
app.use('/static', express.static(publicDir));
app.use('/api', toolsRouter);
app.use('/api', loansRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 4000;

connectDb()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`Backend escuchando en http://0.0.0.0:${port}`);
    });
  })
  .catch((err) => {
    console.error('No se pudo conectar a MongoDB:', err.message);
    process.exit(1);
  });
