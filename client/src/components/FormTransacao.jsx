import { useState } from 'react';
import Modal from './Modal.jsx';
import { api } from '../api.js';
import { hojeISO, lerValor } from '../utils/formato.js';

const CATEGORIAS_DESPESA = ['Alimentação', 'Moradia', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Compras', 'Assinaturas', 'Outros'];
const CATEGORIAS_RECEITA = ['Salário', 'Freelance', 'Investimentos', 'Outros'];

// Modal de criação/edição de transação
export default function FormTransacao({ transacao, aoFechar, aoSalvar }) {
  const editando = Boolean(transacao);
  const [tipo, setTipo] = useState(transacao?.tipo || 'despesa');
  const [descricao, setDescricao] = useState(transacao?.descricao || '');
  const [categoria, setCategoria] = useState(transacao?.categoria || '');
  const [valor, setValor] = useState(transacao ? String(transacao.valor) : '');
  const [data, setData] = useState(transacao ? hojeISO(new Date(transacao.data)) : hojeISO());
  const [recorrente, setRecorrente] = useState(Boolean(transacao?.recorrente));
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const categoriasBase = tipo === 'despesa' ? CATEGORIAS_DESPESA : CATEGORIAS_RECEITA;
  const categorias = categoria && !categoriasBase.includes(categoria) ? [...categoriasBase, categoria] : categoriasBase;

  async function aoEnviar(e) {
    e.preventDefault();
    setErro('');
    const valorNum = lerValor(valor);
    if (!Number.isFinite(valorNum) || valorNum < 0.01) {
      setErro('Informe um valor maior que zero.');
      return;
    }
    if (!categoria) {
      setErro('Escolha uma categoria.');
      return;
    }
    setEnviando(true);
    try {
      const corpo = { tipo, descricao, categoria, valor: valorNum, data, recorrente };
      if (editando) {
        await api.put(`/transactions/${transacao._id}`, corpo);
      } else {
        await api.post('/transactions', corpo);
      }
      aoSalvar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={editando ? 'Editar transação' : 'Nova transação'} aoFechar={aoFechar}>
      {erro && <div className="erro-msg">{erro}</div>}
      <form onSubmit={aoEnviar}>
        <div className="tipo-toggle">
          <button
            type="button"
            className={'tipo-btn' + (tipo === 'despesa' ? ' despesa-on' : '')}
            onClick={() => { if (tipo !== 'despesa') { setTipo('despesa'); setCategoria(''); } }}
          >
            − Despesa
          </button>
          <button
            type="button"
            className={'tipo-btn' + (tipo === 'receita' ? ' receita-on' : '')}
            onClick={() => { if (tipo !== 'receita') { setTipo('receita'); setCategoria(''); } }}
          >
            + Receita
          </button>
        </div>

        <div className="campo">
          <label htmlFor="descricao">Descrição</label>
          <input
            id="descricao" type="text" value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder={tipo === 'despesa' ? 'Ex.: Mercado, Uber, Netflix...' : 'Ex.: Salário, projeto freelance...'}
            required maxLength={120}
          />
        </div>

        <div className="campo">
          <label htmlFor="categoria">Categoria</label>
          <select id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} required>
            <option value="">Selecione...</option>
            {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="campo">
            <label htmlFor="valor">Valor (R$)</label>
            <input
              id="valor" type="text" inputMode="decimal" value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00" required
            />
          </div>
          <div className="campo">
            <label htmlFor="data">Data</label>
            <input id="data" type="date" value={data} onChange={(e) => setData(e.target.value)} required />
          </div>
        </div>

        {!transacao?.origemRecorrente && <label className="check-linha">
          <input type="checkbox" checked={recorrente} onChange={(e) => setRecorrente(e.target.checked)} />
          <span>
            Repetir todo mês{' '}
            <span className="dim">(lançada automaticamente nos próximos meses)</span>
          </span>
        </label>}

        <div className="modal-acoes">
          <button type="button" className="btn btn-fantasma" onClick={aoFechar}>Cancelar</button>
          <button type="submit" className="btn btn-primario" disabled={enviando}>
            {enviando ? <span className="girando" /> : editando ? 'Salvar' : 'Adicionar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
