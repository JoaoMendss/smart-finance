# 💰 Smart Finance

Sistema de gestão financeira pessoal com assistente de IA — projeto de TCC.

O diferencial é o **Fin**, um assistente de inteligência artificial que analisa suas receitas, despesas e metas para dar sugestões personalizadas, fazer simulações, gerar insights automáticos e conversar com você por chat — sempre deixando claro o que ele consegue e o que não consegue fazer.

## ✨ Funcionalidades

- **Painel (dashboard)** — saldo total, receitas/despesas do mês, valor economizado, gráfico de barras dos últimos 6 meses, gráfico de rosca por categoria e insight de IA em destaque
- **Orçamentos por categoria** — defina um limite mensal de gasto por categoria e acompanhe barras de progresso que mudam de cor conforme o limite se aproxima (o Fin também considera os limites nas análises)
- **Transações** — cadastro de receitas e despesas com categoria, filtros por mês/tipo/categoria/busca, edição e exclusão
- **Transações recorrentes** — marque contas fixas (aluguel, assinaturas, salário) para serem lançadas automaticamente todo mês
- **Metas** — objetivos de economia com ícone, valor alvo, prazo, barra de progresso e aportes ("guardar dinheiro")
- **Assistente Fin (IA)** — chat em português que analisa seus dados reais, responde perguntas, faz simulações e dá dicas; gera insights automáticos no painel
- **Relatório mensal** — texto gerado pela IA com visão geral do mês, maiores gastos, situação dos orçamentos, metas e recomendações práticas
- **Importar/exportar extrato** — importe o CSV do seu banco (Nubank, Inter etc.) com categorização automática para a IA analisar os meses anteriores; exporte todas as transações em CSV
- **Modo escuro** — alternância entre tema claro e escuro em todo o site, com preferência salva
- **Responsivo** — no celular, a navegação vira uma barra inferior estilo aplicativo
- **Autenticação** — cadastro/login com e-mail e senha ou com conta Google
- **Perfil e privacidade (LGPD)** — edite seu nome, troque ou defina senha e exclua a conta com todos os dados de forma permanente, em conformidade com a Lei Geral de Proteção de Dados
- **Modo local do Fin** — sem chave do Gemini, o chat responde a perguntas sobre saldo, gastos, orçamentos e metas e calcula projeções simples. Insights e relatórios também são calculados localmente.

## 🛠 Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Front-end | React 18 (JavaScript) + Vite + CSS puro |
| Back-end | Node.js + Express |
| Banco de dados | MongoDB (Mongoose) |
| IA | Google Gemini (`gemini-3.5-flash-lite`, camada gratuita) |
| Autenticação | JWT + bcrypt + Google Identity Services |

## 📁 Estrutura

```
smart-finance/
├── client/          # Front-end React (Vite)
│   └── src/
│       ├── pages/       # Landing, Autenticação, Dashboard, Transações, Metas, Assistente, Perfil
│       ├── components/  # Modal, formulários, gráficos SVG, botão Google
│       ├── layouts/     # Layout do app com sidebar
│       ├── context/     # Contexto de autenticação
│       └── styles/      # CSS puro (global, landing, auth, app)
└── server/          # API Node.js/Express
    └── src/
        ├── models/      # User, Transaction, Goal, Budget, Chat
        ├── routes/      # auth, transactions, goals, budgets, dashboard, ai, perfil
        ├── services/    # resumo financeiro, recorrências e integração com a IA
        └── middleware/  # autenticação JWT
```

## 🚀 Como rodar

### Pré-requisitos

- [Node.js](https://nodejs.org) 20 ou superior
- MongoDB (veja opções abaixo)

### 1. MongoDB

Escolha **uma** das opções:

**Opção A — MongoDB local (recomendado para desenvolvimento):**
1. Baixe e instale o [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Durante a instalação, marque a opção de rodar como serviço do Windows
3. Pronto — o servidor usa `mongodb://127.0.0.1:27017/smart-finance` por padrão

No Windows também dá para usar o ZIP do [MongoDB Community](https://www.mongodb.com/pt-br/docs/v8.0/tutorial/install-mongodb-on-windows-zip/). Extraia o `mongod.exe` para `.local/mongod.exe` dentro do projeto. O comando `npm run dev` inicia o banco nesse caso e salva os dados em `.local/data`.

**Opção B — MongoDB Atlas (nuvem, grátis):**
1. Crie uma conta em [mongodb.com/atlas](https://www.mongodb.com/atlas) e um cluster gratuito (M0)
2. Em *Database Access*, crie um usuário com senha
3. Em *Network Access*, libere seu IP (ou `0.0.0.0/0` para testes)
4. Copie a string de conexão e cole no `server/.env`:
   ```
   MONGODB_URI=mongodb+srv://usuario:senha@cluster.xxxxx.mongodb.net/smart-finance
   ```

### 2. Aplicação

Na raiz do projeto:

```bash
npm ci --prefix server
npm ci --prefix client
npm run dev
```

Abra [localhost:5173](http://localhost:5173) no navegador. A API fica em `127.0.0.1:5000`. Na primeira execução, o comando cria `server/.env` com uma chave JWT aleatória se o arquivo estiver ausente.

Para iniciar as partes separadamente, configure `server/.env` a partir de `server/.env.example`. Use `npm run dev --prefix server` em um terminal e `npm run dev --prefix client` em outro.

## 🔑 Configurações opcionais

O sistema funciona sem essas chaves, mas com elas fica completo:

### Ativar a IA (Google Gemini — grátis)

1. Acesse [aistudio.google.com/apikey](https://aistudio.google.com/apikey) e faça login com uma conta Google
2. Clique em **"Create API key"** e copie a chave
3. Cole no arquivo `server/.env`:
   ```
   GEMINI_API_KEY=sua_chave_aqui
   ```
4. Reinicie o servidor

Com a chave, o Fin usa o Gemini para conversar e interpretar perguntas de acompanhamento. O chat exibe um aviso se o serviço falhar. Sem a chave, o Fin identifica o modo local nas respostas. O painel e o relatório também podem usar regras com os dados cadastrados.

### Ativar o login com Google

1. Acesse [console.cloud.google.com](https://console.cloud.google.com) e crie um projeto
2. Em **APIs e serviços → Tela de permissão OAuth**, configure a tela (tipo "Externo", modo de teste serve)
3. Em **APIs e serviços → Credenciais**, clique em **Criar credenciais → ID do cliente OAuth**:
   - Tipo: *Aplicativo da Web*
   - Origens JavaScript autorizadas: `http://localhost:5173`
4. Copie o **ID do cliente** (termina em `.apps.googleusercontent.com`) e cole nos **dois** arquivos:
   - `server/.env` → `GOOGLE_CLIENT_ID=seu_id_aqui`
   - `client/.env` → `VITE_GOOGLE_CLIENT_ID=seu_id_aqui`
5. Reinicie servidor e cliente

Sem o ID, o botão do Google mostra um aviso e o login por e-mail/senha continua funcionando normalmente.

## 🤖 O que o Fin consegue (e não consegue) fazer

**Consegue:** analisar receitas, despesas e metas; apontar onde você gasta mais; fazer simulações ("se eu economizar R$ 300/mês..."); dar dicas de orçamento (como a regra 50-30-20); acompanhar o ritmo das suas metas.

**Não consegue:** movimentar dinheiro de verdade; registrar transações pelo chat; acessar contas bancárias reais; recomendar investimentos específicos. Ele mesmo informa esses limites quando perguntado.

## 📄 Licença

Projeto acadêmico (TCC) — livre para fins educacionais.
