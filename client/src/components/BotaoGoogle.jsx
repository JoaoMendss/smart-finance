import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Botão "Entrar com o Google" usando o Google Identity Services
export default function BotaoGoogle({ aoFalhar }) {
  const alvo = useRef(null);
  const { entrar } = useAuth();
  const [indisponivel, setIndisponivel] = useState(!CLIENT_ID);

  useEffect(() => {
    if (!CLIENT_ID) return;

    function renderizar() {
      if (!window.google?.accounts?.id || !alvo.current) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async (resposta) => {
          try {
            const dados = await api.post('/auth/google', { credential: resposta.credential });
            entrar(dados.token, dados.usuario);
          } catch (err) {
            aoFalhar?.(err.message);
          }
        },
      });
      window.google.accounts.id.renderButton(alvo.current, {
        theme: 'outline',
        size: 'large',
        width: 400,
        text: 'continue_with',
        locale: 'pt-BR',
      });
    }

    if (window.google?.accounts?.id) {
      renderizar();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = renderizar;
    script.onerror = () => setIndisponivel(true);
    document.head.appendChild(script);
  }, [entrar, aoFalhar]);

  if (indisponivel) {
    return (
      <div className="auth-google-aviso">
        Login com Google ainda não configurado.<br />
        Use e-mail e senha ou configure o VITE_GOOGLE_CLIENT_ID.
      </div>
    );
  }

  return <div ref={alvo} style={{ display: 'flex', justifyContent: 'center' }} />;
}
