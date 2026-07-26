// Biblioteca de ícones SVG do Smart Finance (traço, herda a cor do texto)

const CAMINHOS = {
  // Navegação
  painel: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  transacoes: (
    <>
      <path d="M7 4 3 8l4 4" />
      <path d="M3 8h18" />
      <path d="m17 20 4-4-4-4" />
      <path d="M21 16H3" />
    </>
  ),
  alvo: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  faisca: (
    <path d="M12 3l1.9 5.7a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.7a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
  ),

  // Visibilidade de senha
  olho: (
    <>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  olhooff: (
    <>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12A3 3 0 0 1 9.88 9.88" />
      <path d="M1 1l22 22" />
    </>
  ),

  // Ações e interface
  voltar: (
    <>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </>
  ),
  sol: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  lua: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  baixar: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
      <path d="M12 15V3" />
    </>
  ),
  subir: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 8 5-5 5 5" />
      <path d="M12 3v12" />
    </>
  ),
  editar: <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />,
  excluir: (
    <>
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  alerta: (
    <>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  recibo: (
    <>
      <path d="M4 2v20l2-1.2L8 22l2-1.2L12 22l2-1.2L16 22l2-1.2L20 22V2l-2 1.2L16 2l-2 1.2L12 2l-2 1.2L8 2 6 3.2 4 2z" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </>
  ),
  check: <path d="m4 12.5 5.5 5.5L20 7" />,
  sair: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
  arquivo: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" />
      <path d="M14 2v6h6" />
    </>
  ),
  repetir: (
    <>
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v1a4 4 0 0 1-4 4H3" />
    </>
  ),
  usuario: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-3.9 3.6-7 8-7s8 3.1 8 7" />
    </>
  ),
  cadeado: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  carteira: (
    <>
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4h-4z" />
    </>
  ),

  // Categorias de transação
  alimentacao: (
    <>
      <path d="M4 2v8a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M20 15V2a5 5 0 0 0-4 5v6a2 2 0 0 0 2 2h2zm0 0v7" />
    </>
  ),
  casa: (
    <>
      <path d="m3 9.5 9-7 9 7V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5z" />
      <path d="M9 22v-9h6v9" />
    </>
  ),
  carro: (
    <>
      <path d="M4 16.5V12l2.3-5.2A1.5 1.5 0 0 1 7.7 6h8.6a1.5 1.5 0 0 1 1.4.8L20 12v4.5" />
      <path d="M4 12h16" />
      <circle cx="7.5" cy="16.5" r="1.8" />
      <circle cx="16.5" cy="16.5" r="1.8" />
      <path d="M9.3 16.5h5.4" />
    </>
  ),
  coracao: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21.2l7.7-7.8 1.1-1a5.5 5.5 0 0 0 0-7.8z" />
  ),
  livro: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z" />
    </>
  ),
  controle: (
    <>
      <rect x="2" y="7" width="20" height="11" rx="5.5" />
      <path d="M7 12.5h4M9 10.5v4" />
      <path d="M15.5 11h.01M18 13.5h.01" />
    </>
  ),
  sacola: (
    <>
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4H6z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </>
  ),
  tela: (
    <>
      <rect x="2" y="7" width="20" height="13" rx="2" />
      <path d="m17 2-5 5-5-5" />
    </>
  ),
  maleta: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </>
  ),
  notebook: (
    <>
      <path d="M5 16V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10" />
      <path d="M2 16h20l-1.5 3.2a2 2 0 0 1-1.8 1.3H5.3a2 2 0 0 1-1.8-1.3L2 16z" />
    </>
  ),
  grafico: (
    <>
      <path d="m22 7-8.5 8.5-5-5L2 17" />
      <path d="M16 7h6v6" />
    </>
  ),
  etiqueta: (
    <>
      <path d="M12 2H2v10l9.3 9.3a1.9 1.9 0 0 0 2.7 0l7-7a1.9 1.9 0 0 0 0-2.7L12 2z" />
      <circle cx="7" cy="7" r="1" />
    </>
  ),

  // Ícones extras para metas
  aviao: (
    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
  ),
  escudo: <path d="M12 22s8-3.5 8-10V5.5L12 2 4 5.5V12c0 6.5 8 10 8 10z" />,
  formatura: (
    <>
      <path d="M22 10 12 5 2 10l10 5 10-5z" />
      <path d="M6 12.5V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" />
      <path d="M22 10v5" />
    </>
  ),
  presente: (
    <>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
      <path d="M12 8a3 3 0 1 0-3-3c0 1.5 1.4 3 3 3zm0 0a3 3 0 1 1 3-3c0 1.5-1.4 3-3 3z" />
    </>
  ),
  musica: (
    <>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </>
  ),
  poupanca: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6.5v11" />
      <path d="M15 9c0-1.1-1.3-2-3-2s-3 .9-3 2 1 1.7 3 2 3 1 3 2.1-1.3 2-3 2-3-.9-3-2" />
    </>
  ),
};

export default function Icone({ nome, tam = 18, grosso = 1.8, ...props }) {
  return (
    <svg
      width={tam}
      height={tam}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={grosso}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {CAMINHOS[nome] || CAMINHOS.etiqueta}
    </svg>
  );
}

// Categoria de transação → nome do ícone
export const ICONE_CATEGORIA = {
  'Alimentação': 'alimentacao',
  'Moradia': 'casa',
  'Transporte': 'carro',
  'Saúde': 'coracao',
  'Educação': 'livro',
  'Lazer': 'controle',
  'Compras': 'sacola',
  'Assinaturas': 'tela',
  'Salário': 'maleta',
  'Freelance': 'notebook',
  'Investimentos': 'grafico',
  'Outros': 'etiqueta',
};

// Opções de ícone para metas
export const ICONES_META = [
  'alvo', 'aviao', 'casa', 'carro', 'escudo', 'formatura',
  'notebook', 'presente', 'musica', 'coracao', 'sacola', 'poupanca',
];

// Compatibilidade: metas antigas salvas com emoji
const EMOJI_PARA_ICONE = {
  '🎯': 'alvo', '🛫': 'aviao', '✈️': 'aviao', '🏠': 'casa', '🚗': 'carro',
  '🛟': 'escudo', '🎓': 'formatura', '💻': 'notebook', '💍': 'presente',
  '🏖️': 'sol', '🐾': 'coracao', '🎸': 'musica', '💰': 'poupanca',
};

export function iconeMeta(valor) {
  if (CAMINHOS[valor]) return valor;
  return EMOJI_PARA_ICONE[valor] || 'alvo';
}
