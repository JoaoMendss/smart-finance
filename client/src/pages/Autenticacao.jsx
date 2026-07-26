import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import BotaoGoogle from '../components/BotaoGoogle.jsx';
import Icone from '../components/Icones.jsx';
import '../styles/auth.css';

export default function Autenticacao({ modo }) {
  const cadastro = modo === 'cadastro';
  const { entrar } = useAuth();
  const navegar = useNavigate();

  const [nome,         setNome]         = useState('');
  const [email,        setEmail]        = useState('');
  const [senha,        setSenha]        = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro,         setErro]         = useState('');
  const [enviando,     setEnviando]     = useState(false);

  // Reseta o formulário ao alternar entre login e cadastro
  useEffect(() => {
    setNome('');
    setEmail('');
    setSenha('');
    setMostrarSenha(false);
    setErro('');
  }, [modo]);

  async function aoEnviar(e) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      const rota = cadastro ? '/auth/register' : '/auth/login';
      const corpo = cadastro ? { nome, email, senha } : { email, senha };
      const dados = await api.post(rota, corpo);
      entrar(dados.token, dados.usuario);
      navegar('/app', { replace: true });
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="auth-pagina">
      <div className="auth-lado">
        <Link to="/" className="lp-brand" style={{ color: '#f2f4f3', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--fonte-disp)', fontWeight: 600 }}>
          <span className="lp-logo" style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#12b981,#0a7a54)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15 }}>S</span>
          Smart Finance
        </Link>
        <div className="auth-lado-frase">
          "A IA analisou meus gastos e me mostrou exatamente onde eu estava perdendo dinheiro."
          <p className="auth-lado-sub">
            Organize receitas e despesas, crie metas e converse com um assistente que entende as suas finanças.
          </p>
        </div>
        <div className="auth-lado-rodape">© 2026 Smart Finance</div>
      </div>

      <div className="auth-form-area">
        <div className="auth-caixa">
          <h1 className="auth-titulo">{cadastro ? 'Crie sua conta' : 'Bem-vindo de volta'}</h1>
          <p className="auth-sub">
            {cadastro
              ? 'Comece a organizar suas finanças em minutos.'
              : 'Entre para continuar cuidando do seu dinheiro.'}
          </p>

          {erro && <div className="erro-msg">{erro}</div>}

          <form onSubmit={aoEnviar}>
            {cadastro && (
              <div className="campo">
                <label htmlFor="nome">Nome</label>
                <input
                  id="nome"
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                />
              </div>
            )}

            <div className="campo">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@email.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="campo">
              <label htmlFor="senha">Senha</label>
              <div className="campo-senha-wrap">
                <input
                  id="senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder={cadastro ? 'Mínimo de 6 caracteres' : 'Sua senha'}
                  required
                  minLength={6}
                  autoComplete={cadastro ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  className="campo-senha-olho"
                  onClick={() => setMostrarSenha((v) => !v)}
                  tabIndex={-1}
                  aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  <Icone nome={mostrarSenha ? 'olhooff' : 'olho'} tam={16} />
                </button>
              </div>
            </div>

            <button
              className="btn btn-primario"
              type="submit"
              disabled={enviando}
              style={{ width: '100%' }}
            >
              {enviando ? <span className="girando" /> : cadastro ? 'Criar conta' : 'Entrar'}
            </button>
          </form>

          <div className="auth-divisor">ou</div>

          <BotaoGoogle aoFalhar={setErro} />

          <p className="auth-troca">
            {cadastro ? (
              <>Já tem uma conta? <Link to="/entrar">Entrar</Link></>
            ) : (
              <>Ainda não tem conta? <Link to="/cadastro">Cadastre-se grátis</Link></>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
