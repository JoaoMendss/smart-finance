// Formatação de valores e datas em pt-BR
export function moeda(valor) {
  return (valor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function dataCurta(data) {
  const civil = /^\d{4}-\d{2}-\d{2}$/.test(data);
  return new Date(civil ? data + 'T12:00:00' : data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export function dataCompleta(data) {
  return new Date(data).toLocaleDateString('pt-BR');
}

export function mesAtualISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function hojeISO(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function lerValor(valor) {
  const texto = String(valor).trim().replace(/^([+-]?)\s*R\$\s*/i, '$1');
  if (/^[+-]?(?:\d+|\d{1,3}(?:\.\d{3})+),\d{1,2}$/.test(texto)) {
    return Number(texto.replace(/\./g, '').replace(',', '.'));
  }
  if (/^[+-]?\d{1,3}(?:\.\d{3})+$/.test(texto)) return Number(texto.replace(/\./g, ''));
  return /^[+-]?\d+(?:\.\d{1,2})?$/.test(texto) ? Number(texto) : NaN;
}

export function nomeMes(mesISO) {
  const [ano, mes] = mesISO.split('-').map(Number);
  return new Date(ano, mes - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

export function saudacao() {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function iniciais(nome) {
  return (nome || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}
