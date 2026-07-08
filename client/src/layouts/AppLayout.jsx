import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { iniciais } from '../utils/formato.js';
import Icone from '../components/Icones.jsx';
import BotaoTema from '../components/BotaoTema.jsx';
import '../styles/app.css';

const ITENS = [
  { para: '/app', icone: 'painel', rotulo: 'Visão geral', exato: true },
  { para: '/app/transacoes', icone: 'transacoes', rotulo: 'Transações' },
  { para: '/app/metas', icone: 'alvo', rotulo: 'Metas' },
  { para: '/app/assistente', icone: 'faisca', rotulo: 'Assistente IA' },
  { para: '/app/perfil', icone: 'usuario', rotulo: 'Perfil' },
];

export default function AppLayout() {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();

  return (
    <div className="app-shell">
      <aside className="app-side">
        <Link to="/" className="app-brand">
          <span className="lp-logo" style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#12b981,#0a7a54)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15 }}>S</span>
          Smart Finance
        </Link>
        <nav className="app-navcol">
          {ITENS.map((item) => (
            <NavLink
              key={item.para}
              to={item.para}
              end={item.exato}
              className={({ isActive }) => 'app-nitem' + (isActive ? ' on' : '')}
            >
              <span className="app-nic"><Icone nome={item.icone} tam={17} /></span>
              {item.rotulo}
            </NavLink>
          ))}
        </nav>
        <button className="app-nitem app-voltar" onClick={sair}>
          <span className="app-nic"><Icone nome="sair" tam={17} /></span>
          Sair
        </button>
        <div className="app-iacard">
          <div style={{ color: 'var(--em-escuro)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icone nome="faisca" tam={14} /> Assistente Fin
          </div>
          <div className="mut" style={{ margin: '6px 0 12px', lineHeight: 1.5 }}>
            Tire dúvidas, peça simulações e dicas sobre o seu dinheiro.
          </div>
          <button className="btn btn-primario btn-pq" style={{ width: '100%' }} onClick={() => navegar('/app/assistente')}>
            Conversar
          </button>
        </div>
      </aside>

      <main className="app-main">
        <header className="app-topo" style={{ marginBottom: 4 }}>
          <div />
          <div className="app-topo-dir">
            <BotaoTema />
            <Link className="app-avatar" to="/app/perfil" title="Meu perfil" style={{ textDecoration: 'none' }}>
              {usuario?.avatar ? <img src={usuario.avatar} alt={usuario.nome} referrerPolicy="no-referrer" /> : iniciais(usuario?.nome)}
            </Link>
            <Link className="app-sair" to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Icone nome="voltar" tam={13} /> Voltar ao site
            </Link>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
