import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { iniciais } from '../utils/formato.js';
import '../styles/app.css';

const ITENS = [
  { para: '/app', icone: '◧', rotulo: 'Visão geral', exato: true },
  { para: '/app/transacoes', icone: '⇄', rotulo: 'Transações' },
  { para: '/app/metas', icone: '◎', rotulo: 'Metas' },
  { para: '/app/assistente', icone: '✦', rotulo: 'Assistente IA' },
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
              <span className="app-nic">{item.icone}</span>
              {item.rotulo}
            </NavLink>
          ))}
        </nav>
        <div className="app-iacard">
          <div style={{ color: 'var(--em-escuro)', fontWeight: 600 }}>✦ Assistente Fin</div>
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
            <div className="app-avatar" title={usuario?.nome}>
              {usuario?.avatar ? <img src={usuario.avatar} alt={usuario.nome} referrerPolicy="no-referrer" /> : iniciais(usuario?.nome)}
            </div>
            <button className="app-sair" onClick={sair}>Sair</button>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
