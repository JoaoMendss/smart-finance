import { Router } from 'express';
import Transaction from '../models/Transaction.js';
import { autenticar } from '../middleware/auth.js';
import { processarRecorrentes } from '../services/recorrentes.js';
import { CATEGORIAS } from '../constants.js';

const router = Router();
router.use(autenticar);

// GET /api/transactions?mes=2026-07&tipo=despesa&categoria=Alimentação&busca=mercado
router.get('/', async (req, res, next) => {
  try {
    // Antes de listar, lança as ocorrências pendentes das transações recorrentes
    await processarRecorrentes(req.usuario._id);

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

// GET /api/transactions/exportar — extrato completo em CSV
router.get('/exportar', async (req, res, next) => {
  try {
    const transacoes = await Transaction.find({ usuario: req.usuario._id }).sort({ data: 1 });
    const linhas = ['data;tipo;categoria;descricao;valor'];
    for (const t of transacoes) {
      const valor = (t.tipo === 'despesa' ? -t.valor : t.valor).toFixed(2).replace('.', ',');
      const descricao = `"${t.descricao.replace(/"/g, '""')}"`;
      linhas.push([t.data.toISOString().slice(0, 10), t.tipo, t.categoria, descricao, valor].join(';'));
    }
    // BOM para o Excel abrir com acentuação correta
    const csv = '﻿' + linhas.join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="smart-finance-extrato.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

// POST /api/transactions/importar — importa extrato { transacoes: [{tipo, descricao, categoria, valor, data}] }
router.post('/importar', async (req, res, next) => {
  try {
    const lista = req.body?.transacoes;
    if (!Array.isArray(lista) || lista.length === 0) {
      return res.status(400).json({ erro: 'Envie ao menos uma transação para importar.' });
    }
    if (lista.length > 2000) {
      return res.status(400).json({ erro: 'Máximo de 2000 transações por importação.' });
    }

    const docs = [];
    for (const t of lista) {
      const valor = Number(t.valor);
      const data = new Date(typeof t.data === 'string' && t.data.length === 10 ? t.data + 'T12:00:00' : t.data);
      if (!t.descricao || !valor || valor <= 0 || isNaN(data.getTime())) continue;
      docs.push({
        usuario: req.usuario._id,
        tipo: t.tipo === 'receita' ? 'receita' : 'despesa',
        descricao: String(t.descricao).slice(0, 120),
        categoria: CATEGORIAS.includes(t.categoria) ? t.categoria : 'Outros',
        valor,
        data,
      });
    }
    if (docs.length === 0) {
      return res.status(400).json({ erro: 'Nenhuma transação válida encontrada no arquivo.' });
    }

    await Transaction.insertMany(docs);
    res.status(201).json({ importadas: docs.length, ignoradas: lista.length - docs.length });
  } catch (err) {
    err.status = 400;
    next(err);
  }
});

// POST /api/transactions
router.post('/', async (req, res, next) => {
  try {
    const { tipo, descricao, categoria, valor, data, recorrente } = req.body;
    const transacao = await Transaction.create({
      usuario: req.usuario._id,
      tipo,
      descricao,
      categoria,
      valor: Number(valor),
      data: data ? new Date(data + 'T12:00:00') : new Date(),
      recorrente: Boolean(recorrente),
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
    const { tipo, descricao, categoria, valor, data, recorrente } = req.body;
    const transacao = await Transaction.findOneAndUpdate(
      { _id: req.params.id, usuario: req.usuario._id },
      { tipo, descricao, categoria, valor: Number(valor), data: data ? new Date(data + 'T12:00:00') : undefined, recorrente: Boolean(recorrente) },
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
