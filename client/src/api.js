// Camada de acesso à API — adiciona o token JWT e trata erros
const BASE = '/api';

function token() {
  return localStorage.getItem('sf_token');
}

async function requisicao(caminho, opcoes = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opcoes.headers || {}) };
  const t = token();
  if (t) headers.Authorization = `Bearer ${t}`;

  const resposta = await fetch(BASE + caminho, { ...opcoes, headers });
  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    if (resposta.status === 401 && t) {
      // Sessão expirada: limpa e recarrega para voltar ao login
      localStorage.removeItem('sf_token');
      window.location.href = '/entrar';
    }
    throw new Error(dados.erro || 'Algo deu errado. Tente novamente.');
  }
  return dados;
}

export const api = {
  get: (caminho) => requisicao(caminho),
  post: (caminho, corpo) => requisicao(caminho, { method: 'POST', body: JSON.stringify(corpo) }),
  put: (caminho, corpo) => requisicao(caminho, { method: 'PUT', body: JSON.stringify(corpo) }),
  delete: (caminho, corpo) =>
    requisicao(caminho, { method: 'DELETE', body: corpo ? JSON.stringify(corpo) : undefined }),
};
