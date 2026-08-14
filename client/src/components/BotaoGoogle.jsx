import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

let scriptEstado = 'ocioso';
const filaCallbacks = [];

function garantirScript(aoCarregar, aoErrar) {
  if (scriptEstado === 'pronto') { aoCarregar(); return; }
  if (scriptEstado === 'erro')   { aoErrar();   return; }
  filaCallbacks.push({ aoCarregar, aoErrar });
  if (scriptEstado === 'carregando') return;
  scriptEstado = 'carregando';
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.async = true;
  s.onload  = () => { scriptEstado = 'pronto'; filaCallbacks.splice(0).forEach(cb => cb.aoCarregar()); };
  s.onerror = () => { scriptEstado = 'erro';   filaCallbacks.splice(0).forEach(cb => cb.aoErrar()); };
  document.head.appendChild(s);
}

const IconeGoogle = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.64 9.2045c0-.638-.0573-1.252-.1636-1.8409H9v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9086c1.7018-1.5668 2.6836-3.874 2.6836-6.6149z" fill="#4285F4"/>
    <path d="M9 18c2.43 0 4.4673-.8059 5.9564-2.1818l-2.9086-2.2581c-.8055.54-1.8368.859-3.0477.859-2.3436 0-4.3282-1.5836-5.036-3.7104H.9574v2.3318C2.4382 15.9832 5.4818 18 9 18z" fill="#34A853"/>
    <path d="M3.964 10.71c-.18-.54-.2822-1.1168-.2822-1.71s.1023-1.17.2822-1.71V4.9582H.9574C.3477 6.173 0 7.5482 0 9s.3477 2.827.9574 4.0418L3.964 10.71z" fill="#FBBC05"/>
    <path d="M9 3.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5813-2.5814C13.4632.8918 11.4259 0 9 0 5.4818 0 2.4382 2.0168.9574 4.9582L3.964 7.29C4.6718 5.1632 6.6564 3.5795 9 3.5795z" fill="#EA4335"/>
  </svg>
);

const ALTURA = 46;

export default function BotaoGoogle({ aoFalhar }) {
  const containerRef = useRef(null);
  const alvo         = useRef(null);
  const cbRef        = useRef(null);
  const { entrar }   = useAuth();
  const navegar      = useNavigate();

  const [pronto,       setPronto]       = useState(false);
  const [processando,  setProcessando]  = useState(false);
  const [indisponivel, setIndisponivel] = useState(!CLIENT_ID);

  cbRef.current = async (resposta) => {
    setProcessando(true);
    try {
      const dados = await api.post('/auth/google', { credential: resposta.credential });
      entrar(dados.token, dados.usuario);
      navegar('/app', { replace: true });
    } catch (err) {
      setProcessando(false);
      aoFalhar?.(err.message || 'Não foi possível fazer login com o Google. Tente novamente.');
    }
  };

  useEffect(() => {
    if (!CLIENT_ID) return;
    garantirScript(
      () => {
        setTimeout(() => {
          if (!alvo.current || !containerRef.current) return;
          window.google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: (r) => cbRef.current(r),
          });
          window.google.accounts.id.renderButton(alvo.current, {
            theme: 'outline',
            size: 'large',
            width: containerRef.current.offsetWidth || 400,
          });
          setPronto(true);
        }, 0);
      },
      () => setIndisponivel(true),
    );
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
    <div className="auth-google-wrap">
      {/*
        Ambas as camadas são position:absolute dentro do container (height fixo).
        .btn-google-real fica no z-index mais alto e recebe os cliques diretamente
        — sem pointer-events fallthrough que navegadores tratam diferente.
      */}
      <div ref={containerRef} className="btn-google-container">
        {/* Camada visual — abaixo, não recebe cliques */}
        <div className="btn-google" aria-hidden="true">
          {processando ? <span className="btn-google-spinner" /> : <IconeGoogle />}
          <span>{processando ? 'Aguardando Google…' : 'Continuar com Google'}</span>
        </div>

        {/* Botão real do Google — acima, transparente, diretamente clicável */}
        <div
          ref={alvo}
          className="btn-google-real"
          style={{ pointerEvents: (!pronto || processando) ? 'none' : 'auto' }}
        />
      </div>
    </div>
  );
}
