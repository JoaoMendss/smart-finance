import Transaction from '../models/Transaction.js';
import Goal from '../models/Goal.js';
import Budget from '../models/Budget.js';
import { processarRecorrentes } from './recorrentes.js';

// Monta o retrato financeiro do usuário: usado pelo dashboard e como contexto da IA
export async function montarResumoFinanceiro(usuarioId) {
  const agora = new Date();
  const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1);
  const fimMes = new Date(agora.getFullYear(), agora.getMonth() + 1, 1);
  const inicioMesAnterior = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
  const inicio6Meses = new Date(agora.getFullYear(), agora.getMonth() - 5, 1);

  await processarRecorrentes(usuarioId);
  const [todas, metas, budgets] = await Promise.all([
    Transaction.find({ usuario: usuarioId }).sort({ data: -1, createdAt: -1 }),
    Goal.find({ usuario: usuarioId }),
    Budget.find({ usuario: usuarioId }).sort({ categoria: 1 }),
  ]);

  let saldoTotal = 0;
  for (const t of todas) saldoTotal += t.tipo === 'receita' ? t.valor : -t.valor;

  const transacoes6m = todas.filter((t) => t.data >= inicio6Meses && t.data < fimMes);
  const doMes = transacoes6m.filter((t) => t.data >= inicioMes);
  const doMesAnterior = transacoes6m.filter((t) => t.data >= inicioMesAnterior && t.data < inicioMes);

  const soma = (lista, tipo) => lista.filter((t) => t.tipo === tipo).reduce((a, t) => a + t.valor, 0);

  const receitasMes = soma(doMes, 'receita');
  const despesasMes = soma(doMes, 'despesa');
  const receitasMesAnterior = soma(doMesAnterior, 'receita');
  const despesasMesAnterior = soma(doMesAnterior, 'despesa');

  // Gastos por categoria no mês atual
  const porCategoria = {};
  for (const t of doMes) {
    if (t.tipo !== 'despesa') continue;
    porCategoria[t.categoria] = (porCategoria[t.categoria] || 0) + t.valor;
  }
  const categorias = Object.entries(porCategoria)
    .map(([nome, valor]) => ({ nome, valor: Number(valor.toFixed(2)) }))
    .sort((a, b) => b.valor - a.valor);

  // Orçamentos: limite mensal x gasto do mês em cada categoria
  const orcamentos = budgets.map((b) => {
    const gasto = Number((porCategoria[b.categoria] || 0).toFixed(2));
    return {
      categoria: b.categoria,
      limite: b.limite,
      gasto,
      pct: Math.round((gasto / b.limite) * 100),
    };
  });

  // Série mensal (últimos 6 meses) para o gráfico de barras
  const meses = [];
  for (let i = 5; i >= 0; i--) {
    const ref = new Date(agora.getFullYear(), agora.getMonth() - i, 1);
    const fim = new Date(agora.getFullYear(), agora.getMonth() - i + 1, 1);
    const doPeriodo = transacoes6m.filter((t) => t.data >= ref && t.data < fim);
    meses.push({
      rotulo: ref.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
      receitas: Number(soma(doPeriodo, 'receita').toFixed(2)),
      despesas: Number(soma(doPeriodo, 'despesa').toFixed(2)),
    });
  }

  return {
    saldoTotal: Number(saldoTotal.toFixed(2)),
    receitasMes: Number(receitasMes.toFixed(2)),
    despesasMes: Number(despesasMes.toFixed(2)),
    economizadoMes: Number((receitasMes - despesasMes).toFixed(2)),
    receitasMesAnterior: Number(receitasMesAnterior.toFixed(2)),
    despesasMesAnterior: Number(despesasMesAnterior.toFixed(2)),
    categorias,
    orcamentos,
    meses,
    metas: metas.map((m) => ({
      id: m._id,
      nome: m.nome,
      icone: m.icone,
      valorAlvo: m.valorAlvo,
      valorAtual: m.valorAtual,
      prazo: m.prazo,
      progresso: m.valorAtual >= m.valorAlvo ? 100 : Math.min(99, Math.round((m.valorAtual / m.valorAlvo) * 100)),
    })),
    ultimasTransacoes: todas.slice(0, 8).map((t) => ({
      id: t._id,
      tipo: t.tipo,
      descricao: t.descricao,
      categoria: t.categoria,
      valor: t.valor,
      data: t.data,
    })),
    totalTransacoes: todas.length,
  };
}

// Versão em texto do resumo, para dar contexto à IA
export function resumoParaTexto(r, nomeUsuario) {
  const linhas = [];
  linhas.push(`Usuário: ${nomeUsuario}`);
  linhas.push(`Saldo total acumulado: R$ ${r.saldoTotal.toFixed(2)}`);
  linhas.push(`Mês atual — receitas: R$ ${r.receitasMes.toFixed(2)}, despesas: R$ ${r.despesasMes.toFixed(2)}, economizado: R$ ${r.economizadoMes.toFixed(2)}`);
  linhas.push(`Mês anterior — receitas: R$ ${r.receitasMesAnterior.toFixed(2)}, despesas: R$ ${r.despesasMesAnterior.toFixed(2)}`);

  if (r.categorias.length) {
    linhas.push('Gastos do mês por categoria: ' + r.categorias.map((c) => `${c.nome} R$ ${c.valor.toFixed(2)}`).join(', '));
  }
  if (r.orcamentos?.length) {
    linhas.push('Orçamentos do mês (limite de gasto por categoria): ' + r.orcamentos.map((o) => `${o.categoria} R$ ${o.gasto.toFixed(2)} de R$ ${o.limite.toFixed(2)} (${o.pct}% usado)`).join('; '));
  }
  if (r.meses.length) {
    linhas.push('Histórico mensal (receitas/despesas): ' + r.meses.map((m) => `${m.rotulo}: R$ ${m.receitas}/R$ ${m.despesas}`).join('; '));
  }
  if (r.metas.length) {
    linhas.push('Metas: ' + r.metas.map((m) => `${m.nome} (R$ ${m.valorAtual.toFixed(2)} de R$ ${m.valorAlvo.toFixed(2)}, ${m.progresso}%${m.prazo ? ', prazo ' + new Date(m.prazo).toLocaleDateString('pt-BR') : ''})`).join('; '));
  } else {
    linhas.push('Metas: nenhuma cadastrada ainda.');
  }
  if (r.ultimasTransacoes.length) {
    linhas.push('Últimas transações: ' + r.ultimasTransacoes.map((t) => `${t.descricao} (${t.categoria}) ${t.tipo === 'receita' ? '+' : '-'}R$ ${t.valor.toFixed(2)} em ${new Date(t.data).toLocaleDateString('pt-BR')}`).join('; '));
  } else {
    linhas.push('Nenhuma transação registrada ainda.');
  }
  return linhas.join('\n');
}
