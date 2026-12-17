import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Goal from '../models/Goal.js';
import Chat from '../models/Chat.js';
import Budget from '../models/Budget.js';
import { autenticar } from '../middleware/auth.js';
import { usuarioPublico, validarSenha } from './auth.js';

const router = Router();
router.use(autenticar);

// PUT /api/perfil — atualiza o nome do usuário
router.put('/', async (req, res, next) => {
  try {
    const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : '';
    if (nome.length < 2 || nome.length > 80) {
      return res.status(400).json({ erro: 'Informe um nome entre 2 e 80 caracteres' });
    }
    req.usuario.nome = nome;
    await req.usuario.save();
    res.json({ usuario: usuarioPublico(req.usuario) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/perfil/senha — troca a senha (ou define uma, no caso de conta criada via Google)
router.put('/senha', async (req, res, next) => {
  try {
    const { senhaAtual, novaSenha } = req.body;
    validarSenha(novaSenha);
    if (req.usuario.senhaHash) {
      const ok = typeof senhaAtual === 'string' && await bcrypt.compare(senhaAtual, req.usuario.senhaHash);
      if (!ok) return res.status(400).json({ erro: 'Senha atual incorreta' });
    }
    req.usuario.senhaHash = await bcrypt.hash(novaSenha, 10);
    await req.usuario.save();
    res.json({ ok: true, usuario: usuarioPublico(req.usuario) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/perfil — exclui a conta e todos os dados do usuário (LGPD, art. 18)
router.delete('/', async (req, res, next) => {
  try {
    const { senha, confirmacao } = req.body || {};
    if (confirmacao !== 'EXCLUIR') {
      return res.status(400).json({ erro: 'Digite EXCLUIR para confirmar a exclusão da conta' });
    }
    if (req.usuario.senhaHash) {
      const ok = typeof senha === 'string' && await bcrypt.compare(senha, req.usuario.senhaHash);
      if (!ok) return res.status(400).json({ erro: 'Senha incorreta' });
    }

    const id = req.usuario._id;
    await Promise.all([
      Transaction.deleteMany({ usuario: id }),
      Goal.deleteMany({ usuario: id }),
      Chat.deleteMany({ usuario: id }),
      Budget.deleteMany({ usuario: id }),
    ]);
    await User.deleteOne({ _id: id });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
