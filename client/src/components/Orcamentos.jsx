import { useEffect, useRef, useState, useCallback } from 'react';
import { api } from '../api.js';
import { lerValor, moeda } from '../utils/formato.js';
import Modal from './Modal.jsx';
import Icone, { ICONE_CATEGORIA } from './Icones.jsx';

const CATEGORIAS_DESPESA = ['Alimentação', 'Moradia', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Compras', 'Assinaturas', 'Outros'];

function classeBarra(pct) {
  if (pct >= 100) return 'orc-estourado';
  if (pct >= 75) return 'orc-atencao';
  return 'orc-ok';
}

// Card de orçamentos do dashboard: barras de limite x gasto por categoria
export default function Orcamentos({ versao, abrirLimites, aoSalvar }) {
  const [orcamentos, setOrcamentos] = useState(null);
  const [editando, setEditando] = useState(false);
  const [valores, setValores] = useState({});
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erroCarga, setErroCarga] = useState('');
  const ultimaAbertura = useRef(0);

  const carregar = useCallback(() => {
    setErroCarga('');
    api.get('/budgets').then((d) => setOrcamentos(d.orcamentos)).catch((e) => setErroCarga(e.message));
  }, []);

  // Recarrega também quando o dashboard registra uma nova transação (versao muda)
  useEffect(() => { carregar(); }, [carregar, versao]);

  const abrirEdicao = useCallback(() => {
    const atual = {};
    for (const o of orcamentos || []) atual[o.categoria] = String(o.limite);
    setValores(atual);
    setErro('');
    setEditando(true);
  }, [orcamentos]);

  useEffect(() => {
    if (orcamentos && abrirLimites !== ultimaAbertura.current) {
      ultimaAbertura.current = abrirLimites;
      abrirEdicao();
    }
  }, [abrirEdicao, abrirLimites, orcamentos]);

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    const limites = CATEGORIAS_DESPESA.map((categoria) => {
      const bruto = (valores[categoria] || '').trim();
      return { categoria, limite: bruto ? lerValor(bruto) : null };
    });
    const invalido = limites.find(({ limite }) => limite !== null && (!Number.isFinite(limite) || limite < 0.01));
    if (invalido) {
      setErro(`Informe um limite válido para ${invalido.categoria} ou deixe o campo em branco.`);
      return;
    }
    setSalvando(true);
    try {
      const existentes = new Map(orcamentos.map((o) => [o.categoria, o.limite]));
      for (const { categoria, limite } of limites) {
        if (limite !== null && limite !== existentes.get(categoria)) {
          await api.put('/budgets', { categoria, limite });
        } else if (limite === null && existentes.has(categoria)) {
          await api.delete(`/budgets/${encodeURIComponent(categoria)}`);
        }
      }
      setEditando(false);
      aoSalvar();
    } catch (err) {
      setErro(err.message);
      carregar();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="card pad" style={{ marginTop: 14 }}>
      <div className="chead" style={{ marginBottom: 14 }}>
        <span className="ctitle">Orçamentos do mês</span>
        <button className="veja-tudo" onClick={abrirEdicao} disabled={!orcamentos}>
          {orcamentos?.length ? 'Editar limites' : '+ Definir limites'}
        </button>
      </div>

      {erroCarga ? (
        <div className="erro-msg">{erroCarga} <button className="veja-tudo" onClick={carregar}>Tentar novamente</button></div>
      ) : !orcamentos ? (
        <div className="centro-pagina" style={{ minHeight: 80 }}><span className="girando" /></div>
      ) : orcamentos.length === 0 ? (
        <div className="vazio" style={{ padding: '26px 20px' }}>
          <div className="vazio-ic"><Icone nome="carteira" tam={30} /></div>
          Defina um limite de gasto por categoria e acompanhe aqui quanto do orçamento já foi usado.
        </div>
      ) : (
        <div className="orc-grid">
          {orcamentos.map((o) => {
            const pct = Math.round((o.gasto / o.limite) * 100);
            return (
              <div className="orc-item" key={o.categoria}>
                <div className="orc-topo">
                  <span className="orc-nome">
                    <Icone nome={ICONE_CATEGORIA[o.categoria] || 'etiqueta'} tam={13} /> {o.categoria}
                  </span>
                  <span className="orc-valores">
                    {moeda(o.gasto)} <span className="dim">/ {moeda(o.limite)}</span>
                  </span>
                </div>
                <div className="orc-barra">
                  <div className={'orc-fill ' + classeBarra(pct)} style={{ width: Math.min(100, pct) + '%' }} />
                </div>
                <div className={'orc-pct ' + (pct >= 100 ? 'neg' : pct >= 75 ? 'orc-pct-atencao' : 'dim')}>
                  {o.gasto > o.limite ? `Limite estourado (${pct}%)`
                    : o.gasto === o.limite ? 'Limite atingido (100%)' : `${Math.min(99, pct)}% usado`}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editando && (
        <Modal titulo="Limites de gasto por mês" aoFechar={() => setEditando(false)}>
          {erro && <div className="erro-msg">{erro}</div>}
          <div className="dim" style={{ fontSize: 13, marginBottom: 16, lineHeight: 1.55 }}>
            Defina quanto você quer gastar no máximo em cada categoria. Deixe em branco para não acompanhar.
          </div>
          <form onSubmit={salvar}>
            {CATEGORIAS_DESPESA.map((categoria) => (
              <div className="orc-campo" key={categoria}>
                <label htmlFor={'orc-' + categoria}>
                  <Icone nome={ICONE_CATEGORIA[categoria] || 'etiqueta'} tam={14} /> {categoria}
                </label>
                <input
                  id={'orc-' + categoria}
                  type="text"
                  inputMode="decimal"
                  placeholder="R$ 0,00"
                  value={valores[categoria] || ''}
                  onChange={(e) => setValores({ ...valores, [categoria]: e.target.value })}
                />
              </div>
            ))}
            <div className="modal-acoes">
              <button type="button" className="btn btn-fantasma" onClick={() => setEditando(false)}>Cancelar</button>
              <button type="submit" className="btn btn-primario" disabled={salvando}>
                {salvando ? <span className="girando" /> : 'Salvar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
