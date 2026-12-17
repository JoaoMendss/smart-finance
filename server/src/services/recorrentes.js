import Transaction from '../models/Transaction.js';

const emAndamento = new Map();
const numeroMes = (data) => data.getFullYear() * 12 + data.getMonth();

// As versões anteriores marcavam todas as ocorrências como modelos.
async function atualizarSeriesAntigas(recorrentes) {
  const grupos = new Map();
  const ativas = recorrentes.filter((t) => t.diaRecorrencia !== undefined);
  for (const t of recorrentes) {
    if (t.diaRecorrencia !== undefined) continue;
    const chave = JSON.stringify([t.tipo, t.categoria, t.descricao, t.valor]);
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(t);
  }
  for (const grupo of grupos.values()) {
    const modelo = grupo.at(-1);
    const anteriores = grupo.slice(0, -1).map((t) => t._id);
    modelo.diaRecorrencia = grupo[0].data.getDate();
    if (anteriores.length) {
      await Transaction.updateMany(
        { _id: { $in: anteriores } },
        { recorrente: false, origemRecorrente: modelo._id },
      );
    }
    await modelo.save();
    ativas.push(modelo);
  }
  return ativas;
}

async function gerarOcorrencias(usuario) {
  const recorrentes = await Transaction.find({ usuario, recorrente: true }).sort({ data: 1, _id: 1 });
  const modelos = await atualizarSeriesAntigas(recorrentes);
  const hoje = new Date();
  const mesAtual = numeroMes(hoje);
  for (const t of modelos) {
    const inicio = Math.max(numeroMes(t.data), t.ultimoMesRecorrente ?? 0);
    for (let mes = inicio + 1; mes <= mesAtual; mes++) {
      const ano = Math.floor(mes / 12);
      const indiceMes = mes % 12;
      const ultimoDia = new Date(ano, indiceMes + 1, 0).getDate();
      const dia = Math.min(t.diaRecorrencia, ultimoDia);
      if (mes === mesAtual && dia > hoje.getDate()) break;
      const data = new Date(ano, indiceMes, dia, 12);
      await Transaction.updateOne(
        { origemRecorrente: t._id, mesRecorrente: mes },
        { $setOnInsert: { usuario, tipo: t.tipo, descricao: t.descricao, categoria: t.categoria, valor: t.valor, data, createdAt: hoje, updatedAt: hoje } },
        { upsert: true, timestamps: false },
      );
      await Transaction.updateOne({ _id: t._id }, { $max: { ultimoMesRecorrente: mes } }, { timestamps: false });
    }
  }
}

export function processarRecorrentes(usuario) {
  const chave = String(usuario);
  if (!emAndamento.has(chave)) {
    emAndamento.set(chave, gerarOcorrencias(usuario).finally(() => emAndamento.delete(chave)));
  }
  return emAndamento.get(chave);
}
