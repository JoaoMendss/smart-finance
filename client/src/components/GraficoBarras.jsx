import { moeda } from '../utils/formato.js';

// Gráfico de barras receitas vs. despesas (SVG puro, como no design original)
export default function GraficoBarras({ meses }) {
  const W = 620, H = 210, bw = 26, gap = 5;
  const passo = W / meses.length;
  const maximo = Math.max(...meses.map((m) => Math.max(m.receitas, m.despesas)), 1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block', marginTop: 18 }}>
      {meses.map((m, i) => {
        const cx = i * passo + passo / 2;
        const hr = (m.receitas / maximo) * (H - 40);
        const hd = (m.despesas / maximo) * (H - 40);
        return (
          <g key={i}>
            <rect x={cx - bw - gap / 2} y={H - 24 - Math.max(hr, 3)} width={bw} height={Math.max(hr, 3)} rx="5" fill="var(--em)">
              <title>{`${m.rotulo} — receitas: ${moeda(m.receitas)}`}</title>
            </rect>
            <rect x={cx + gap / 2} y={H - 24 - Math.max(hd, 3)} width={bw} height={Math.max(hd, 3)} rx="5" fill="var(--grafico-neutro)">
              <title>{`${m.rotulo} — despesas: ${moeda(m.despesas)}`}</title>
            </rect>
            <text className="eixo" x={cx} y={H - 6} textAnchor="middle">{m.rotulo}</text>
          </g>
        );
      })}
    </svg>
  );
}
