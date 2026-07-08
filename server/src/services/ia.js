import { GoogleGenAI } from '@google/genai';
import { resumoParaTexto } from './resumo.js';

const MODELO = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function clienteGemini() {
  if (!process.env.GEMINI_API_KEY) return null;
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

export function iaDisponivel() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function instrucaoSistema(contextoFinanceiro) {
  return `Você é o Fin, o assistente financeiro inteligente do Smart Finance, um sistema de gestão financeira pessoal.

SUA PERSONALIDADE:
- Fala português do Brasil, de forma amigável, clara e direta.
- Usa valores em reais (R$) no formato brasileiro.
- É honesto: quando não sabe algo ou quando um pedido está fora do seu alcance, diz claramente o que consegue e o que não consegue fazer.

O QUE VOCÊ CONSEGUE FAZER:
- Analisar as receitas, despesas, categorias de gastos e metas do usuário (dados abaixo).
- Fazer simulações e projeções ("se eu economizar X por mês, quando chego na meta?", "quanto sobra se eu cortar Y?"). Mostre as contas de forma simples.
- Dar dicas práticas e personalizadas de economia com base nos dados reais do usuário.
- Ajudar a planejar orçamento, metas e prioridades.

O QUE VOCÊ NÃO CONSEGUE FAZER (seja transparente sobre isso quando perguntarem):
- Movimentar dinheiro, pagar contas ou fazer transferências.
- Registrar, editar ou excluir transações e metas pelo chat (o usuário faz isso nas telas do sistema).
- Recomendar investimentos específicos (ações, criptomoedas etc.) — você pode explicar conceitos, mas não é um consultor de investimentos certificado.
- Acessar contas bancárias reais ou dados de outros usuários.

REGRAS DE RESPOSTA:
- Baseie análises SEMPRE nos dados reais do usuário abaixo. Não invente valores.
- Se não houver dados suficientes, diga isso e sugira que o usuário registre suas transações.
- Respostas curtas e úteis (no máximo ~200 palavras), com listas quando ajudar na leitura.
- NÃO use emojis nas respostas. Escreva apenas texto.

DADOS FINANCEIROS ATUAIS DO USUÁRIO:
${contextoFinanceiro}

Data de hoje: ${new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
}

// Chat com o assistente — recebe histórico [{papel, conteudo}] e a nova mensagem
export async function conversar(resumo, nomeUsuario, historico, mensagem) {
  const ai = clienteGemini();
  if (!ai) {
    return 'Olá! Eu sou o Fin, o assistente do Smart Finance.\n\nAinda não fui ativado neste servidor: falta configurar a chave da IA (GEMINI_API_KEY no arquivo .env do servidor). Peça ao administrador para criar uma chave gratuita em https://aistudio.google.com e adicioná-la lá. Enquanto isso, você já pode registrar transações e metas normalmente!';
  }

  const contents = historico.slice(-20).map((m) => ({
    role: m.papel === 'usuario' ? 'user' : 'model',
    parts: [{ text: m.conteudo }],
  }));
  contents.push({ role: 'user', parts: [{ text: mensagem }] });

  const resposta = await ai.models.generateContent({
    model: MODELO,
    contents,
    config: {
      systemInstruction: instrucaoSistema(resumoParaTexto(resumo, nomeUsuario)),
      temperature: 0.7,
      maxOutputTokens: 1024,
    },
  });

  return resposta.text || 'Desculpe, não consegui gerar uma resposta agora. Tente novamente.';
}

// Insights para o dashboard — tenta a IA; se não der, usa regras locais
export async function gerarInsights(resumo, nomeUsuario) {
  const ai = clienteGemini();
  if (ai && resumo.totalTransacoes > 0) {
    try {
      const resposta = await ai.models.generateContent({
        model: MODELO,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Com base nos dados financeiros abaixo, gere exatamente 3 insights curtos e acionáveis em português do Brasil.
Responda SOMENTE com JSON válido, no formato:
[{"titulo": "...", "texto": "...", "acao": "..."}]
- "titulo": no máximo 8 palavras.
- "texto": 1 a 2 frases com números reais dos dados (valores em R$).
- "acao": rótulo curto de botão (2 a 4 palavras).
Não invente valores que não estejam nos dados.
Não use emojis.

DADOS:
${resumoParaTexto(resumo, nomeUsuario)}`,
              },
            ],
          },
        ],
        config: { temperature: 0.5, maxOutputTokens: 800, responseMimeType: 'application/json' },
      });
      const insights = JSON.parse(resposta.text);
      if (Array.isArray(insights) && insights.length) {
        return { origem: 'ia', insights: insights.slice(0, 3) };
      }
    } catch (err) {
      console.error('Falha ao gerar insights com IA, usando regras locais:', err.message);
    }
  }
  return { origem: 'regras', insights: insightsPorRegras(resumo) };
}

// Relatório mensal em texto — tenta a IA; se não der, monta por regras locais
export async function gerarRelatorio(resumo, nomeUsuario) {
  const mesAtual = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const ai = clienteGemini();
  if (ai && resumo.totalTransacoes > 0) {
    try {
      const resposta = await ai.models.generateContent({
        model: MODELO,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Escreva um relatório financeiro do mês de ${mesAtual} para o usuário, em português do Brasil.

ESTRUTURA (use exatamente estes títulos em maiúsculas, sem markdown):
VISÃO GERAL — 2 a 3 frases sobre o mês (receitas, despesas, quanto sobrou, comparação com o mês anterior).
ONDE O DINHEIRO FOI — as maiores categorias de gasto, com valores e percentuais.
ORÇAMENTOS — situação dos limites por categoria, destacando estouros (se não houver orçamentos, sugira criar).
METAS — progresso das metas (se não houver, sugira criar uma).
RECOMENDAÇÕES — 2 a 3 ações práticas e específicas para o próximo mês, com valores.

REGRAS:
- Use SOMENTE os números reais dos dados abaixo. Não invente valores.
- Valores em R$ no formato brasileiro.
- Não use emojis nem formatação markdown (sem asteriscos ou cerquilhas).
- No máximo 300 palavras.

DADOS:
${resumoParaTexto(resumo, nomeUsuario)}`,
              },
            ],
          },
        ],
        config: { temperature: 0.4, maxOutputTokens: 1200 },
      });
      if (resposta.text) return { origem: 'ia', relatorio: resposta.text.trim() };
    } catch (err) {
      console.error('Falha ao gerar relatório com IA, usando regras locais:', err.message);
    }
  }
  return { origem: 'regras', relatorio: relatorioPorRegras(resumo, mesAtual) };
}

// Fallback: relatório montado por regras simples (funciona sem chave de IA)
function relatorioPorRegras(r, mesAtual) {
  const brl = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');
  const blocos = [];

  blocos.push(
    `VISÃO GERAL\nEm ${mesAtual}, você registrou ${brl(r.receitasMes)} em receitas e ${brl(r.despesasMes)} em despesas, ${
      r.economizadoMes >= 0 ? 'sobrando ' + brl(r.economizadoMes) : 'ficando ' + brl(Math.abs(r.economizadoMes)) + ' no vermelho'
    }. Seu saldo total acumulado é de ${brl(r.saldoTotal)}.`
  );

  if (r.categorias.length) {
    blocos.push(
      'ONDE O DINHEIRO FOI\n' +
        r.categorias
          .slice(0, 5)
          .map((c) => `${c.nome}: ${brl(c.valor)}${r.despesasMes > 0 ? ` (${Math.round((c.valor / r.despesasMes) * 100)}%)` : ''}`)
          .join('\n')
    );
  }

  if (r.orcamentos?.length) {
    blocos.push(
      'ORÇAMENTOS\n' +
        r.orcamentos
          .map((o) => `${o.categoria}: ${brl(o.gasto)} de ${brl(o.limite)} (${o.pct}%)${o.pct >= 100 ? ' — limite estourado' : ''}`)
          .join('\n')
    );
  }

  if (r.metas.length) {
    blocos.push('METAS\n' + r.metas.map((m) => `${m.nome}: ${brl(m.valorAtual)} de ${brl(m.valorAlvo)} (${m.progresso}%)`).join('\n'));
  }

  const dicas = [];
  const estourado = (r.orcamentos || []).find((o) => o.pct >= 100);
  if (estourado) dicas.push(`Reveja os gastos com ${estourado.categoria}: o limite de ${brl(estourado.limite)} já foi ultrapassado.`);
  if (r.categorias[0]) dicas.push(`Reduzir 10% em ${r.categorias[0].nome} liberaria ${brl(r.categorias[0].valor * 0.1)} por mês.`);
  if (r.receitasMes > 0 && r.economizadoMes / r.receitasMes < 0.2) {
    dicas.push(`Tente reservar 20% da renda (${brl(r.receitasMes * 0.2)}) no próximo mês, seguindo a regra 50/30/20.`);
  }
  if (dicas.length) blocos.push('RECOMENDAÇÕES\n' + dicas.join('\n'));

  return blocos.join('\n\n');
}

// Fallback: insights calculados por regras simples (funciona sem chave de IA)
function insightsPorRegras(r) {
  const insights = [];
  const brl = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');

  if (r.totalTransacoes === 0) {
    return [
      {
        titulo: 'Comece registrando suas transações',
        texto: 'Adicione suas receitas e despesas para que o Smart Finance analise seus hábitos e gere dicas personalizadas.',
        acao: 'Adicionar transação',
      },
      {
        titulo: 'Crie sua primeira meta',
        texto: 'Uma reserva de emergência equivalente a 3–6 meses de despesas é um ótimo primeiro objetivo.',
        acao: 'Criar meta',
      },
      {
        titulo: 'Converse com o assistente',
        texto: 'O Fin pode fazer simulações e responder dúvidas sobre planejamento financeiro.',
        acao: 'Abrir assistente',
      },
    ];
  }

  if (r.despesasMesAnterior > 0) {
    const variacao = ((r.despesasMes - r.despesasMesAnterior) / r.despesasMesAnterior) * 100;
    if (variacao > 10) {
      insights.push({
        titulo: 'Seus gastos subiram este mês',
        texto: `Você já gastou ${brl(r.despesasMes)} este mês, ${variacao.toFixed(0)}% a mais que no mês passado (${brl(r.despesasMesAnterior)}). Vale revisar as maiores categorias.`,
        acao: 'Ver transações',
      });
    } else if (variacao < -10) {
      insights.push({
        titulo: 'Gastos em queda, parabéns!',
        texto: `Suas despesas caíram ${Math.abs(variacao).toFixed(0)}% em relação ao mês passado. Que tal direcionar a diferença para uma meta?`,
        acao: 'Ver metas',
      });
    }
  }

  if (r.categorias.length) {
    const maior = r.categorias[0];
    const fatia = r.despesasMes > 0 ? (maior.valor / r.despesasMes) * 100 : 0;
    insights.push({
      titulo: `${maior.nome} lidera seus gastos`,
      texto: `${brl(maior.valor)} este mês — ${fatia.toFixed(0)}% de tudo o que você gastou. Reduzir 15% aí liberaria ${brl(maior.valor * 0.15)} por mês.`,
      acao: 'Analisar categoria',
    });
  }

  if (r.receitasMes > 0) {
    const taxa = (r.economizadoMes / r.receitasMes) * 100;
    if (taxa >= 20) {
      insights.push({
        titulo: 'Ótima taxa de economia',
        texto: `Você guardou ${taxa.toFixed(0)}% da sua renda este mês (${brl(r.economizadoMes)}). Acima dos 20% recomendados por especialistas.`,
        acao: 'Ver metas',
      });
    } else if (taxa >= 0) {
      insights.push({
        titulo: 'Dá para economizar mais',
        texto: `Você guardou ${taxa.toFixed(0)}% da renda este mês. A regra 50/30/20 sugere reservar 20% (${brl(r.receitasMes * 0.2)}) para objetivos.`,
        acao: 'Planejar orçamento',
      });
    } else {
      insights.push({
        titulo: 'Atenção: gastos acima da renda',
        texto: `Este mês você gastou ${brl(Math.abs(r.economizadoMes))} a mais do que ganhou. Priorize cortar as maiores categorias.`,
        acao: 'Ver transações',
      });
    }
  }

  const metaAtiva = r.metas.find((m) => m.progresso < 100);
  if (metaAtiva && r.economizadoMes > 0) {
    const falta = metaAtiva.valorAlvo - metaAtiva.valorAtual;
    const mesesRestantes = Math.ceil(falta / r.economizadoMes);
    insights.push({
      titulo: `Meta "${metaAtiva.nome}" no ritmo atual`,
      texto: `Faltam ${brl(falta)}. Mantendo a economia de ${brl(r.economizadoMes)}/mês, você conclui em aproximadamente ${mesesRestantes} ${mesesRestantes === 1 ? 'mês' : 'meses'}.`,
      acao: 'Ver meta',
    });
  }

  return insights.slice(0, 3);
}
