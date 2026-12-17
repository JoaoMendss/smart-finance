import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { hojeISO, lerValor, moeda } from '../utils/formato.js';
import Modal from '../components/Modal.jsx';
import Icone, { ICONES_META, iconeMeta } from '../components/Icones.jsx';

function FormMeta({ meta, aoFechar, aoSalvar }) {
  const editando = Boolean(meta);
  const [nome, setNome] = useState(meta?.nome || '');
  const [icone, setIcone] = useState(meta ? iconeMeta(meta.icone) : 'alvo');
  const [valorAlvo, setValorAlvo] = useState(meta ? String(meta.valorAlvo) : '');
  const [valorAtual, setValorAtual] = useState('');
  const [prazo, setPrazo] = useState(meta?.prazo ? hojeISO(new Date(meta.prazo)) : '');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function aoEnviar(e) {
    e.preventDefault();
    setErro('');
    const alvo = lerValor(valorAlvo);
    const inicial = lerValor(valorAtual.trim() || '0');
    if (!Number.isFinite(alvo) || alvo < 0.01) {
      setErro('Informe o valor da meta.');
      return;
    }
    if (!Number.isFinite(inicial) || inicial < 0) {
      setErro('Informe um valor já guardado válido.');
      return;
    }
    setEnviando(true);
    try {
      if (editando) {
        await api.put(`/goals/${meta._id}`, { nome, icone, valorAlvo: alvo, prazo: prazo || null });
      } else {
        await api.post('/goals', {
          nome, icone, valorAlvo: alvo,
          valorAtual: inicial,
          prazo: prazo || undefined,
        });
      }
      aoSalvar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={editando ? 'Editar meta' : 'Nova meta'} aoFechar={aoFechar}>
      {erro && <div className="erro-msg">{erro}</div>}
      <form onSubmit={aoEnviar}>
        <div className="campo">
          <label>Ícone</label>
          <div className="seletor-emoji">
            {ICONES_META.map((nomeIcone) => (
              <button
                key={nomeIcone}
                type="button"
                className={'emoji-opcao' + (icone === nomeIcone ? ' on' : '')}
                onClick={() => setIcone(nomeIcone)}
              >
                <Icone nome={nomeIcone} tam={17} />
              </button>
            ))}
          </div>
        </div>
        <div className="campo">
          <label htmlFor="meta-nome">Nome da meta</label>
          <input id="meta-nome" type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Viagem, reserva de emergência..." required maxLength={60} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="campo">
            <label htmlFor="meta-alvo">Valor da meta (R$)</label>
            <input id="meta-alvo" type="text" inputMode="decimal" value={valorAlvo} onChange={(e) => setValorAlvo(e.target.value)} placeholder="0,00" required />
          </div>
          {!editando && (
            <div className="campo">
              <label htmlFor="meta-atual">Já guardado (R$)</label>
              <input id="meta-atual" type="text" inputMode="decimal" value={valorAtual} onChange={(e) => setValorAtual(e.target.value)} placeholder="0,00" />
            </div>
          )}
          <div className="campo" style={editando ? undefined : { gridColumn: '1 / -1' }}>
            <label htmlFor="meta-prazo">Prazo (opcional)</label>
            <input id="meta-prazo" type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
          </div>
        </div>
        <div className="modal-acoes">
          <button type="button" className="btn btn-fantasma" onClick={aoFechar}>Cancelar</button>
          <button type="submit" className="btn btn-primario" disabled={enviando}>
            {enviando ? <span className="girando" /> : editando ? 'Salvar' : 'Criar meta'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ModalAporte({ meta, aoFechar, aoSalvar }) {
  const [valor, setValor] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function aoEnviar(e) {
    e.preventDefault();
    const v = lerValor(valor);
    if (!Number.isFinite(v) || v < 0.01) {
      setErro('Informe um valor maior que zero.');
      return;
    }
    setEnviando(true);
    try {
      await api.post(`/goals/${meta._id}/aporte`, { valor: v });
      aoSalvar();
    } catch (err) {
      setErro(err.message);
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={`Guardar dinheiro — ${meta.nome}`} aoFechar={aoFechar}>
      {erro && <div className="erro-msg">{erro}</div>}
      <p className="mut" style={{ fontSize: 13.5, marginTop: 0 }}>
        Faltam <strong>{moeda(Math.max(0, meta.valorAlvo - meta.valorAtual))}</strong> para completar esta meta.
      </p>
      <form onSubmit={aoEnviar}>
        <div className="campo">
          <label htmlFor="aporte">Valor do aporte (R$)</label>
          <input id="aporte" type="text" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" autoFocus required />
        </div>
        <div className="modal-acoes">
          <button type="button" className="btn btn-fantasma" onClick={aoFechar}>Cancelar</button>
          <button type="submit" className="btn btn-primario" disabled={enviando}>
            {enviando ? <span className="girando" /> : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Metas() {
  const [params, setParams] = useSearchParams();
  const [metas, setMetas] = useState(null);
  const [modal, setModal] = useState(null); // null | {tipo:'nova'} | {tipo:'editar', meta} | {tipo:'aporte', meta}
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => {
    setErro('');
    api.get('/goals').then((d) => setMetas(d.metas)).catch((e) => setErro(e.message));
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  async function excluir(meta) {
    if (!window.confirm(`Excluir a meta "${meta.nome}"?`)) return;
    try {
      await api.delete(`/goals/${meta._id}`);
      carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <div>
      <div className="app-topo">
        <div>
          <h1 className="app-h1">Metas</h1>
          <div className="dim" style={{ fontSize: 13, marginTop: 3 }}>Defina objetivos e acompanhe o progresso</div>
        </div>
        <button className="btn btn-primario btn-pq" onClick={() => setModal({ tipo: 'nova' })}>+ Nova meta</button>
      </div>

      {erro && <div className="erro-msg" style={{ marginTop: 16 }}>{erro}</div>}

      {!metas ? (
        erro ? <button className="btn btn-fantasma" onClick={carregar}>Tentar novamente</button>
          : <div className="centro-pagina" style={{ minHeight: '40vh' }}><span className="girando" /></div>
      ) : metas.length === 0 ? (
        <div className="card vazio" style={{ marginTop: 20 }}>
          <div className="vazio-ic"><Icone nome="alvo" tam={34} /></div>
          Você ainda não tem metas.<br />
          Que tal começar com uma reserva de emergência de 3 a 6 meses de despesas?
        </div>
      ) : (
        <div className="metas-grid">
          {metas.map((m) => {
            const concluida = m.valorAtual >= m.valorAlvo;
            const progresso = concluida ? 100 : Math.min(99, Math.round((m.valorAtual / m.valorAlvo) * 100));
            return (
              <div className="card meta-card" key={m._id}>
                <div className="linha-flex">
                  <div className="meta-icone-grande"><Icone nome={iconeMeta(m.icone)} tam={20} /></div>
                  <div className="espaco" />
                  <button className="btn-icone" title="Editar" onClick={() => setModal({ tipo: 'editar', meta: m })}><Icone nome="editar" tam={14} /></button>
                  <button className="btn-icone" title="Excluir" onClick={() => excluir(m)}><Icone nome="excluir" tam={14} /></button>
                </div>
                <div className="meta-card-nome" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {m.nome}
                  {concluida && <span className="em" title="Meta concluída"><Icone nome="check" tam={16} /></span>}
                </div>
                <div className="meta-valores" style={{ marginTop: 4 }}>
                  {moeda(m.valorAtual)} <span className="dim">/ {moeda(m.valorAlvo)}</span>
                </div>
                <div className="meta-barra" style={{ marginTop: 12 }}>
                  <div className="meta-preenchido" style={{ width: progresso + '%' }} />
                </div>
                <div className="meta-rodape">
                  <span className="dim">{m.prazo ? 'Prazo: ' + new Date(m.prazo).toLocaleDateString('pt-BR') : 'Sem prazo'}</span>
                  <span className="em" style={{ fontWeight: 600 }}>{progresso}%</span>
                </div>
                {!concluida && (
                  <div className="meta-card-acoes">
                    <button className="btn btn-primario btn-pq" style={{ flex: 1 }} onClick={() => setModal({ tipo: 'aporte', meta: m })}>
                      + Guardar dinheiro
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {(modal?.tipo === 'nova' || params.get('nova') === '1') && <FormMeta
        aoFechar={() => { setModal(null); setParams({}, { replace: true }); }}
        aoSalvar={() => { setModal(null); setParams({}, { replace: true }); carregar(); }}
      />}
      {modal?.tipo === 'editar' && <FormMeta meta={modal.meta} aoFechar={() => setModal(null)} aoSalvar={() => { setModal(null); carregar(); }} />}
      {modal?.tipo === 'aporte' && <ModalAporte meta={modal.meta} aoFechar={() => setModal(null)} aoSalvar={() => { setModal(null); carregar(); }} />}
    </div>
  );
}
