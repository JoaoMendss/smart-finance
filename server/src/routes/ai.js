import { Router } from 'express';
import Chat from '../models/Chat.js';
import { autenticar } from '../middleware/auth.js';
import { montarResumoFinanceiro } from '../services/resumo.js';
import { conversar, ErroGemini, gerarInsights, gerarRelatorio, iaDisponivel } from '../services/ia.js';

const router = Router();
router.use(autenticar);

// GET /api/ai/status
router.get('/status', (req, res) => {
  res.json({ disponivel: iaDisponivel() });
});

// GET /api/ai/chat — histórico da conversa
router.get('/chat', async (req, res, next) => {
  try {
    const chat = await Chat.findOne({ usuario: req.usuario._id });
    res.json({ mensagens: chat ? chat.mensagens : [], iaDisponivel: iaDisponivel() });
  } catch (err) {
    next(err);
  }
});

// POST /api/ai/chat — envia mensagem e recebe resposta do assistente
router.post('/chat', async (req, res, next) => {
  try {
    const { mensagem } = req.body;
    if (typeof mensagem !== 'string' || !mensagem.trim()) return res.status(400).json({ erro: 'Mensagem vazia' });
    if (mensagem.length > 2000) return res.status(400).json({ erro: 'Mensagem muito longa (máx. 2000 caracteres)' });

    const usuario = req.usuario._id;
    const chat = await Chat.findOne({ usuario });
    const resumo = await montarResumoFinanceiro(req.usuario._id);
    const resposta = await conversar(resumo, req.usuario.nome, chat?.mensagens || [], mensagem.trim());
    await Chat.updateOne({ usuario }, {
      $push: { mensagens: { $each: [
        { papel: 'usuario', conteudo: mensagem.trim() },
        { papel: 'assistente', conteudo: resposta },
      ], $slice: -100 } },
    }, { upsert: true });

    res.json({ resposta });
  } catch (err) {
    if (err instanceof ErroGemini) return res.status(err.status).json({ erro: err.message });
    next(err);
  }
});

// DELETE /api/ai/chat — limpa a conversa
router.delete('/chat', async (req, res, next) => {
  try {
    await Chat.findOneAndUpdate({ usuario: req.usuario._id }, { mensagens: [] });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// GET /api/ai/relatorio — relatório financeiro do mês em texto
router.get('/relatorio', async (req, res, next) => {
  try {
    const resumo = await montarResumoFinanceiro(req.usuario._id);
    const resultado = await gerarRelatorio(resumo, req.usuario.nome);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
});

// GET /api/ai/insights — insights inteligentes para o dashboard
router.get('/insights', async (req, res, next) => {
  try {
    const resumo = await montarResumoFinanceiro(req.usuario._id);
    const resultado = await gerarInsights(resumo, req.usuario.nome);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
});

export default router;
