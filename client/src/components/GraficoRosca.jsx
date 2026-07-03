import { moeda } from '../utils/formato.js';

const CORES = ['#0e9f6e', '#12b981', '#5fd3a9', '#a7e6cd', 'var(--grafico-neutro)', 'var(--linha)'];

// Gráfico de rosca de gastos por categoria (SVG puro)
export default function GraficoRosca({ categorias }) {
  const total = categorias.reduce((a, c) => a + c.valor, 0);
  const R = 62;
  const C = 2 * Math.PI * R;
  let acumulado = 0;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 4px' }}>
        <svg viewBox="0 0 180 180" style={{ width: 180 }}>
          {total === 0 && <circle cx="90" cy="90" r={R} fill="none" stroke="var(--linha)" strokeWidth="22" />}
          {categorias.map((c, i) => {
            const fracao = c.valor / total;
            const el = (
              <circle
                key={c.nome}
                cx="90" cy="90" r={R} fill="none"
                stroke={CORES[i % CORES.length]}
                strokeWidth="22"
                strokeDasharray={`${Math.max(fracao * C - 3, 0.5)} ${C - fracao * C + 3}`}
                strokeDashoffset={-acumulado * C + C / 4}
              >
                <title>{`${c.nome}: ${moeda(c.valor)}`}</title>
              </circle>
            );
            acumulado += fracao;
            return el;
          })}
          <text x="90" y="84" textAnchor="middle" style={{ fill: 'var(--dim)', fontSize: 11, fontFamily: 'var(--fonte-texto)' }}>
            Total gasto
          </text>
          <text x="90" y="106" textAnchor="middle" style={{ fill: 'var(--text)', fontSize: 18, fontWeight: 700, fontFamily: 'var(--fonte-disp)', letterSpacing: '-0.02em' }}>
            {moeda(total)}
          </text>
        </svg>
      </div>
      <div style={{ marginTop: 6 }}>
        {categorias.slice(0, 6).map((c, i) => (
          <div className="catrow" key={c.nome}>
            <span className="leg" style={{ fontSize: 12.5 }}>
              <span className="leg-dot" style={{ background: CORES[i % CORES.length] }} />
              {c.nome}
            </span>
            <span className="catamt">{moeda(c.valor)}</span>
          </div>
        ))}
        {categorias.length === 0 && (
          <div className="vazio" style={{ padding: '10px 0 20px' }}>Nenhum gasto registrado este mês.</div>
        )}
      </div>
    </>
  );
}
