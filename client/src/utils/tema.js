import { useEffect, useState } from 'react';

const CHAVE = 'sf_tema';

export function temaInicial() {
  return document.documentElement.dataset.tema || 'claro';
}

function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
}

export function useTema() {
  const [tema, setTema] = useState(temaInicial);

  useEffect(() => {
    aplicarTema(tema);
    try { localStorage.setItem(CHAVE, tema); } catch {}
  }, [tema]);

  const alternar = () => setTema((t) => (t === 'claro' ? 'escuro' : 'claro'));
  return [tema, alternar];
}
