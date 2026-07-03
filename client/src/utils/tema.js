import { useEffect, useState } from 'react';

const CHAVE = 'sf_tema';

export function temaInicial() {
  const salvo = localStorage.getItem(CHAVE);
  if (salvo === 'claro' || salvo === 'escuro') return salvo;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
}

export function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
}

export function useTema() {
  const [tema, setTema] = useState(temaInicial);

  useEffect(() => {
    aplicarTema(tema);
    localStorage.setItem(CHAVE, tema);
  }, [tema]);

  const alternar = () => setTema((t) => (t === 'claro' ? 'escuro' : 'claro'));
  return [tema, alternar];
}
