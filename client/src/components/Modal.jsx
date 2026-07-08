import { useEffect } from 'react';

export default function Modal({ titulo, aoFechar, largura, children }) {
  useEffect(() => {
    function aoTeclar(e) {
      if (e.key === 'Escape') aoFechar();
    }
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [aoFechar]);

  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className="modal" role="dialog" aria-modal="true" style={largura ? { maxWidth: largura } : undefined}>
        <div className="modal-cabecalho">
          <h2 className="modal-titulo">{titulo}</h2>
          <button className="modal-fechar" onClick={aoFechar} aria-label="Fechar">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
