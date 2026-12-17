import { useState } from 'react';
import Modal from './Modal.jsx';
import Icone, { ICONE_CATEGORIA } from './Icones.jsx';
import { api } from '../api.js';
import { interpretarExtrato } from '../utils/extrato.js';
import { moeda, dataCurta } from '../utils/formato.js';

// Modal de importação de extrato bancário (CSV)
export default function ImportarExtrato({ aoFechar, aoImportar }) {
  const [analise, setAnalise] = useState(null); // { transacoes, ignoradas, nomeArquivo }
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function aoEscolherArquivo(e) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    setErro('');
    setAnalise(null);
    try {
      const bytes = await arquivo.arrayBuffer();
      let texto;
      try {
        texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch {
        texto = new TextDecoder('windows-1252').decode(bytes);
      }
      const resultado = interpretarExtrato(texto);
      if (resultado.transacoes.length > 2000) throw new Error('Divida o extrato em arquivos de até 2000 transações.');
      setAnalise({ ...resultado, nomeArquivo: arquivo.name });
    } catch (err) {
      setErro(err.message);
    }
    e.target.value = '';
  }

  async function importar() {
    setEnviando(true);
    setErro('');
    try {
      const d = await api.post('/transactions/importar', { transacoes: analise.transacoes });
      aoImportar(d.importadas);
    } catch (err) {
      setErro(err.message);
      setEnviando(false);
    }
  }

  const receitas = analise?.transacoes.filter((t) => t.tipo === 'receita') || [];
  const despesas = analise?.transacoes.filter((t) => t.tipo === 'despesa') || [];

  return (
    <Modal titulo="Importar extrato" aoFechar={aoFechar}>
      {erro && <div className="erro-msg">{erro}</div>}

      {!analise ? (
        <>
          <p className="mut" style={{ fontSize: 13.5, marginTop: 0, lineHeight: 1.6 }}>
            Exporte o extrato do seu banco em <strong>CSV</strong> e envie aqui.
            As transações são categorizadas automaticamente e passam a valer nas
            análises do painel e do assistente Fin.
          </p>
          <label className="importar-area">
            <Icone nome="subir" tam={26} />
            <span>Clique para escolher o arquivo <strong>.csv</strong></span>
            <span className="dim" style={{ fontSize: 12 }}>Funciona com extratos do Nubank, Inter e outros bancos</span>
            <input type="file" accept=".csv,.txt,text/csv" onChange={aoEscolherArquivo} style={{ display: 'none' }} />
          </label>
        </>
      ) : (
        <>
          <div className="importar-resumo">
            <div className="linha-flex" style={{ gap: 8 }}>
              <Icone nome="arquivo" tam={16} />
              <strong style={{ fontSize: 13.5 }}>{analise.nomeArquivo}</strong>
            </div>
            <div className="mut" style={{ fontSize: 13, marginTop: 6, lineHeight: 1.6 }}>
              <strong>{analise.transacoes.length}</strong> transações reconhecidas —{' '}
              {receitas.length} receitas ({moeda(receitas.reduce((a, t) => a + t.valor, 0))}) e{' '}
              {despesas.length} despesas ({moeda(despesas.reduce((a, t) => a + t.valor, 0))}).
              {analise.ignoradas > 0 && <> {analise.ignoradas} linhas ignoradas.</>}
            </div>
          </div>

          <div className="importar-preview">
            {analise.transacoes.slice(0, 6).map((t, i) => (
              <div className="trow" key={i} style={{ padding: '7px 6px' }}>
                <div className="tic" style={{ width: 30, height: 30 }}>
                  <Icone nome={ICONE_CATEGORIA[t.categoria] || 'etiqueta'} tam={14} />
                </div>
                <div className="tbody">
                  <div className="tname" style={{ fontSize: 12.5 }}>{t.descricao}</div>
                  <div className="tcat">{t.categoria} · {dataCurta(t.data)}</div>
                </div>
                <div className={'tamt ' + (t.tipo === 'receita' ? 'em' : 'mut')} style={{ fontSize: 12.5 }}>
                  {t.tipo === 'receita' ? '+' : '−'}{moeda(t.valor)}
                </div>
              </div>
            ))}
            {analise.transacoes.length > 6 && (
              <div className="dim" style={{ fontSize: 12, textAlign: 'center', padding: '6px 0' }}>
                + {analise.transacoes.length - 6} outras transações
              </div>
            )}
          </div>

          <div className="modal-acoes">
            <button type="button" className="btn btn-fantasma" onClick={() => setAnalise(null)} disabled={enviando}>Trocar arquivo</button>
            <button type="button" className="btn btn-primario" onClick={importar} disabled={enviando}>
              {enviando ? <span className="girando" /> : analise.transacoes.length === 1 ? 'Importar 1 transação' : `Importar ${analise.transacoes.length} transações`}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
