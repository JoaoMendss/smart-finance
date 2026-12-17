import { useEffect, useId, useRef } from 'react';

export default function Modal({ titulo, aoFechar, largura, children }) {
  const tituloId = useId();
  const caixa = useRef(null);
  const fechar = useRef(aoFechar);
  fechar.current = aoFechar;

  useEffect(() => {
    const anterior = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!caixa.current.contains(anterior)) caixa.current.focus();
    function aoTeclar(e) {
      if (e.key === 'Escape') fechar.current();
      if (e.key !== 'Tab') return;
      const opcoes = [...caixa.current.querySelectorAll('button, input, select, textarea, a[href], [tabindex]')]
        .filter((el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
      const primeiro = opcoes[0];
      const ultimo = opcoes.at(-1);
      if (e.shiftKey && (document.activeElement === primeiro || document.activeElement === caixa.current)) {
        e.preventDefault();
        ultimo?.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro?.focus();
      }
    }
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.body.style.overflow = overflow;
      if (anterior?.isConnected) anterior.focus();
    };
  }, []);

  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div ref={caixa} className="modal" role="dialog" aria-modal="true" aria-labelledby={tituloId} tabIndex={-1} style={largura ? { maxWidth: largura } : undefined}>
        <div className="modal-cabecalho">
          <h2 id={tituloId} className="modal-titulo">{titulo}</h2>
          <button type="button" className="modal-fechar" onClick={aoFechar} aria-label="Fechar">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
