import { Router } from 'express';
import Transaction from '../models/Transaction.js';
import { autenticar } from '../middleware/auth.js';
import { processarRecorrentes } from '../services/recorrentes.js';
import { CATEGORIAS } from '../constants.js';
import { dataCivil, erroEntrada, limitesMes, valorMonetario } from '../validacao.js';

const router = Router();
router.use(autenticar);

// GET /api/transactions?mes=2026-07&tipo=despesa&categoria=Alimentação&busca=mercado
router.get('/', async (req, res, next) => {
  try {
    // Antes de listar, lança as ocorrências pendentes das transações recorrentes
    await processarRecorrentes(req.usuario._id);

    const { mes, tipo, categoria, busca, limite } = req.query;
    const filtro = { usuario: req.usuario._id };

    if (mes) filtro.data = limitesMes(dataCivil(`${mes}-01`));
    if (tipo) filtro.tipo = tipo;
    if (categoria) filtro.categoria = categoria;
    if (typeof busca === 'string' && busca.trim()) {
      filtro.descricao = { $regex: busca.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }

    const consulta = Transaction.find(filtro).sort({ data: -1, createdAt: -1 });
    if (limite !== undefined) {
      const quantidade = Number(limite);
      if (!Number.isSafeInteger(quantidade) || quantidade < 1) throw erroEntrada('Limite inválido.');
      consulta.limit(quantidade);
    }
    const transacoes = await consulta;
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
    await processarRecorrentes(req.usuario._id);
    const transacoes = await Transaction.find({ usuario: req.usuario._id }).sort({ data: 1 });
    const linhas = ['data;tipo;categoria;descricao;valor'];
    for (const t of transacoes) {
      const valor = (t.tipo === 'despesa' ? -t.valor : t.valor).toFixed(2).replace('.', ',');
      const descricao = `"${t.descricao.replace(/"/g, '""')}"`;
      const data = [t.data.getFullYear(), t.data.getMonth() + 1, t.data.getDate()]
        .map((parte) => String(parte).padStart(2, '0')).join('-');
      linhas.push([data, t.tipo, t.categoria, descricao, valor].join(';'));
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
      if (typeof t?.descricao !== 'string' || !t.descricao.trim()) continue;
      if (t.tipo !== 'receita' && t.tipo !== 'despesa') continue;
      try {
        docs.push({
          usuario: req.usuario._id,
          tipo: t.tipo,
          descricao: t.descricao.trim().slice(0, 120),
          categoria: CATEGORIAS.includes(t.categoria) ? t.categoria : 'Outros',
          valor: valorMonetario(t.valor),
          data: dataCivil(t.data),
        });
      } catch (err) {
        if (!err.entradaInvalida) throw err;
      }
    }
    if (docs.length === 0) {
      return res.status(400).json({ erro: 'Nenhuma transação válida encontrada no arquivo.' });
    }

    await Transaction.insertMany(docs);
    res.status(201).json({ importadas: docs.length, ignoradas: lista.length - docs.length });
  } catch (err) {
    next(err);
  }
});

// POST /api/transactions
router.post('/', async (req, res, next) => {
  try {
    const { tipo, descricao, categoria, valor, data, recorrente } = req.body;
    const dia = data ? dataCivil(data) : new Date();
    const transacao = await Transaction.create({
      usuario: req.usuario._id,
      tipo,
      descricao,
      categoria,
      valor: valorMonetario(valor),
      data: dia,
      recorrente: recorrente === true,
      diaRecorrencia: recorrente === true ? dia.getDate() : undefined,
    });
    res.status(201).json({ transacao });
  } catch (err) {
    next(err);
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { tipo, descricao, categoria, valor, data, recorrente } = req.body;
    await processarRecorrentes(req.usuario._id);
    const transacao = await Transaction.findOne({ _id: req.params.id, usuario: req.usuario._id });
    if (!transacao) return res.status(404).json({ erro: 'Transação não encontrada' });
    const dia = data ? dataCivil(data) : transacao.data;
    const repetir = !transacao.origemRecorrente && recorrente === true;
    const alterouDia = dia.valueOf() !== transacao.data.valueOf();
    transacao.set({ tipo, descricao, categoria, valor: valorMonetario(valor), data: dia, recorrente: repetir });
    if (repetir && (alterouDia || transacao.diaRecorrencia === undefined)) {
      transacao.diaRecorrencia = dia.getDate();
    }
    await transacao.save();
    res.json({ transacao });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res, next) => {
  try {
    await processarRecorrentes(req.usuario._id);
    const transacao = await Transaction.findOneAndDelete({ _id: req.params.id, usuario: req.usuario._id });
    if (!transacao) return res.status(404).json({ erro: 'Transação não encontrada' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
