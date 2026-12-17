// Interpretação de extratos bancários em CSV (Nubank, Inter, exportação do próprio app etc.)

// Remove acentos e baixa a caixa para comparações
function normalizar(texto) {
  return String(texto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// Divide o CSV em linhas/células respeitando aspas
function analisarCSV(texto, separador) {
  const linhas = [];
  let linha = [];
  let celula = '';
  let dentroAspas = false;

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (dentroAspas) {
      if (c === '"' && texto[i + 1] === '"') { celula += '"'; i++; }
      else if (c === '"') dentroAspas = false;
      else celula += c;
    } else if (c === '"') {
      dentroAspas = true;
    } else if (c === separador) {
      linha.push(celula); celula = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      linha.push(celula); celula = '';
      if (linha.some((v) => v.trim() !== '')) linhas.push(linha);
      linha = [];
    } else {
      celula += c;
    }
  }
  linha.push(celula);
  if (dentroAspas) throw new Error('O CSV contém um campo entre aspas que não foi fechado.');
  if (linha.some((v) => v.trim() !== '')) linhas.push(linha);
  return linhas;
}

// Detecta o separador mais frequente na primeira linha (fora de aspas)
// "1.234,56" | "-R$ 48,40" | "1234.56" → número
function interpretarValor(bruto) {
  let s = String(bruto).trim().replace(/r\$\s?/i, '').replace(/\s/g, '').replace(/^\((.+)\)$/, '-$1');
  if (!s) return NaN;
  const temVirgula = s.includes(',');
  const temPonto = s.includes('.');
  if (temVirgula && temPonto) {
    // O último símbolo é o decimal
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
  } else if (temVirgula) {
    s = s.replace(',', '.');
  }
  return /^[+-]?\d+(?:\.\d+)?$/.test(s) ? Number(s) : NaN;
}

// "25/12/2025" | "2025-12-25" → "2025-12-25" (ou null)
function interpretarData(bruto) {
  const s = String(bruto).trim();
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})(?:$|[T ])/);
  const br = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})(?:$|\s)/);
  const data = iso?.[1] || (br && `${br[3].length === 2 ? '20' + br[3] : br[3]}-${br[2].padStart(2, '0')}-${br[1].padStart(2, '0')}`);
  if (!data) return null;
  const valor = new Date(data + 'T00:00:00Z');
  return Number.isFinite(valor.valueOf()) && valor.toISOString().slice(0, 10) === data ? data : null;
}

// Regras simples de categorização por palavra-chave na descrição
const REGRAS_CATEGORIA = [
  ['Assinaturas', /netflix|spotify|prime|disney|hbo|\bmax\b|globoplay|youtube|icloud|google one|deezer|crunchyroll|assinatura/],
  ['Transporte', /\buber\b|\b99\b|taxi|posto|combustivel|gasolina|estacionamento|metro\b|onibus|pedagio|bilhete unico|recarga.*transporte/],
  ['Alimentação', /ifood|rappi|restaurante|lanchonete|mercado|supermercad|padaria|acougue|hortifruti|pizzaria|burger|hamburgue|cafeteria|\bcafe\b|food|atacadao|carrefour|assai|\bpao\b/],
  ['Moradia', /aluguel|condominio|energia|\bluz\b|enel|light\b|\bcemig\b|\bcopel\b|agua|sabesp|sanea|\bgas\b|internet|fibra|imobiliaria|iptu/],
  ['Saúde', /farmacia|drogaria|drogasil|pague menos|hospital|clinica|laboratorio|consulta|dentista|unimed|hapvida|amil|academia|smartfit/],
  ['Educação', /escola|colegio|faculdade|universidade|curso|udemy|alura|kultivi|livraria|mensalidade/],
  ['Lazer', /cinema|cinemark|show|ingresso|steam|playstation|xbox|nintendo|\bbar\b|balada|hotel|airbnb|viagem|parque/],
  ['Compras', /shopping|amazon|shopee|mercado livre|mercadolivre|magalu|magazine|americanas|aliexpress|shein|casas bahia|\bloja\b/],
  ['Salário', /salario|folha de pagamento|provento|remuneracao/],
  ['Freelance', /freela|freelance|servico prestado|honorario|\bpj\b/],
  ['Investimentos', /rendimento|dividendo|juros|resgate|aplicacao|tesouro|\bcdb\b|corretora|xp invest|nuinvest|\brico\b|clear/],
];

export function categorizar(descricao, tipo) {
  const d = normalizar(descricao);
  for (const [categoria, regra] of REGRAS_CATEGORIA) {
    if (regra.test(d)) {
      // Categorias de receita e despesa não se misturam
      const deReceita = ['Salário', 'Freelance', 'Investimentos'].includes(categoria);
      if ((tipo === 'receita') === deReceita) return categoria;
    }
  }
  return 'Outros';
}

const COLUNAS_DATA = ['data', 'date', 'dt lancamento', 'data lancamento', 'data do lancamento', 'data da compra'];
const COLUNAS_VALOR = ['valor', 'amount', 'montante', 'value', 'valor (r$)'];
const COLUNAS_DESC = ['descricao', 'historico', 'title', 'titulo', 'lancamento', 'estabelecimento', 'description', 'memo', 'identificacao'];
const COLUNAS_TIPO = ['tipo', 'type'];
const COLUNAS_CATEGORIA = ['categoria', 'category'];

function acharColuna(cabecalho, candidatos) {
  const colunas = cabecalho.map((c) => normalizar(c).trim());
  for (const candidato of candidatos) {
    const indice = colunas.indexOf(candidato);
    if (indice !== -1) return indice;
  }
  return -1;
}

/**
 * Interpreta o texto de um CSV de extrato.
 * Retorna { transacoes, ignoradas } ou lança Error com mensagem amigável.
 */
export function interpretarExtrato(texto) {
  const limpo = texto.replace(/^\uFEFF/, '');
  const opcoes = [';', ',', '\t'].map((sep) => analisarCSV(limpo, sep));
  const linhas = opcoes.find(([colunas]) => colunas && acharColuna(colunas, COLUNAS_DATA) >= 0
    && acharColuna(colunas, COLUNAS_VALOR) >= 0)
    || opcoes.find(([colunas]) => colunas?.length >= 3);
  if (!linhas?.length) throw new Error('O arquivo precisa ter colunas de data, valor e descrição.');

  const cabecalho = linhas[0];
  let colData = acharColuna(cabecalho, COLUNAS_DATA);
  let colValor = acharColuna(cabecalho, COLUNAS_VALOR);
  let colDesc = acharColuna(cabecalho, COLUNAS_DESC);
  const colTipo = acharColuna(cabecalho, COLUNAS_TIPO);
  const colCategoria = acharColuna(cabecalho, COLUNAS_CATEGORIA);
  const cartaoNubank = cabecalho.map((c) => normalizar(c).trim()).join(',') === 'date,title,amount';
  let dados = linhas.slice(1);

  // Sem cabeçalho reconhecível: tenta deduzir pelas próprias células (data, valor, descrição)
  if (colData === -1 || colValor === -1) {
    const amostra = linhas[0];
    colData = amostra.findIndex((c) => interpretarData(c));
    colValor = amostra.findIndex((c, i) => i !== colData && Number.isFinite(interpretarValor(c)));
    colDesc = amostra.findIndex((c, i) => i !== colData && i !== colValor && c.trim());
    dados = linhas;
    if (colData === -1 || colValor === -1 || colDesc === -1) {
      throw new Error('Não reconheci as colunas do arquivo. Ele precisa ter colunas de data, valor e descrição.');
    }
  }
  if (colDesc === -1) colDesc = cabecalho.findIndex((c, i) => i !== colData && i !== colValor && i !== colTipo && i !== colCategoria);
  if (colDesc === -1) throw new Error('Não encontrei a coluna de descrição.');

  const transacoes = [];
  let ignoradas = 0;

  for (const linha of dados) {
    const data = interpretarData(linha[colData]);
    const valorBruto = interpretarValor(linha[colValor]);
    const descricao = String(linha[colDesc] || '').trim().slice(0, 120);

    if (!data || !Number.isFinite(valorBruto) || Math.abs(valorBruto) < 0.005 || !descricao) { ignoradas++; continue; }

    let tipo;
    if (colTipo !== -1 && linha[colTipo]) {
      const t = normalizar(linha[colTipo]);
      tipo = t.includes('receita') || t.includes('credit') || t.includes('entrada') ? 'receita' : 'despesa';
    } else {
      const despesa = cartaoNubank ? valorBruto > 0 : valorBruto < 0;
      tipo = despesa ? 'despesa' : 'receita';
    }

    const categoria = colCategoria !== -1 && linha[colCategoria]
      ? String(linha[colCategoria]).trim()
      : categorizar(descricao, tipo);

    transacoes.push({ tipo, descricao, categoria, valor: Math.abs(valorBruto), data });
  }

  if (transacoes.length === 0) {
    throw new Error('Nenhuma transação válida foi encontrada no arquivo.');
  }
  return { transacoes, ignoradas };
}
