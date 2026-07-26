import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Estado do script compartilhado entre todas as instâncias — evita carregamentos duplos
let scriptEstado = 'ocioso'; // 'ocioso' | 'carregando' | 'pronto' | 'erro'
const filaCallbacks = [];

function garantirScript(aoCarregar, aoErrar) {
  if (scriptEstado === 'pronto') { aoCarregar(); return; }
  if (scriptEstado === 'erro')   { aoErrar();   return; }

  filaCallbacks.push({ aoCarregar, aoErrar });
  if (scriptEstado === 'carregando') return; // já em andamento — apenas enfileira

  scriptEstado = 'carregando';
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.async = true;
  s.onload  = () => { scriptEstado = 'pronto'; filaCallbacks.splice(0).forEach(cb => cb.aoCarregar()); };
  s.onerror = () => { scriptEstado = 'erro';   filaCallbacks.splice(0).forEach(cb => cb.aoErrar()); };
  document.head.appendChild(s);
}

export default function BotaoGoogle({ aoFalhar }) {
  const alvo     = useRef(null);
  const cbRef    = useRef(null); // sempre aponta para o callback mais recente sem re-executar o efeito
  const { entrar } = useAuth();
  const navegar  = useNavigate();

  const [carregando,  setCarregando]  = useState(true);
  const [indisponivel, setIndisponivel] = useState(!CLIENT_ID);

  // Mantém o callback atualizado via ref — resolve stale closures sem precisar
  // de entrar/aoFalhar nas dependências do useEffect
  cbRef.current = async (resposta) => {
    try {
      const dados = await api.post('/auth/google', { credential: resposta.credential });
      entrar(dados.token, dados.usuario);
      navegar('/app', { replace: true });
    } catch (err) {
      aoFalhar?.(err.message || 'Não foi possível fazer login com o Google. Tente novamente.');
    }
  };

  useEffect(() => {
    if (!CLIENT_ID) return;

    garantirScript(
      () => {
        // Aguarda o layout para obter a largura real do container
        setTimeout(() => {
          if (!alvo.current) return;
          const temaEscuro = document.documentElement.dataset.tema === 'escuro';
          const largura = alvo.current.offsetWidth || 360;

          window.google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: (r) => cbRef.current(r),
          });
          window.google.accounts.id.renderButton(alvo.current, {
            theme: temaEscuro ? 'filled_black' : 'outline',
            size: 'large',
            width: largura,
            text: 'continue_with',
            locale: 'pt-BR',
          });
          setCarregando(false);
        }, 0);
      },
      () => setIndisponivel(true),
    );
  }, []); // executa apenas uma vez — callback sempre atualizado via cbRef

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
      {carregando && <div className="auth-google-skeleton" aria-hidden="true" />}
      <div
        ref={alvo}
        style={{ display: carregando ? 'none' : 'flex', justifyContent: 'center' }}
      />
    </div>
  );
}
