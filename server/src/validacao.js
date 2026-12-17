export function erroEntrada(mensagem) {
  return Object.assign(new Error(mensagem), { status: 400, entradaInvalida: true });
}

export function valorMonetario(valor, minimo = 0.01) {
  const numero = typeof valor === 'number' || (typeof valor === 'string' && valor.trim())
    ? Number(valor)
    : NaN;
  const centavos = Math.round(numero * 100);
  const arredondado = centavos / 100;
  if (!Number.isSafeInteger(centavos) || arredondado < minimo) {
    throw erroEntrada('Informe um valor monetário válido.');
  }
  return arredondado;
}

export function dataCivil(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    throw erroEntrada('Informe uma data válida.');
  }
  const [ano, mes, dia] = valor.split('-').map(Number);
  const data = new Date(valor + 'T12:00:00');
  if (ano < 1000 || data.getFullYear() !== ano || data.getMonth() + 1 !== mes || data.getDate() !== dia) {
    throw erroEntrada('Informe uma data válida.');
  }
  return data;
}

export function limitesMes(data = new Date()) {
  return {
    $gte: new Date(data.getFullYear(), data.getMonth(), 1),
    $lt: new Date(data.getFullYear(), data.getMonth() + 1, 1),
  };
}
