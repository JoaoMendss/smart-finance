import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Landing from './pages/Landing.jsx';
import Autenticacao from './pages/Autenticacao.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Transacoes from './pages/Transacoes.jsx';
import Metas from './pages/Metas.jsx';
import Assistente from './pages/Assistente.jsx';
import Perfil from './pages/Perfil.jsx';

function RotaProtegida({ children }) {
  const { usuario, carregando, erroSessao, restaurarSessao } = useAuth();
  if (carregando) return <div className="centro-pagina"><span className="girando" /></div>;
  if (erroSessao) return (
    <div className="vazio">
      <p>{erroSessao}</p>
      <button className="btn btn-fantasma" onClick={restaurarSessao}>Tentar novamente</button>
      <Link className="btn btn-fantasma" to="/entrar">Voltar ao login</Link>
    </div>
  );
  if (!usuario) return <Navigate to="/entrar" replace />;
  return children;
}

export default function App() {
  const { usuario } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/entrar" element={usuario ? <Navigate to="/app" replace /> : <Autenticacao modo="entrar" key="entrar" />} />
      <Route path="/cadastro" element={usuario ? <Navigate to="/app" replace /> : <Autenticacao modo="cadastro" key="cadastro" />} />

      <Route
        path="/app"
        element={
          <RotaProtegida>
            <AppLayout />
          </RotaProtegida>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="transacoes" element={<Transacoes />} />
        <Route path="metas" element={<Metas />} />
        <Route path="assistente" element={<Assistente />} />
        <Route path="perfil" element={<Perfil />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
