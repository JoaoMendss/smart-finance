import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Icone from '../components/Icones.jsx';

const CabecalhoFin = () => (
  <div className="msg-ia-cabecalho"><Icone nome="faisca" tam={12} /> Fin</div>
);

const SUGESTOES = [
  'Como estão minhas finanças este mês?',
  'Onde estou gastando demais?',
  'Se eu economizar R$ 300 por mês, quanto tenho em 1 ano?',
  'Me ajude a montar um orçamento',
  'O que você consegue e não consegue fazer?',
];

export default function Assistente() {
  const { usuario } = useAuth();
  const [mensagens, setMensagens] = useState(null);
  const [texto, setTexto] = useState('');
  const [respondendo, setRespondendo] = useState(false);
  const [limpando, setLimpando] = useState(false);
  const [iaDisponivel, setIaDisponivel] = useState(null);
  const [erro, setErro] = useState('');
  const fimRef = useRef(null);

  function carregar() {
    setErro('');
    api
      .get('/ai/chat')
      .then((d) => { setMensagens(d.mensagens); setIaDisponivel(d.iaDisponivel); })
      .catch((e) => setErro(e.message));
  }
  useEffect(carregar, []);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensagens, respondendo]);

  async function enviar(conteudo) {
    const msg = (conteudo ?? texto).trim();
    if (!msg || !mensagens || respondendo || limpando) return;
    setTexto('');
    setErro('');
    setMensagens((m) => [...(m || []), { papel: 'usuario', conteudo: msg }]);
    setRespondendo(true);
    try {
      const d = await api.post('/ai/chat', { mensagem: msg });
      setMensagens((m) => [...m, { papel: 'assistente', conteudo: d.resposta }]);
    } catch (e) {
      setErro(e.message);
      // Remove a mensagem que não foi respondida para o usuário tentar de novo
      setMensagens((m) => m.slice(0, -1));
      setTexto(msg);
    } finally {
      setRespondendo(false);
    }
  }

  async function limpar() {
    if (!window.confirm('Apagar toda a conversa com o assistente?')) return;
    setLimpando(true);
    setErro('');
    try {
      await api.delete('/ai/chat');
      setMensagens([]);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLimpando(false);
    }
  }

  const vazio = mensagens && mensagens.length === 0;

  return (
    <div>
      <div className="app-topo">
        <div>
          <h1 className="app-h1" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icone nome="faisca" tam={20} /> Assistente Fin
          </h1>
          <div className="dim" style={{ fontSize: 13, marginTop: 3 }}>
            {iaDisponivel === false ? 'Modo local · configure o Gemini para conversar com o Fin' : 'Sua IA financeira: análises, simulações e dicas com base nos seus dados reais'}
          </div>
        </div>
        {mensagens?.length > 0 && (
          <button className="btn btn-fantasma btn-pq" onClick={limpar} disabled={respondendo || limpando}>Limpar conversa</button>
        )}
      </div>

      <div className="card chat-caixa">
        <div className="chat-mensagens">
          {!mensagens ? (
            erro ? <button className="btn btn-fantasma" onClick={carregar}>Tentar novamente</button>
              : <div className="centro-pagina" style={{ minHeight: 120 }}><span className="girando" /></div>
          ) : (
            <>
              {vazio && (
                <div className="msg msg-ia">
                  <CabecalhoFin />
                  Olá, {usuario?.nome?.split(' ')[0]}! Eu sou o Fin, seu assistente financeiro.
                  {'\n\n'}Eu analiso suas receitas, despesas e metas para dar dicas personalizadas, fazer
                  simulações e ajudar no seu planejamento. E sou transparente: te digo o que consigo e o
                  que não consigo fazer.
                  {'\n\n'}Como posso ajudar hoje?
                </div>
              )}
              {mensagens.map((m, i) => (
                <div key={i} className={'msg ' + (m.papel === 'usuario' ? 'msg-usuario' : 'msg-ia')}>
                  {m.papel === 'assistente' && <CabecalhoFin />}
                  {m.conteudo}
                </div>
              ))}
              {respondendo && (
                <div className="msg msg-ia">
                  <CabecalhoFin />
                  <div className="digitando"><span /><span /><span /></div>
                </div>
              )}
            </>
          )}
          <div ref={fimRef} />
        </div>

        {erro && <div className="erro-msg" style={{ margin: '0 14px' }}>{erro}</div>}

        {vazio && !respondendo && (
          <div className="chat-sugestoes">
            {SUGESTOES.map((s) => (
              <button key={s} className="chat-sugestao" onClick={() => enviar(s)}>{s}</button>
            ))}
          </div>
        )}

        <form
          className="chat-entrada"
          onSubmit={(e) => { e.preventDefault(); enviar(); }}
        >
          <input
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Pergunte algo sobre as suas finanças..."
            maxLength={2000}
            disabled={!mensagens || respondendo || limpando}
          />
          <button className="btn btn-primario" type="submit" disabled={!mensagens || respondendo || limpando || !texto.trim()}>
            {respondendo ? <span className="girando" /> : 'Enviar'}
          </button>
        </form>
      </div>
    </div>
  );
}
