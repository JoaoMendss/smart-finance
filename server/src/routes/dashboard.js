import { Router } from 'express';
import { autenticar } from '../middleware/auth.js';
import { montarResumoFinanceiro } from '../services/resumo.js';

const router = Router();
router.use(autenticar);

// GET /api/dashboard — resumo completo para a tela de visão geral
router.get('/', async (req, res, next) => {
  try {
    const resumo = await montarResumoFinanceiro(req.usuario._id);
    res.json({ resumo });
  } catch (err) {
    next(err);
  }
});

export default router;
