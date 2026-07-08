import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import { autenticar, gerarToken } from '../middleware/auth.js';

const router = Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Preencha nome, e-mail e senha' });
    }
    if (senha.length < 6) {
      return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres' });
    }
    const existente = await User.findOne({ email: email.toLowerCase() });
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
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha' });
    }
    const usuario = await User.findOne({ email: email.toLowerCase() });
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
    if (!credential) return res.status(400).json({ erro: 'Credencial do Google ausente' });
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({ erro: 'Login com Google não configurado no servidor' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    let usuario = await User.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email }] });
    if (!usuario) {
      usuario = await User.create({
        nome: payload.name,
        email: payload.email,
        googleId: payload.sub,
        avatar: payload.picture,
      });
    } else if (!usuario.googleId) {
      // Conta criada por e-mail/senha: vincula o Google
      usuario.googleId = payload.sub;
      usuario.avatar = usuario.avatar || payload.picture;
      await usuario.save();
    }

    res.json({ token: gerarToken(usuario), usuario: usuarioPublico(usuario) });
  } catch (err) {
    err.status = 401;
    err.message = 'Não foi possível validar o login com Google';
    next(err);
  }
});

// GET /api/auth/me — dados do usuário logado
router.get('/me', autenticar, (req, res) => {
  res.json({ usuario: usuarioPublico(req.usuario) });
});

export default router;
