import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  // Ao abrir o app, tenta restaurar a sessão salva
  useEffect(() => {
    const token = localStorage.getItem('sf_token');
    if (!token) {
      setCarregando(false);
      return;
    }
    api
      .get('/auth/me')
      .then((d) => setUsuario(d.usuario))
      .catch(() => localStorage.removeItem('sf_token'))
      .finally(() => setCarregando(false));
  }, []);

  function entrar(token, dadosUsuario) {
    localStorage.setItem('sf_token', token);
    setUsuario(dadosUsuario);
  }

  function sair() {
    localStorage.removeItem('sf_token');
    setUsuario(null);
  }

  // Atualiza dados do usuário no contexto (ex.: após editar o perfil)
  function atualizarUsuario(dados) {
    setUsuario((atual) => ({ ...atual, ...dados }));
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, entrar, sair, atualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
