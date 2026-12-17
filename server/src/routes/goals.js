import { Router } from 'express';
import Goal from '../models/Goal.js';
import { autenticar } from '../middleware/auth.js';
import { dataCivil, erroEntrada, valorMonetario } from '../validacao.js';

const router = Router();
router.use(autenticar);

// GET /api/goals
router.get('/', async (req, res, next) => {
  try {
    const metas = await Goal.find({ usuario: req.usuario._id }).sort({ createdAt: 1 });
    res.json({ metas });
  } catch (err) {
    next(err);
  }
});

// POST /api/goals
router.post('/', async (req, res, next) => {
  try {
    const { nome, icone, valorAlvo, valorAtual, prazo } = req.body;
    const meta = await Goal.create({
      usuario: req.usuario._id,
      nome,
      icone: icone || 'alvo',
      valorAlvo: valorMonetario(valorAlvo),
      valorAtual: valorMonetario(valorAtual ?? 0, 0),
      prazo: prazo ? dataCivil(prazo) : undefined,
    });
    res.status(201).json({ meta });
  } catch (err) {
    next(err);
  }
});

// POST /api/goals/:id/aporte — adiciona (ou remove, se negativo) dinheiro na meta
router.post('/:id/aporte', async (req, res, next) => {
  try {
    const valor = valorMonetario(req.body.valor, -Number.MAX_SAFE_INTEGER);
    if (valor === 0) throw erroEntrada('Informe um valor diferente de zero.');
    const meta = await Goal.findOneAndUpdate(
      { _id: req.params.id, usuario: req.usuario._id },
      [{ $set: { valorAtual: { $max: [0, { $round: [{ $add: ['$valorAtual', valor] }, 2] }] } } }],
      { new: true },
    );
    if (!meta) return res.status(404).json({ erro: 'Meta não encontrada' });
    res.json({ meta });
  } catch (err) {
    next(err);
  }
});

// PUT /api/goals/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { nome, icone, valorAlvo, prazo } = req.body;
    const meta = await Goal.findOneAndUpdate(
      { _id: req.params.id, usuario: req.usuario._id },
      { nome, icone, valorAlvo: valorMonetario(valorAlvo), prazo: prazo ? dataCivil(prazo) : null },
      { new: true, runValidators: true }
    );
    if (!meta) return res.status(404).json({ erro: 'Meta não encontrada' });
    res.json({ meta });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/goals/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const meta = await Goal.findOneAndDelete({ _id: req.params.id, usuario: req.usuario._id });
    if (!meta) return res.status(404).json({ erro: 'Meta não encontrada' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
