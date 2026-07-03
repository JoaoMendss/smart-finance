import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { iniciais } from '../utils/formato.js';
import Icone from '../components/Icones.jsx';
import BotaoTema from '../components/BotaoTema.jsx';
import '../styles/landing.css';

const INSIGHTS = [
  {
    aba: 'Hábitos de gasto',
    tag: 'Padrão semanal detectado',
    titulo: 'Seu delivery dobrou este mês',
    corpo:
      'Você gastou R$ 284 com delivery contra sua média de R$ 140. A maioria dos pedidos acontece de quinta a domingo à noite. Cozinhar duas vezes por semana liberaria ~R$ 120/mês para a sua viagem.',
    stat: '+103%', statl: 'vs. média mensal',
    stat2: 'R$ 120', stat2l: 'economia potencial /mês',
    dados: [32, 40, 38, 55, 62, 88, 96],
  },
  {
    aba: 'Assinaturas',
    tag: 'Assinatura sem uso',
    titulo: '3 assinaturas que você quase não usa',
    corpo:
      'Você não abre um dos streamings há 74 dias e as idas à academia caíram para duas por mês. Cancelar as três sem uso economiza R$ 47 por mês — R$ 564 por ano.',
    stat: 'R$ 47', statl: 'desperdiçados por mês',
    stat2: 'R$ 564', stat2l: 'economizados por ano',
    dados: [70, 68, 72, 66, 40, 28, 18],
  },
  {
    aba: 'Metas',
    tag: 'Adiantado no plano',
    titulo: 'Reserva de emergência: 2 meses antes do prazo',
    corpo:
      'No ritmo atual de R$ 310/mês, você completa sua reserva de R$ 5.000 em outubro — dois meses antes do planejado. Quer redirecionar o excedente para a meta do carro?',
    stat: '86%', statl: 'da meta concluída',
    stat2: '2 meses', stat2l: 'à frente do plano',
    dados: [20, 30, 38, 50, 58, 72, 86],
  },
];

const RECURSOS = [
  ['painel', 'Painel unificado', 'Saldo total, receitas, despesas e economia do mês — tudo num relance, sempre atualizado.'],
  ['etiqueta', 'Categorização inteligente', 'Alimentação, transporte, contas, lazer. Cada transação organizada no lugar certo.'],
  ['faisca', 'Assistente com IA', 'Converse sobre suas finanças, peça simulações e receba dicas que cabem na sua vida real.'],
  ['alvo', 'Metas que funcionam', 'Viagem, reserva de emergência, carro novo — progresso visual que mantém você motivado.'],
  ['grafico', 'Análise de gastos', 'A IA encontra padrões, aponta desperdícios e mostra exatamente onde dá para economizar.'],
  ['poupanca', 'Simulações e projeções', '"E se eu economizar R$ 300 por mês?" O assistente projeta o resultado na hora.'],
];

const DEPOIMENTOS = [
  ['MT', '#0e9f6e', 'Maya Torres', 'Estudante de design, 21', '“Saí do “pra onde foi meu salário?” para economizar R$ 400 por mês. Os insights da IA são assustadoramente precisos.”'],
  ['DK', '#41c493', 'Daniel Lima', 'Desenvolvedor freelancer', '“Como freelancer, minha renda é um caos. O Smart Finance foi o primeiro app que fez dinheiro irregular parecer administrável.”'],
  ['AB', '#0a7a54', 'Aisha Barbosa', 'Analista júnior', '“Só a análise de assinaturas já valeu a pena. Encontrei R$ 60/mês de coisas que eu tinha esquecido que pagava.”'],
];

const SEGURANCA = [
  ['escudo', 'Criptografia forte', 'Sua senha e seus dados protegidos com criptografia em trânsito e em repouso.'],
  ['etiqueta', 'Seus dados são só seus', 'Nenhuma informação é compartilhada ou vendida. Sem anúncios, sem terceiros.'],
  ['faisca', 'IA transparente', 'O assistente diz claramente o que consegue e o que não consegue fazer.'],
  ['check', 'Login com Google', 'Entre com sua conta Google com segurança, sem criar mais uma senha.'],
];

export default function Landing() {
  const { usuario } = useAuth();
  const [aba, setAba] = useState(0);
  const insight = INSIGHTS[aba];

  return (
    <div>
      <nav className="lp-nav">
        <div className="lp-wrap">
          <Link to="/" className="lp-brand"><span className="lp-logo">S</span>Smart Finance</Link>
          <div className="lp-links">
            <a className="lp-link" href="#recursos">Recursos</a>
            <a className="lp-link" href="#insights">Insights</a>
            <a className="lp-link" href="#seguranca">Segurança</a>
          </div>
          <div className="lp-navbtns">
            <BotaoTema />
            {usuario ? (
              <>
                <div className="lp-nav-avatar" title={usuario.nome}>
                  {usuario.avatar
                    ? <img src={usuario.avatar} alt={usuario.nome} referrerPolicy="no-referrer" />
                    : iniciais(usuario.nome)}
                </div>
                <Link className="btn btn-primario btn-pq" to="/app">Meu painel</Link>
              </>
            ) : (
              <>
                <Link className="btn btn-fantasma btn-pq" to="/entrar">Entrar</Link>
                <Link className="btn btn-primario btn-pq" to="/cadastro">Começar agora</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <header className="lp-hero">
        <div className="lp-glow" />
        <div className="lp-wrap" style={{ position: 'relative' }}>
          <h1 className="lp-h1 disp">Seu dinheiro,<br /><span className="em">mais inteligente.</span></h1>
          <p className="lp-lede mut">
            Receitas, gastos, economia e metas — organizados em um só lugar, com uma IA que analisa
            tudo e conversa com você. Feito para quem quer controle sem planilha.
          </p>
          <div className="lp-ctas">
            <Link className="btn btn-primario" to="/cadastro">Criar conta gratuita →</Link>
            <a className="btn btn-fantasma" href="#recursos">Ver como funciona</a>
          </div>
          <div className="lp-stats">
            <div><div className="lp-stat disp">100%</div><div className="lp-statl dim">gratuito</div></div>
            <div><div className="lp-stat disp">IA 24h</div><div className="lp-statl dim">ao seu lado</div></div>
            <div><div className="lp-stat disp em">2 min</div><div className="lp-statl dim">para começar</div></div>
          </div>

          <div className="lp-preview">
            <div className="lp-desk">
              <div className="lp-dside">
                <div className="lp-dnav on">Visão geral</div>
                <div className="lp-dnav">Transações</div>
                <div className="lp-dnav">Metas</div>
                <div className="lp-dnav">Assistente IA</div>
              </div>
              <div className="lp-dmain">
                <div className="lp-dcards">
                  <div className="lp-dcard"><div className="lp-dlab">Saldo total</div><div className="lp-dval em">R$ 12.480,90</div></div>
                  <div className="lp-dcard"><div className="lp-dlab">Receitas · Jul</div><div className="lp-dval">+R$ 4.200</div></div>
                  <div className="lp-dcard"><div className="lp-dlab">Despesas · Jul</div><div className="lp-dval">−R$ 2.318</div></div>
                </div>
                <div className="lp-dchart">
                  <div className="lp-dlab" style={{ marginBottom: 8 }}>Evolução da economia</div>
                  <svg viewBox="0 0 350 80" style={{ width: '100%', display: 'block' }}>
                    <defs>
                      <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0e9f6e" stopOpacity=".25" />
                        <stop offset="100%" stopColor="#0e9f6e" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path fill="url(#sg)" d="M0,64 C30,58 50,70 80,52 S140,30 170,38 S230,14 260,20 S320,4 350,8 L350,80 L0,80 Z" />
                    <path className="lp-spark" d="M0,64 C30,58 50,70 80,52 S140,30 170,38 S230,14 260,20 S320,4 350,8" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="lp-phone">
              <div className="lp-pscr">
                <div className="lp-dlab" style={{ fontSize: 10 }}>Saldo total</div>
                <div className="lp-pbal">R$ 12.480<span className="dim" style={{ fontSize: 15 }}>,90</span></div>
                <div className="lp-pbar">
                  <div style={{ width: '34%', background: '#0e9f6e' }} />
                  <div style={{ width: '26%', background: 'rgba(14,159,110,.55)' }} />
                  <div style={{ width: '22%', background: 'var(--grafico-neutro)' }} />
                  <div style={{ width: '18%', background: 'var(--linha)' }} />
                </div>
                <div className="lp-plegend"><span>Alimentação</span><span>Contas</span><span>Transporte</span><span>Lazer</span></div>
                <div className="lp-mrow"><div className="lp-mic"><Icone nome="alimentacao" tam={12} /></div><div className="lp-mname">Restaurante Sakura</div><div className="lp-mamt mut">−R$ 48,40</div></div>
                <div className="lp-mrow"><div className="lp-mic"><Icone nome="musica" tam={12} /></div><div className="lp-mname">Streaming de música</div><div className="lp-mamt mut">−R$ 21,90</div></div>
                <div className="lp-mrow"><div className="lp-mic"><Icone nome="maleta" tam={12} /></div><div className="lp-mname">Salário</div><div className="lp-mamt em">+R$ 2.100</div></div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="lp-sec" id="recursos">
        <div className="lp-wrap">
          <div className="lp-eyebrow">Tudo em um só lugar</div>
          <h2 className="lp-h2 disp">Um app para toda a sua<br />vida financeira</h2>
          <p className="lp-sub mut">Pare de equilibrar apps de banco, planilhas e cálculos de cabeça. O Smart Finance reúne tudo.</p>
          <div className="lp-fgrid">
            {RECURSOS.map(([icone, titulo, texto]) => (
              <div className="card lp-fcard" key={titulo}>
                <div className="lp-fic"><Icone nome={icone} tam={18} /></div>
                <h3 className="lp-ft disp">{titulo}</h3>
                <p className="lp-fd mut">{texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec" id="insights" style={{ paddingTop: 0 }}>
        <div className="lp-wrap">
          <div className="lp-eyebrow">Insights inteligentes</div>
          <h2 className="lp-h2 disp">Uma IA que entende de verdade<br />os seus gastos</h2>
          <div className="lp-tabs">
            {INSIGHTS.map((i, idx) => (
              <button key={i.aba} className={'lp-tab' + (idx === aba ? ' on' : '')} onClick={() => setAba(idx)}>
                {i.aba}
              </button>
            ))}
          </div>
          <div className="card lp-ipanel">
            <div>
              <div className="pill" style={{ marginBottom: 18 }}><Icone nome="faisca" tam={13} /> {insight.tag}</div>
              <h3 className="lp-ititle">{insight.titulo}</h3>
              <p className="lp-sub mut" style={{ fontSize: 15 }}>{insight.corpo}</p>
              <div className="lp-istats">
                <div><div className="lp-stat disp em">{insight.stat}</div><div className="lp-statl dim">{insight.statl}</div></div>
                <div><div className="lp-stat disp">{insight.stat2}</div><div className="lp-statl dim">{insight.stat2l}</div></div>
              </div>
            </div>
            <div>
              <svg viewBox="0 0 350 190" style={{ width: '100%', display: 'block' }}>
                {insight.dados.map((v, j) => (
                  <rect
                    key={j}
                    className={'lp-bar' + (j >= insight.dados.length - 2 ? ' hi' : '')}
                    x={j * 52} y={180 - v * 1.7} width="36" height={v * 1.7} rx="7"
                  />
                ))}
              </svg>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-sec" style={{ paddingTop: 0 }}>
        <div className="lp-wrap">
          <div className="lp-eyebrow">Quem usa, aprova</div>
          <h2 className="lp-h2 disp">Não acredite só na nossa palavra</h2>
          <div className="lp-tgrid">
            {DEPOIMENTOS.map(([iniciais, cor, nome, papel, frase]) => (
              <div className="card lp-tcard" key={nome}>
                <div className="lp-stars">★★★★★</div>
                <p className="lp-quote mut">{frase}</p>
                <div className="lp-person">
                  <div className="lp-av" style={{ background: cor }}>{iniciais}</div>
                  <div>
                    <div className="lp-pname">{nome}</div>
                    <div className="lp-prole">{papel}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec" id="seguranca" style={{ paddingTop: 0 }}>
        <div className="lp-wrap">
          <div className="lp-eyebrow">Segurança e confiança</div>
          <h2 className="lp-h2 disp">Segurança levada a sério,<br />sem compromissos</h2>
          <p className="lp-sub mut">Seus dados financeiros pertencem a você. Nós apenas ajudamos a organizá-los.</p>
          <div className="lp-trust">
            {SEGURANCA.map(([icone, titulo, texto]) => (
              <div className="card lp-tr" key={titulo}>
                <div className="lp-fic"><Icone nome={icone} tam={18} /></div>
                <div className="lp-trt">{titulo}</div>
                <div className="lp-trd">{texto}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec" style={{ paddingTop: 0 }}>
        <div className="lp-wrap">
          <div className="lp-cta">
            <h2 className="lp-h2 disp" style={{ fontSize: 44, margin: 0 }}>Comece a economizar de forma inteligente</h2>
            <p className="lp-lede mut" style={{ fontSize: 17 }}>Gratuito para uso pessoal. Configure em menos de dois minutos.</p>
            <div className="lp-ctas" style={{ marginTop: 32 }}>
              <Link className="btn btn-primario" to="/cadastro">Criar conta gratuita</Link>
              <Link className="btn btn-fantasma" to="/entrar">Já tenho conta</Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="lp-foot">
        <div className="lp-wrap">
          <div className="lp-brand" style={{ fontSize: 13, color: 'var(--dim)', fontWeight: 400 }}>
            <span className="lp-logo" style={{ width: 22, height: 22, fontSize: 12 }}>S</span>
            © 2026 Smart Finance · Projeto de TCC
          </div>
          <div className="lp-links" style={{ display: 'flex' }}>
            <a className="lp-link" style={{ fontSize: 13 }} href="#recursos">Recursos</a>
            <a className="lp-link" style={{ fontSize: 13 }} href="#seguranca">Segurança</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
