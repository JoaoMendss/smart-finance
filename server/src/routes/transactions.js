import { Router } from 'express';
import Transaction from '../models/Transaction.js';
import { autenticar } from '../middleware/auth.js';
import { CATEGORIAS } from '../constants.js';

const router = Router();
router.use(autenticar);

// GET /api/transactions?mes=2026-07&tipo=despesa&categoria=Alimentação&busca=mercado
router.get('/', async (req, res, next) => {
  try {
    const { mes, tipo, categoria, busca, limite } = req.query;
    const filtro = { usuario: req.usuario._id };

    if (mes) {
      const [ano, m] = mes.split('-').map(Number);
      filtro.data = { $gte: new Date(ano, m - 1, 1), $lt: new Date(ano, m, 1) };
    }
    if (tipo) filtro.tipo = tipo;
    if (categoria) filtro.categoria = categoria;
    if (busca) filtro.descricao = { $regex: busca, $options: 'i' };

    const transacoes = await Transaction.find(filtro)
      .sort({ data: -1, createdAt: -1 })
      .limit(Number(limite) || 500);
    res.json({ transacoes });
  } catch (err) {
    next(err);
  }
});

router.get('/categorias', (req, res) => {
  res.json({ categorias: CATEGORIAS });
});

// POST /api/transactions
router.post('/', async (req, res, next) => {
  try {
    const { tipo, descricao, categoria, valor, data } = req.body;
    const transacao = await Transaction.create({
      usuario: req.usuario._id,
      tipo,
      descricao,
      categoria,
      valor: Number(valor),
      data: data ? new Date(data + 'T12:00:00') : new Date(),
    });
    res.status(201).json({ transacao });
  } catch (err) {
    err.status = 400;
    next(err);
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { tipo, descricao, categoria, valor, data } = req.body;
    const transacao = await Transaction.findOneAndUpdate(
      { _id: req.params.id, usuario: req.usuario._id },
      { tipo, descricao, categoria, valor: Number(valor), data: data ? new Date(data + 'T12:00:00') : undefined },
      { new: true, runValidators: true }
    );
    if (!transacao) return res.status(404).json({ erro: 'Transação não encontrada' });
    res.json({ transacao });
  } catch (err) {
    err.status = 400;
    next(err);
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const transacao = await Transaction.findOneAndDelete({ _id: req.params.id, usuario: req.usuario._id });
    if (!transacao) return res.status(404).json({ erro: 'Transação não encontrada' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
