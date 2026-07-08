import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Modal from './Modal.jsx';
import Icone from './Icones.jsx';

// Modal com o relatório financeiro do mês gerado pelo Fin
export default function RelatorioIA({ aoFechar }) {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api.get('/ai/relatorio').then(setDados).catch((e) => setErro(e.message));
  }, []);

  const mesAtual = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <Modal titulo={'Relatório de ' + mesAtual} aoFechar={aoFechar} largura={560}>
      {erro ? (
        <div className="erro-msg">{erro}</div>
      ) : !dados ? (
        <div className="relatorio-carregando">
          <span className="girando" />
          O Fin está analisando o seu mês...
        </div>
      ) : (
        <>
          <div className="relatorio-texto">{dados.relatorio}</div>
          <div className="relatorio-rodape">
            <Icone nome="faisca" tam={12} />
            {dados.origem === 'ia'
              ? 'Gerado pelo Fin (IA) com base nos seus dados reais.'
              : 'Gerado automaticamente com base nos seus dados.'}
          </div>
        </>
      )}
    </Modal>
  );
}
