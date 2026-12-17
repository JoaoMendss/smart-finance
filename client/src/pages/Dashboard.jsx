import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { moeda, dataCurta, saudacao } from '../utils/formato.js';
import GraficoBarras from '../components/GraficoBarras.jsx';
import GraficoRosca from '../components/GraficoRosca.jsx';
import FormTransacao from '../components/FormTransacao.jsx';
import Orcamentos from '../components/Orcamentos.jsx';
import RelatorioIA from '../components/RelatorioIA.jsx';
import Icone, { ICONE_CATEGORIA, iconeMeta } from '../components/Icones.jsx';

function variacao(atual, anterior, invertido = false) {
  if (!anterior) return null;
  const pct = ((atual - anterior) / anterior) * 100;
  const positivo = invertido ? pct <= 0 : pct >= 0;
  return {
    texto: `${pct >= 0 ? '↑' : '↓'} ${Math.abs(pct).toFixed(1)}% vs. mês anterior`,
    classe: positivo ? 'chg-up' : 'chg-down',
  };
}

export default function Dashboard() {
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const [resumo, setResumo] = useState(null);
  const [insights, setInsights] = useState(null);
  const [insightAtivo, setInsightAtivo] = useState(0);
  const [modalAberto, setModalAberto] = useState(false);
  const [relatorioAberto, setRelatorioAberto] = useState(false);
  const [versao, setVersao] = useState(0);
  const [abrirLimites, setAbrirLimites] = useState(0);
  const [erro, setErro] = useState('');

  const carregar = useCallback(() => setVersao((v) => v + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    const opcoes = { signal: controller.signal };
    setErro('');
    api.get('/dashboard', opcoes).then((d) => setResumo(d.resumo))
      .catch((e) => { if (e.name !== 'AbortError') setErro(e.message); });
    api.get('/ai/insights', opcoes).then((d) => { setInsights(d); setInsightAtivo(0); }).catch(() => {});
    return () => controller.abort();
  }, [versao]);

  if (erro) {
    return (
      <div className="vazio" style={{ marginTop: 60 }}>
        <div className="vazio-ic"><Icone nome="alerta" tam={34} /></div>
        {erro}
        <div><button className="btn btn-fantasma" onClick={carregar}>Tentar novamente</button></div>
      </div>
    );
  }
  if (!resumo) return <div className="centro-pagina" style={{ minHeight: '60vh' }}><span className="girando" /></div>;

  const varReceitas = variacao(resumo.receitasMes, resumo.receitasMesAnterior);
  const varDespesas = variacao(resumo.despesasMes, resumo.despesasMesAnterior, true);
  const insight = insights?.insights?.[insightAtivo];
  const mesAtual = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  function executarInsight() {
    if (insights.origem === 'ia') return navegar('/app/assistente');
    switch (insight.acao) {
      case 'Adicionar transação': return setModalAberto(true);
      case 'Criar meta': return navegar('/app/metas?nova=1');
      case 'Ver metas':
      case 'Ver meta': return navegar('/app/metas');
      case 'Ver transações': return navegar('/app/transacoes');
      case 'Analisar categoria': return navegar('/app/transacoes?' + new URLSearchParams({ categoria: resumo.categorias[0]?.nome || '' }));
      case 'Planejar orçamento': return setAbrirLimites((n) => n + 1);
      default: return navegar('/app/assistente');
    }
  }

  return (
    <div>
      <div className="app-topo">
        <div>
          <h1 className="app-h1">{saudacao()}, {usuario?.nome?.split(' ')[0]}</h1>
          <div className="dim" style={{ fontSize: 13, marginTop: 3 }}>
            Seu dinheiro num relance · {mesAtual}
          </div>
        </div>
        <div className="linha-flex" style={{ flexWrap: 'wrap' }}>
          <button className="btn btn-fantasma btn-pq" onClick={() => setRelatorioAberto(true)} title="Relatório do mês gerado pela IA">
            <Icone nome="faisca" tam={14} /> Relatório do mês
          </button>
          <button className="btn btn-primario btn-pq" onClick={() => setModalAberto(true)}>+ Nova transação</button>
        </div>
      </div>

      <div className="bgrid">
        <div className="card bcard">
          <div className="blab">Saldo total</div>
          <div className={'bval ' + (resumo.saldoTotal >= 0 ? 'em' : 'neg')}>{moeda(resumo.saldoTotal)}</div>
        </div>
        <div className="card bcard">
          <div className="blab">Receitas · {mesAtual.split(' ')[0]}</div>
          <div className="bval">{moeda(resumo.receitasMes)}</div>
          {varReceitas && <span className={'chg ' + varReceitas.classe}>{varReceitas.texto}</span>}
        </div>
        <div className="card bcard">
          <div className="blab">Despesas · {mesAtual.split(' ')[0]}</div>
          <div className="bval">{moeda(resumo.despesasMes)}</div>
          {varDespesas && <span className={'chg ' + varDespesas.classe}>{varDespesas.texto}</span>}
        </div>
        <div className="card bcard">
          <div className="blab">Economizado · {mesAtual.split(' ')[0]}</div>
          <div className={'bval ' + (resumo.economizadoMes >= 0 ? '' : 'neg')}>{moeda(resumo.economizadoMes)}</div>
          {resumo.receitasMes > 0 && (
            <span className={'chg ' + (resumo.economizadoMes >= 0 ? 'chg-up' : 'chg-down')}>
              {((resumo.economizadoMes / resumo.receitasMes) * 100).toFixed(0)}% da renda
            </span>
          )}
        </div>
      </div>

      <div className="mid">
        <div className="card pad">
          <div className="chead">
            <span className="ctitle">Receitas vs. despesas</span>
            <div className="legendas">
              <span className="leg"><span className="leg-dot" style={{ background: 'var(--em)' }} />Receitas</span>
              <span className="leg"><span className="leg-dot" style={{ background: 'var(--grafico-neutro)' }} />Despesas</span>
            </div>
          </div>
          <GraficoBarras meses={resumo.meses} />
        </div>
        <div className="card pad">
          <div className="chead">
            <span className="ctitle">Gastos por categoria</span>
            <span className="dim" style={{ fontSize: 12 }}>{mesAtual}</span>
          </div>
          <GraficoRosca categorias={resumo.categorias} />
        </div>
      </div>

      <Orcamentos versao={versao} abrirLimites={abrirLimites} aoSalvar={carregar} />

      {insight && (
        <div className="ia-destaque">
          <div className="ia-ic"><Icone nome="faisca" tam={16} /></div>
          <div style={{ flex: 1 }}>
            <div className="ia-t">
              {insights.origem === 'ia' ? 'Insight do Fin (IA)' : 'Insight inteligente'} — {insight.titulo}
            </div>
            <div className="ia-b">{insight.texto}</div>
            <div className="ia-btns">
              <button className="btn btn-primario btn-pq" onClick={executarInsight}>
                {insights.origem === 'ia' ? 'Conversar com o Fin' : insight.acao || 'Conversar com o Fin'}
              </button>
              {insights.insights.length > 1 && (
                <button
                  className="btn btn-fantasma btn-pq"
                  onClick={() => setInsightAtivo((insightAtivo + 1) % insights.insights.length)}
                >
                  Próximo insight →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bot">
        <div className="card pad">
          <div className="chead" style={{ marginBottom: 8 }}>
            <span className="ctitle">Transações recentes</span>
            <Link className="veja-tudo" to="/app/transacoes">Ver todas</Link>
          </div>
          {resumo.ultimasTransacoes.length === 0 ? (
            <div className="vazio">
              <div className="vazio-ic"><Icone nome="recibo" tam={34} /></div>
              Nenhuma transação ainda.<br />
              Clique em <strong>+ Nova transação</strong> ou{' '}
              <Link to="/app/transacoes?importar=1" className="em" style={{ fontWeight: 600 }}>
                importe o extrato do seu banco
              </Link>{' '}
              para a IA analisar os meses anteriores.
            </div>
          ) : (
            resumo.ultimasTransacoes.map((t) => (
              <div className="trow" key={t.id}>
                <div className="tic"><Icone nome={ICONE_CATEGORIA[t.categoria] || 'etiqueta'} tam={16} /></div>
                <div className="tbody">
                  <div className="tname">{t.descricao}</div>
                  <div className="tcat">{t.categoria} · {dataCurta(t.data)}</div>
                </div>
                <div className={'tamt ' + (t.tipo === 'receita' ? 'em' : 'mut')}>
                  {t.tipo === 'receita' ? '+' : '−'}{moeda(t.valor)}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card pad">
          <div className="chead" style={{ marginBottom: 18 }}>
            <span className="ctitle">Metas</span>
            <Link className="veja-tudo" to="/app/metas">+ Nova meta</Link>
          </div>
          {resumo.metas.length === 0 ? (
            <div className="vazio">
              <div className="vazio-ic"><Icone nome="alvo" tam={34} /></div>
              Nenhuma meta criada.<br />Defina um objetivo e acompanhe o progresso.
            </div>
          ) : (
            resumo.metas.slice(0, 4).map((m) => (
              <div className="meta-bloco" key={m.id}>
                <div className="meta-topo">
                  <span className="meta-nome" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                    <Icone nome={iconeMeta(m.icone)} tam={14} /> {m.nome}
                  </span>
                  <span className="meta-valores">{moeda(m.valorAtual)} <span className="dim">/ {moeda(m.valorAlvo)}</span></span>
                </div>
                <div className="meta-barra"><div className="meta-preenchido" style={{ width: m.progresso + '%' }} /></div>
                <div className="meta-rodape">
                  <span className="dim">{m.prazo ? 'Prazo: ' + new Date(m.prazo).toLocaleDateString('pt-BR') : 'Sem prazo definido'}</span>
                  <span className="em" style={{ fontWeight: 600 }}>{m.progresso}%</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {modalAberto && (
        <FormTransacao
          aoFechar={() => setModalAberto(false)}
          aoSalvar={() => { setModalAberto(false); carregar(); }}
        />
      )}

      {relatorioAberto && <RelatorioIA aoFechar={() => setRelatorioAberto(false)} />}
    </div>
  );
}
