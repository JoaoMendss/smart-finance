import Transaction from '../models/Transaction.js';

// Lança automaticamente as transações marcadas como recorrentes nos meses que
// ainda não têm ocorrência (materialização preguiçosa: roda ao carregar as listas).
export async function processarRecorrentes(usuarioId) {
  const recorrentes = await Transaction.find({ usuario: usuarioId, recorrente: true }).sort({ data: 1 });
  if (!recorrentes.length) return 0;

  // Fica só com a ocorrência mais recente de cada série
  // (série = mesma descrição, tipo, categoria e valor)
  const series = new Map();
  for (const t of recorrentes) {
    series.set(`${t.tipo}|${t.categoria}|${t.descricao}|${t.valor}`, t);
  }

  const agora = new Date();
  const mesAtual = agora.getFullYear() * 12 + agora.getMonth();
  const novas = [];

  for (const ultima of series.values()) {
    let mes = ultima.data.getFullYear() * 12 + ultima.data.getMonth();
    let geradas = 0;
    while (mes < mesAtual && geradas < 24) {
      mes += 1;
      geradas += 1;
      const ano = Math.floor(mes / 12);
      const indiceMes = mes % 12;
      // Mantém o dia do lançamento original, respeitando meses mais curtos
      const ultimoDia = new Date(ano, indiceMes + 1, 0).getDate();
      novas.push({
        usuario: usuarioId,
        tipo: ultima.tipo,
        descricao: ultima.descricao,
        categoria: ultima.categoria,
        valor: ultima.valor,
        data: new Date(ano, indiceMes, Math.min(ultima.data.getDate(), ultimoDia), 12),
        recorrente: true,
      });
    }
  }

  if (novas.length) await Transaction.insertMany(novas);
  return novas.length;
}
