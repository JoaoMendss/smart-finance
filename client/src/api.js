// Camada de acesso à API — adiciona o token JWT e trata erros
const BASE = '/api';

function token() {
  return localStorage.getItem('sf_token');
}

async function requisicao(caminho, opcoes = {}, formato = 'json') {
  const headers = opcoes.body ? { 'Content-Type': 'application/json' } : {};
  const t = token();
  if (t) headers.Authorization = `Bearer ${t}`;

  let resposta;
  try {
    resposta = await fetch(BASE + caminho, { ...opcoes, headers });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new Error('Não foi possível conectar à API do Smart Finance.');
  }

  if (!resposta.ok) {
    const dados = await resposta.json().catch(() => ({}));
    if (resposta.status === 401 && t && t === token() && !['/auth/login', '/auth/google'].includes(caminho)) {
      // Sessão expirada: limpa e recarrega para voltar ao login
      localStorage.removeItem('sf_token');
      window.location.href = '/entrar';
    }
    throw Object.assign(new Error(dados.erro || 'Não foi possível concluir a operação. Tente novamente.'), {
      status: resposta.status,
    });
  }
  if (formato === 'blob') return resposta.blob();
  return resposta.json().catch(() => { throw new Error('A API devolveu uma resposta inesperada.'); });
}

export const api = {
  get: (caminho, opcoes) => requisicao(caminho, opcoes),
  baixar: (caminho) => requisicao(caminho, {}, 'blob'),
  post: (caminho, corpo) => requisicao(caminho, { method: 'POST', body: JSON.stringify(corpo) }),
  put: (caminho, corpo) => requisicao(caminho, { method: 'PUT', body: JSON.stringify(corpo) }),
  delete: (caminho, corpo) =>
    requisicao(caminho, { method: 'DELETE', body: corpo ? JSON.stringify(corpo) : undefined }),
};
