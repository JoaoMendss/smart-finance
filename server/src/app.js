import './config/env.js';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import transactionRoutes from './routes/transactions.js';
import goalRoutes from './routes/goals.js';
import budgetRoutes from './routes/budgets.js';
import dashboardRoutes from './routes/dashboard.js';
import aiRoutes from './routes/ai.js';
import perfilRoutes from './routes/perfil.js';

const app = express();

const origens = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map(s => s.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(cors({ origin: origens }));
app.use(express.json({ limit: '1mb' }));

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Falha na conexão com o MongoDB:', err.message);
    res.status(503).json({ erro: 'Banco de dados indisponível. Verifique se o MongoDB está em execução.' });
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true, servico: 'Smart Finance API' }));

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/perfil', perfilRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.entradaInvalida) return res.status(400).json({ erro: err.message });
  if (err.code === 11000) return res.status(409).json({ erro: 'Já existe um registro com esses dados.' });
  if (['ValidationError', 'CastError'].includes(err.name)) {
    return res.status(400).json({ erro: err.message });
  }
  console.error(err);
  const mensagens = { 400: 'Dados inválidos na requisição.', 413: 'Arquivo grande demais para importar.' };
  res.status(err.status || 500).json({ erro: mensagens[err.status] || 'Erro interno do servidor.' });
});

export default app;
