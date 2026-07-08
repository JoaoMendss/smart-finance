import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ erro: 'Não autenticado' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // Mantém o senhaHash no documento para rotas que validam a senha (perfil);
    // ele nunca é enviado ao cliente — as respostas usam usuarioPublico()
    const usuario = await User.findById(payload.id);
    if (!usuario) return res.status(401).json({ erro: 'Usuário não encontrado' });
    req.usuario = usuario;
    next();
  } catch {
    return res.status(401).json({ erro: 'Sessão expirada, faça login novamente' });
  }
}

export function gerarToken(usuario) {
  return jwt.sign({ id: usuario._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}
