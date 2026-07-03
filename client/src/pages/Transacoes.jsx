import { useEffect, useState, useCallback } from 'react';
import { api } from '../api.js';
import { moeda, dataCompleta, mesAtualISO } from '../utils/formato.js';
import FormTransacao from '../components/FormTransacao.jsx';

const ICONES_CATEGORIA = {
  'Alimentação': '🍽️', 'Moradia': '🏠', 'Transporte': '🚗', 'Saúde': '💊',
  'Educação': '📚', 'Lazer': '🎮', 'Compras': '🛍️', 'Assinaturas': '📺',
  'Salário': '💼', 'Freelance': '💻', 'Investimentos': '📈', 'Outros': '📌',
};

export default function Transacoes() {
  const [transacoes, setTransacoes] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [mes, setMes] = useState(mesAtualISO());
  const [tipo, setTipo] = useState('');
  const [categoria, setCategoria] = useState('');
  const [busca, setBusca] = useState('');
  const [editando, setEditando] = useState(null); // null | 'nova' | objeto transação
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    const params = new URLSearchParams();
    if (mes) params.set('mes', mes);
    if (tipo) params.set('tipo', tipo);
    if (categoria) params.set('categoria', categoria);
    if (busca) params.set('busca', busca);
    api
      .get('/transactions?' + params.toString())
      .then((d) => setTransacoes(d.transacoes))
      .catch((e) => setErro(e.message));
  }, [mes, tipo, categoria, busca]);

  useEffect(() => {
    const t = setTimeout(carregar, busca ? 300 : 0);
    return () => clearTimeout(t);
  }, [carregar, busca]);

  useEffect(() => {
    api.get('/transactions/categorias').then((d) => setCategorias(d.categorias)).catch(() => {});
  }, []);

  async function excluir(t) {
    if (!window.confirm(`Excluir "${t.descricao}" (${moeda(t.valor)})?`)) return;
    try {
      await api.delete(`/transactions/${t._id}`);
      carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  const totalReceitas = (transacoes || []).filter((t) => t.tipo === 'receita').reduce((a, t) => a + t.valor, 0);
  const totalDespesas = (transacoes || []).filter((t) => t.tipo === 'despesa').reduce((a, t) => a + t.valor, 0);

  return (
    <div>
      <div className="app-topo">
        <div>
          <h1 className="app-h1">Transações</h1>
          <div className="dim" style={{ fontSize: 13, marginTop: 3 }}>Registre e acompanhe suas receitas e despesas</div>
        </div>
        <button className="btn btn-primario btn-pq" onClick={() => setEditando('nova')}>+ Nova transação</button>
      </div>

      <div className="filtros">
        <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Todos os tipos</option>
          <option value="receita">Receitas</option>
          <option value="despesa">Despesas</option>
        </select>
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <option value="">Todas as categorias</option>
          {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input
          type="search" placeholder="Buscar descrição..." value={busca}
          onChange={(e) => setBusca(e.target.value)} style={{ flex: 1, minWidth: 160 }}
        />
      </div>

      {erro && <div className="erro-msg" style={{ marginTop: 16 }}>{erro}</div>}

      <div className="bgrid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginTop: 16 }}>
        <div className="card bcard"><div className="blab">Receitas no período</div><div className="bval em">{moeda(totalReceitas)}</div></div>
        <div className="card bcard"><div className="blab">Despesas no período</div><div className="bval neg">{moeda(totalDespesas)}</div></div>
        <div className="card bcard"><div className="blab">Saldo do período</div><div className={'bval ' + (totalReceitas - totalDespesas >= 0 ? '' : 'neg')}>{moeda(totalReceitas - totalDespesas)}</div></div>
      </div>

      <div className="card pad" style={{ marginTop: 14 }}>
        {!transacoes ? (
          <div className="centro-pagina" style={{ minHeight: 160 }}><span className="girando" /></div>
        ) : transacoes.length === 0 ? (
          <div className="vazio">
            <div className="vazio-ic">🧾</div>
            Nenhuma transação encontrada com esses filtros.
          </div>
        ) : (
          transacoes.map((t) => (
            <div className="trow" key={t._id}>
              <div className="tic">{ICONES_CATEGORIA[t.categoria] || '📌'}</div>
              <div className="tbody">
                <div className="tname">{t.descricao}</div>
                <div className="tcat">{t.categoria} · {dataCompleta(t.data)}</div>
              </div>
              <div className="trans-acoes">
                <button className="btn-icone" title="Editar" onClick={() => setEditando(t)}>✎</button>
                <button className="btn-icone" title="Excluir" onClick={() => excluir(t)}>🗑</button>
              </div>
              <div className={'tamt ' + (t.tipo === 'receita' ? 'em' : 'mut')}>
                {t.tipo === 'receita' ? '+' : '−'}{moeda(t.valor)}
              </div>
            </div>
          ))
        )}
      </div>

      {editando && (
        <FormTransacao
          transacao={editando === 'nova' ? null : editando}
          aoFechar={() => setEditando(null)}
          aoSalvar={() => { setEditando(null); carregar(); }}
        />
      )}
    </div>
  );
}
