import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { iniciais } from '../utils/formato.js';
import Modal from '../components/Modal.jsx';
import Icone from '../components/Icones.jsx';

export default function Perfil() {
  const { usuario, sair, atualizarUsuario } = useAuth();
  const navegar = useNavigate();

  // Dados da conta
  const [nome, setNome] = useState(usuario?.nome || '');
  const [salvandoNome, setSalvandoNome] = useState(false);
  const [avisoNome, setAvisoNome] = useState('');
  const [erroNome, setErroNome] = useState('');

  // Segurança (trocar/definir senha)
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmaSenha, setConfirmaSenha] = useState('');
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [avisoSenha, setAvisoSenha] = useState('');
  const [erroSenha, setErroSenha] = useState('');

  // Exclusão da conta
  const [excluindo, setExcluindo] = useState(false);
  const [confirmacao, setConfirmacao] = useState('');
  const [senhaExclusao, setSenhaExclusao] = useState('');
  const [processandoExclusao, setProcessandoExclusao] = useState(false);
  const [erroExclusao, setErroExclusao] = useState('');

  async function salvarNome(e) {
    e.preventDefault();
    setErroNome('');
    setAvisoNome('');
    setSalvandoNome(true);
    try {
      const d = await api.put('/perfil', { nome });
      atualizarUsuario(d.usuario);
      setAvisoNome('Nome atualizado.');
      setTimeout(() => setAvisoNome(''), 4000);
    } catch (err) {
      setErroNome(err.message);
    } finally {
      setSalvandoNome(false);
    }
  }

  async function salvarSenha(e) {
    e.preventDefault();
    setErroSenha('');
    setAvisoSenha('');
    if (novaSenha.length < 6) {
      setErroSenha('A nova senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (novaSenha !== confirmaSenha) {
      setErroSenha('A confirmação não confere com a nova senha.');
      return;
    }
    setSalvandoSenha(true);
    try {
      const d = await api.put('/perfil/senha', { senhaAtual, novaSenha });
      if (d.usuario) atualizarUsuario(d.usuario);
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmaSenha('');
      setAvisoSenha(usuario?.temSenha ? 'Senha alterada com sucesso.' : 'Senha definida! Agora você também pode entrar com e-mail e senha.');
      setTimeout(() => setAvisoSenha(''), 5000);
    } catch (err) {
      setErroSenha(err.message);
    } finally {
      setSalvandoSenha(false);
    }
  }

  async function excluirConta(e) {
    e.preventDefault();
    setErroExclusao('');
    setProcessandoExclusao(true);
    try {
      await api.delete('/perfil', { confirmacao, senha: senhaExclusao });
      sair();
      navegar('/');
    } catch (err) {
      setErroExclusao(err.message);
      setProcessandoExclusao(false);
    }
  }

  return (
    <div>
      <div className="app-topo">
        <div>
          <h1 className="app-h1">Meu perfil</h1>
          <div className="dim" style={{ fontSize: 13, marginTop: 3 }}>Gerencie seus dados, sua senha e sua conta</div>
        </div>
      </div>

      <div className="perfil-grid">
        {/* Dados da conta */}
        <div className="card pad">
          <div className="ctitle" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <Icone nome="usuario" tam={15} /> Dados da conta
          </div>
          <div className="perfil-cabecalho">
            <div className="perfil-avatar">
              {usuario?.avatar
                ? <img src={usuario.avatar} alt={usuario.nome} referrerPolicy="no-referrer" />
                : iniciais(usuario?.nome)}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{usuario?.nome}</div>
              <div className="dim" style={{ fontSize: 12.5, marginTop: 2 }}>
                {usuario?.avatar ? 'Foto sincronizada da sua conta Google' : 'Avatar com as iniciais do seu nome'}
              </div>
            </div>
          </div>
          {erroNome && <div className="erro-msg">{erroNome}</div>}
          {avisoNome && <div className="aviso-msg">{avisoNome}</div>}
          <form onSubmit={salvarNome}>
            <div className="campo">
              <label htmlFor="perfil-nome">Nome</label>
              <input
                id="perfil-nome" type="text" value={nome}
                onChange={(e) => setNome(e.target.value)}
                required minLength={2} maxLength={80}
              />
            </div>
            <div className="campo">
              <label htmlFor="perfil-email">E-mail</label>
              <input id="perfil-email" type="email" value={usuario?.email || ''} disabled />
            </div>
            <button className="btn btn-primario btn-pq" disabled={salvandoNome || nome.trim() === usuario?.nome}>
              {salvandoNome ? <span className="girando" /> : 'Salvar alterações'}
            </button>
          </form>
        </div>

        {/* Segurança */}
        <div className="card pad">
          <div className="ctitle" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <Icone nome="cadeado" tam={15} /> Segurança
          </div>
          {!usuario?.temSenha && (
            <div className="dim" style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
              Sua conta usa o login do Google. Defina uma senha para também poder entrar com e-mail e senha.
            </div>
          )}
          {erroSenha && <div className="erro-msg">{erroSenha}</div>}
          {avisoSenha && <div className="aviso-msg">{avisoSenha}</div>}
          <form onSubmit={salvarSenha}>
            {usuario?.temSenha && (
              <div className="campo">
                <label htmlFor="senha-atual">Senha atual</label>
                <input
                  id="senha-atual" type="password" value={senhaAtual}
                  onChange={(e) => setSenhaAtual(e.target.value)}
                  required autoComplete="current-password"
                />
              </div>
            )}
            <div className="campo">
              <label htmlFor="nova-senha">Nova senha</label>
              <input
                id="nova-senha" type="password" value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                required minLength={6} autoComplete="new-password"
                placeholder="Mínimo de 6 caracteres"
              />
            </div>
            <div className="campo">
              <label htmlFor="confirma-senha">Confirmar nova senha</label>
              <input
                id="confirma-senha" type="password" value={confirmaSenha}
                onChange={(e) => setConfirmaSenha(e.target.value)}
                required autoComplete="new-password"
              />
            </div>
            <button className="btn btn-primario btn-pq" disabled={salvandoSenha}>
              {salvandoSenha ? <span className="girando" /> : usuario?.temSenha ? 'Alterar senha' : 'Definir senha'}
            </button>
          </form>
        </div>
      </div>

      {/* Zona de perigo (LGPD) */}
      <div className="card pad perfil-perigo">
        <div className="ctitle" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--vermelho)' }}>
          <Icone nome="alerta" tam={15} /> Excluir conta
        </div>
        <div className="dim" style={{ fontSize: 13, lineHeight: 1.65, margin: '10px 0 16px', maxWidth: 640 }}>
          Em conformidade com a LGPD (Lei Geral de Proteção de Dados), você pode excluir sua conta a qualquer
          momento. Todos os seus dados — transações, metas, orçamentos e conversas com o assistente — serão
          apagados permanentemente. Essa ação não pode ser desfeita. Dica: exporte seu extrato antes, na tela
          de Transações.
        </div>
        <button className="btn btn-perigo btn-pq" onClick={() => { setConfirmacao(''); setSenhaExclusao(''); setErroExclusao(''); setExcluindo(true); }}>
          Excluir minha conta
        </button>
      </div>

      {excluindo && (
        <Modal titulo="Excluir conta permanentemente" aoFechar={() => setExcluindo(false)}>
          <div className="erro-msg" style={{ lineHeight: 1.6 }}>
            Atenção: todos os seus dados serão apagados de forma permanente e irreversível.
          </div>
          {erroExclusao && <div className="erro-msg">{erroExclusao}</div>}
          <form onSubmit={excluirConta}>
            <div className="campo">
              <label htmlFor="confirma-exclusao">Digite <strong>EXCLUIR</strong> para confirmar</label>
              <input
                id="confirma-exclusao" type="text" value={confirmacao}
                onChange={(e) => setConfirmacao(e.target.value.toUpperCase())}
                placeholder="EXCLUIR" required
              />
            </div>
            {usuario?.temSenha && (
              <div className="campo">
                <label htmlFor="senha-exclusao">Sua senha</label>
                <input
                  id="senha-exclusao" type="password" value={senhaExclusao}
                  onChange={(e) => setSenhaExclusao(e.target.value)}
                  required autoComplete="current-password"
                />
              </div>
            )}
            <div className="modal-acoes">
              <button type="button" className="btn btn-fantasma" onClick={() => setExcluindo(false)}>Cancelar</button>
              <button
                type="submit"
                className="btn btn-perigo"
                disabled={processandoExclusao || confirmacao !== 'EXCLUIR'}
              >
                {processandoExclusao ? <span className="girando" /> : 'Excluir tudo'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
