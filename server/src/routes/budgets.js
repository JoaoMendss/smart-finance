import { Router } from 'express';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import { autenticar } from '../middleware/auth.js';
import { CATEGORIAS } from '../constants.js';
import { limitesMes, valorMonetario } from '../validacao.js';
import { processarRecorrentes } from '../services/recorrentes.js';

const router = Router();
router.use(autenticar);

// GET /api/budgets — orçamentos do usuário com o gasto do mês atual em cada categoria
router.get('/', async (req, res, next) => {
  try {
    await processarRecorrentes(req.usuario._id);
    const [orcamentos, gastos] = await Promise.all([
      Budget.find({ usuario: req.usuario._id }).sort({ categoria: 1 }),
      Transaction.aggregate([
        { $match: { usuario: req.usuario._id, tipo: 'despesa', data: limitesMes() } },
        { $group: { _id: '$categoria', total: { $sum: '$valor' } } },
      ]),
    ]);
    const gastoPorCategoria = Object.fromEntries(gastos.map((g) => [g._id, g.total]));
    res.json({
      orcamentos: orcamentos.map((o) => ({
        id: o._id,
        categoria: o.categoria,
        limite: o.limite,
        gasto: Number((gastoPorCategoria[o.categoria] || 0).toFixed(2)),
      })),
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/budgets — define (cria ou atualiza) o limite mensal de uma categoria
router.put('/', async (req, res, next) => {
  try {
    const { categoria, limite } = req.body;
    if (!CATEGORIAS.includes(categoria)) return res.status(400).json({ erro: 'Categoria inválida' });
    const orcamento = await Budget.findOneAndUpdate(
      { usuario: req.usuario._id, categoria },
      { limite: valorMonetario(limite) },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ orcamento });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/budgets/:categoria — remove o limite de uma categoria
router.delete('/:categoria', async (req, res, next) => {
  try {
    await Budget.findOneAndDelete({ usuario: req.usuario._id, categoria: req.params.categoria });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
