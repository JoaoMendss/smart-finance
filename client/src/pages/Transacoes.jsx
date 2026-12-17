import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { moeda, dataCompleta, mesAtualISO } from '../utils/formato.js';
import FormTransacao from '../components/FormTransacao.jsx';
import ImportarExtrato from '../components/ImportarExtrato.jsx';
import Icone, { ICONE_CATEGORIA } from '../components/Icones.jsx';

export default function Transacoes() {
  const [params, setParams] = useSearchParams();
  const [transacoes, setTransacoes] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [mes, setMes] = useState(mesAtualISO());
  const [tipo, setTipo] = useState('');
  const [categoria, setCategoria] = useState(params.get('categoria') || '');
  const [busca, setBusca] = useState('');
  const [editando, setEditando] = useState(null); // null | 'nova' | objeto transação
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [importando, setImportando] = useState(false);
  const [versao, setVersao] = useState(0);

  const carregar = useCallback(() => setVersao((v) => v + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (mes) params.set('mes', mes);
    if (tipo) params.set('tipo', tipo);
    if (categoria) params.set('categoria', categoria);
    if (busca) params.set('busca', busca);
    const t = setTimeout(() => {
      setErro('');
      api.get('/transactions?' + params.toString(), { signal: controller.signal })
        .then((d) => setTransacoes(d.transacoes))
        .catch((e) => { if (e.name !== 'AbortError') setErro(e.message); });
    }, busca ? 300 : 0);
    return () => { clearTimeout(t); controller.abort(); };
  }, [mes, tipo, categoria, busca, versao]);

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

  async function exportar() {
    setErro('');
    try {
      const blob = await api.baixar('/transactions/exportar');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'smart-finance-extrato.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (e) {
      setErro(e.message);
    }
  }

  function fecharImportacao() {
    setImportando(false);
    if (params.has('importar')) {
      const atual = new URLSearchParams(params);
      atual.delete('importar');
      setParams(atual, { replace: true });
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
        <div className="linha-flex" style={{ flexWrap: 'wrap' }}>
          <button className="btn btn-fantasma btn-pq" onClick={() => setImportando(true)} title="Importar extrato do banco (CSV)">
            <Icone nome="subir" tam={14} /> Importar
          </button>
          <button className="btn btn-fantasma btn-pq" onClick={exportar} title="Baixar todas as transações em CSV">
            <Icone nome="baixar" tam={14} /> Exportar
          </button>
          <button className="btn btn-primario btn-pq" onClick={() => setEditando('nova')}>+ Nova transação</button>
        </div>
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
      {aviso && <div className="aviso-msg" style={{ marginTop: 16 }}>{aviso}</div>}

      <div className="bgrid trans-totais" style={{ marginTop: 16 }}>
        <div className="card bcard"><div className="blab">Receitas no período</div><div className="bval em">{moeda(totalReceitas)}</div></div>
        <div className="card bcard"><div className="blab">Despesas no período</div><div className="bval neg">{moeda(totalDespesas)}</div></div>
        <div className="card bcard"><div className="blab">Saldo do período</div><div className={'bval ' + (totalReceitas - totalDespesas >= 0 ? '' : 'neg')}>{moeda(totalReceitas - totalDespesas)}</div></div>
      </div>

      <div className="card pad" style={{ marginTop: 14 }}>
        {!transacoes ? (
          erro ? <button className="btn btn-fantasma" onClick={carregar}>Tentar novamente</button>
            : <div className="centro-pagina" style={{ minHeight: 160 }}><span className="girando" /></div>
        ) : transacoes.length === 0 ? (
          <div className="vazio">
            <div className="vazio-ic"><Icone nome="recibo" tam={34} /></div>
            Nenhuma transação encontrada com esses filtros.
          </div>
        ) : (
          transacoes.map((t) => (
            <div className="trow" key={t._id}>
              <div className="tic"><Icone nome={ICONE_CATEGORIA[t.categoria] || 'etiqueta'} tam={16} /></div>
              <div className="tbody">
                <div className="tname">{t.descricao}</div>
                <div className="tcat">
                  {t.categoria} · {dataCompleta(t.data)}
                  {(t.recorrente || t.origemRecorrente) && (
                    <span className="selo-recorrente" title="Repetida automaticamente todo mês">
                      <Icone nome="repetir" tam={10} /> Mensal
                    </span>
                  )}
                </div>
              </div>
              <div className="trans-acoes">
                <button className="btn-icone" title="Editar" onClick={() => setEditando(t)}><Icone nome="editar" tam={14} /></button>
                <button className="btn-icone" title="Excluir" onClick={() => excluir(t)}><Icone nome="excluir" tam={14} /></button>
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

      {(importando || params.get('importar') === '1') && (
        <ImportarExtrato
          aoFechar={fecharImportacao}
          aoImportar={(qtd) => {
            fecharImportacao();
            setAviso(qtd === 1 ? 'Uma transação importada com sucesso.' : `${qtd} transações importadas com sucesso.`);
            setTimeout(() => setAviso(''), 6000);
            carregar();
          }}
        />
      )}
    </div>
  );
}
