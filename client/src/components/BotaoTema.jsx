import Icone from './Icones.jsx';
import { useTema } from '../utils/tema.js';

// Alterna entre tema claro e escuro
export default function BotaoTema() {
  const [tema, alternar] = useTema();
  return (
    <button
      className="btn-tema"
      onClick={alternar}
      title={tema === 'claro' ? 'Ativar modo escuro' : 'Ativar modo claro'}
      aria-label={tema === 'claro' ? 'Ativar modo escuro' : 'Ativar modo claro'}
    >
      <Icone nome={tema === 'claro' ? 'lua' : 'sol'} tam={16} />
    </button>
  );
}
