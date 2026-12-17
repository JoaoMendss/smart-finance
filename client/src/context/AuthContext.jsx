import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroSessao, setErroSessao] = useState('');

  const restaurarSessao = useCallback(() => {
    const token = localStorage.getItem('sf_token');
    setErroSessao('');
    if (!token) {
      setCarregando(false);
      return;
    }
    setCarregando(true);
    api
      .get('/auth/me')
      .then((d) => { if (localStorage.getItem('sf_token') === token) setUsuario(d.usuario); })
      .catch((e) => {
        if (localStorage.getItem('sf_token') === token) setErroSessao(e.message);
      })
      .finally(() => setCarregando(false));
  }, []);
  useEffect(restaurarSessao, [restaurarSessao]);

  // useCallback garante referências estáveis — evita disparar efeitos colaterais
  // em componentes que dependem dessas funções (ex.: BotaoGoogle)
  const entrar = useCallback((token, dadosUsuario) => {
    localStorage.setItem('sf_token', token);
    setErroSessao('');
    setUsuario(dadosUsuario);
  }, []);

  const sair = useCallback(() => {
    localStorage.removeItem('sf_token');
    setErroSessao('');
    setUsuario(null);
  }, []);

  // Atualiza dados do usuário no contexto (ex.: após editar o perfil)
  const atualizarUsuario = useCallback((dados) => {
    setUsuario((atual) => ({ ...atual, ...dados }));
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, carregando, erroSessao, restaurarSessao, entrar, sair, atualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
