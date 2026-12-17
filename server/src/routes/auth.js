import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import { autenticar, gerarToken } from '../middleware/auth.js';
import { erroEntrada } from '../validacao.js';

const router = Router();
const googleClient = new OAuth2Client();
const normalizarEmail = (email) => typeof email === 'string' ? email.trim().toLowerCase() : '';

export function usuarioPublico(u) {
  return {
    id: u._id,
    nome: u.nome,
    email: u.email,
    avatar: u.avatar || null,
    temSenha: Boolean(u.senhaHash), // contas criadas só com Google ainda não têm senha
  };
}

// POST /api/auth/register — cadastro com e-mail e senha
router.post('/register', async (req, res, next) => {
  try {
    const { nome, senha } = req.body;
    const email = normalizarEmail(req.body.email);
    if (typeof nome !== 'string' || nome.trim().length < 2 || nome.trim().length > 80) {
      throw erroEntrada('Informe um nome entre 2 e 80 caracteres.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw erroEntrada('Informe um e-mail válido.');
    validarSenha(senha);
    const existente = await User.findOne({ email });
    if (existente) {
      return res.status(409).json({ erro: 'Já existe uma conta com esse e-mail' });
    }
    const senhaHash = await bcrypt.hash(senha, 10);
    const usuario = await User.create({ nome, email, senhaHash });
    res.status(201).json({ token: gerarToken(usuario), usuario: usuarioPublico(usuario) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login — login com e-mail e senha
router.post('/login', async (req, res, next) => {
  try {
    const { senha } = req.body;
    const email = normalizarEmail(req.body.email);
    if (!email || typeof senha !== 'string' || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha' });
    }
    const usuario = await User.findOne({ email });
    if (!usuario || !usuario.senhaHash) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
    }
    const ok = await bcrypt.compare(senha, usuario.senhaHash);
    if (!ok) return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
    res.json({ token: gerarToken(usuario), usuario: usuarioPublico(usuario) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/google — login/cadastro com conta Google
// Recebe o credential (JWT) emitido pelo Google Identity Services no front-end
router.post('/google', async (req, res, next) => {
  try {
    const { credential } = req.body;
    if (typeof credential !== 'string' || !credential) return res.status(400).json({ erro: 'Credencial do Google ausente' });
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({ erro: 'Login com Google não configurado no servidor' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    }).catch(() => null);
    const payload = ticket?.getPayload();
    if (!payload?.sub || !payload.email || !payload.email_verified) {
      return res.status(401).json({ erro: 'Não foi possível validar o login com Google' });
    }

    const email = normalizarEmail(payload.email);
    let usuario = await User.findOne({ googleId: payload.sub });
    if (!usuario) usuario = await User.findOne({ email });
    if (!usuario) {
      usuario = await User.create({
        nome: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        avatar: payload.picture,
      });
    } else if (usuario.googleId && usuario.googleId !== payload.sub) {
      return res.status(409).json({ erro: 'Este e-mail está vinculado a outra conta do Google.' });
    } else if (!usuario.googleId) {
      if (!email.endsWith('@gmail.com') && !payload.hd) {
        return res.status(409).json({ erro: 'Já existe uma conta com esse e-mail. Entre usando sua senha.' });
      }
      // Conta criada por e-mail/senha: vincula o Google
      usuario.googleId = payload.sub;
      usuario.avatar = usuario.avatar || payload.picture;
      await usuario.save();
    }

    res.json({ token: gerarToken(usuario), usuario: usuarioPublico(usuario) });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me — dados do usuário logado
router.get('/me', autenticar, (req, res) => {
  res.json({ usuario: usuarioPublico(req.usuario) });
});

export default router;

export function validarSenha(senha) {
  if (typeof senha !== 'string' || senha.length < 6 || Buffer.byteLength(senha) > 72) {
    throw erroEntrada('A senha deve ter pelo menos 6 caracteres e no máximo 72 bytes.');
  }
}
