import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
let carregamento;

function carregarGoogle() {
  if (!carregamento) {
    carregamento = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = () => {
        const google = window.google?.accounts?.id;
        if (google) resolve(google);
        else reject(new Error('Serviço de login indisponível.'));
      };
      script.onerror = () => reject(new Error('Serviço de login indisponível.'));
      document.head.appendChild(script);
    }).catch((erro) => {
      carregamento = undefined;
      throw erro;
    });
  }
  return carregamento;
}

export default function BotaoGoogle({ aoFalhar }) {
  const alvo = useRef(null);
  const callback = useRef(null);
  const { entrar } = useAuth();
  const navegar = useNavigate();
  const [indisponivel, setIndisponivel] = useState(!CLIENT_ID);
  const [processando, setProcessando] = useState(false);

  callback.current = async ({ credential }) => {
    setProcessando(true);
    aoFalhar('');
    try {
      const dados = await api.post('/auth/google', { credential });
      entrar(dados.token, dados.usuario);
      navegar('/app', { replace: true });
    } catch (err) {
      setProcessando(false);
      aoFalhar(err.message);
    }
  };

  useEffect(() => {
    if (!CLIENT_ID) return;
    let ativo = true;
    carregarGoogle().then((google) => {
      if (!ativo || !alvo.current) return;
      google.initialize({ client_id: CLIENT_ID, callback: (resposta) => callback.current(resposta) });
      google.renderButton(alvo.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        locale: 'pt-BR',
        width: Math.min(alvo.current.offsetWidth, 400),
      });
    }).catch(() => {
      if (ativo) setIndisponivel(true);
    });
    return () => { ativo = false; };
  }, []);

  if (indisponivel) {
    return (
      <div className="auth-google-aviso">
        Login com Google não disponível no momento.<br />
        Use e-mail e senha para continuar.
      </div>
    );
  }

  return (
    <div className="auth-google-wrap" aria-busy={processando}>
      <div className="auth-google-botao" ref={alvo} hidden={processando} />
      {processando && <div className="auth-google-aviso" role="status">Validando login com Google…</div>}
    </div>
  );
}
