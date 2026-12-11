'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RotateCcw } from 'lucide-react';
import {
  PEARSON_MATRIX,
  PEARSON_SHORT_LABELS,
  PEARSON_VARIABLES,
  REGRESSION_SCATTER_PRECIP_YIELD,
} from '@/data/mockData';

export type StatVarX = 'precipitacao' | 'temperatura' | 'umidade';
export type StatVarY = 'rendimento' | 'reservatorio';
export type DistFilter = 'todas' | 'bernoulli' | 'binomial' | 'poisson';

interface StatisticalLabProps {
  varX: StatVarX;
  varY: StatVarY;
  distFilter: DistFilter;
  onVarXChange: (v: StatVarX) => void;
  onVarYChange: (v: StatVarY) => void;
  onDistFilterChange: (d: DistFilter) => void;
}

function logFactorial(n: number): number {
  let res = 0;
  for (let i = 2; i <= n; i++) res += Math.log(i);
  return res;
}

function binomialPmf(n: number, k: number, p: number): number {
  if (k < 0 || k > n) return 0;
  const logComb = logFactorial(n) - logFactorial(k) - logFactorial(n - k);
  return Math.exp(logComb + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

function poissonPmf(lambda: number, k: number): number {
  return Math.exp(-lambda + k * Math.log(lambda) - logFactorial(k));
}

function pearsonCellStyle(r: number): { bg: string; text: string } {
  if (r >= 0.99) return { bg: '#15803D', text: '#FFFFFF' };
  if (r >= 0.75) return { bg: '#22C55E', text: '#FFFFFF' };
  if (r >= 0.65) return { bg: '#4ADE80', text: '#0F172A' };
  if (r >= 0.4) return { bg: '#BBF7D0', text: '#0F172A' };
  if (r <= -0.75) return { bg: '#991B1B', text: '#FFFFFF' };
  if (r <= -0.55) return { bg: '#EF4444', text: '#FFFFFF' };
  return { bg: '#FECACA', text: '#0F172A' };
}

export default function StatisticalLab({
  varX,
  varY,
  distFilter,
  onVarXChange,
  onVarYChange,
  onDistFilterChange,
}: StatisticalLabProps) {
  const [bernoulliP, setBernoulliP] = useState<number>(0.32);
  const [binomialP, setBinomialP] = useState<number>(0.25);
  const [poissonLambda, setPoissonLambda] = useState<number>(2.4);
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number; r: number } | null>(
    null
  );

  // Regression model dynamically computed from X and Y selections
  const regression = useMemo(() => {
    if (varX === 'precipitacao' && varY === 'rendimento') {
      const points = REGRESSION_SCATTER_PRECIP_YIELD.map((pt) => ({
        x: pt.x,
        y: pt.y,
        trend: Math.round(1420 + 3.85 * pt.x),
        label: pt.label,
      }));
      return {
        title: 'Regressão Linear Simples — Precipitação vs. Produtividade',
        equation: 'Ŷ = 1.420 + 3,85X',
        r2: 'R² = 0,78 (p < 0,001)',
        xUnit: 'mm',
        yUnit: 'kg/ha',
        xDomain: [40, 480] as [number, number],
        yDomain: [1400, 3400] as [number, number],
        note: 'Cada +10 mm de chuva acumulada no período vegetativo associa-se a um ganho médio de +38,5 kg/ha no rendimento da safra.',
        points,
      };
    }

    if (varX === 'temperatura' && varY === 'rendimento') {
      const points = REGRESSION_SCATTER_PRECIP_YIELD.map((pt, i) => {
        const temp = Number((21.5 + i * 0.55).toFixed(1));
        const y = Math.round(4820 - 82 * temp + ((i % 3) - 1) * 95);
        return {
          x: temp,
          y,
          trend: Math.round(4820 - 82 * temp),
          label: pt.label,
        };
      });
      return {
        title: 'Regressão Linear Simples — Temperatura Média vs. Produtividade',
        equation: 'Ŷ = 4.820 − 82,0X',
        r2: 'R² = 0,48 (p < 0,001)',
        xUnit: '°C',
        yUnit: 'kg/ha',
        xDomain: [20, 36] as [number, number],
        yDomain: [1500, 3400] as [number, number],
        note: 'Elevação térmica de +1,0°C acima da média histórica reduz em média 82,0 kg/ha a produtividade por aumento da evapotranspiração.',
        points,
      };
    }

    if (varX === 'umidade' && varY === 'rendimento') {
      const points = REGRESSION_SCATTER_PRECIP_YIELD.map((pt, i) => {
        const ur = Math.round(32 + i * 2.4);
        const y = Math.round(840 + 28.4 * ur + ((i % 3) - 1) * 80);
        return {
          x: ur,
          y,
          trend: Math.round(840 + 28.4 * ur),
          label: pt.label,
        };
      });
      return {
        title: 'Regressão Linear Simples — Umidade Relativa vs. Produtividade',
        equation: 'Ŷ = 840 + 28,4X',
        r2: 'R² = 0,50 (p < 0,001)',
        xUnit: '%',
        yUnit: 'kg/ha',
        xDomain: [30, 92] as [number, number],
        yDomain: [1500, 3500] as [number, number],
        note: 'Cada +5 pontos percentuais na umidade relativa média associa-se a incremento estimado de +142,0 kg/ha nas culturas monitoradas.',
        points,
      };
    }

    if (varX === 'precipitacao' && varY === 'reservatorio') {
      const points = REGRESSION_SCATTER_PRECIP_YIELD.map((pt, i) => {
        const y = Math.min(98, Math.max(22, Math.round(28 + 0.145 * pt.x + ((i % 3) - 1) * 4)));
        return {
          x: pt.x,
          y,
          trend: Math.round(28 + 0.145 * pt.x),
          label: pt.label,
        };
      });
      return {
        title: 'Regressão Linear Simples — Precipitação vs. Volume ANA (%)',
        equation: 'Ŷ = 28,0 + 0,145X',
        r2: 'R² = 0,55 (p < 0,001)',
        xUnit: 'mm',
        yUnit: '%',
        xDomain: [40, 480] as [number, number],
        yDomain: [20, 100] as [number, number],
        note: 'Cada +100 mm de precipitação na bacia hidrográfica eleva em média +14,5 pontos percentuais o armazenamento útil dos reservatórios ANA.',
        points,
      };
    }

    if (varX === 'temperatura' && varY === 'reservatorio') {
      const points = REGRESSION_SCATTER_PRECIP_YIELD.map((pt, i) => {
        const temp = Number((21.5 + i * 0.55).toFixed(1));
        const y = Math.min(96, Math.max(24, Math.round(148 - 3.2 * temp + ((i % 3) - 1) * 4)));
        return {
          x: temp,
          y,
          trend: Math.round(148 - 3.2 * temp),
          label: pt.label,
        };
      });
      return {
        title: 'Regressão Linear Simples — Temperatura vs. Volume ANA (%)',
        equation: 'Ŷ = 148,0 − 3,20X',
        r2: 'R² = 0,23 (p = 0,012)',
        xUnit: '°C',
        yUnit: '%',
        xDomain: [20, 36] as [number, number],
        yDomain: [20, 100] as [number, number],
        note: 'Temperaturas mais elevadas aceleram a evaporação superficial, reduzindo em média 3,2% do volume útil a cada +1,0°C.',
        points,
      };
    }

    // umidade vs reservatorio
    const points = REGRESSION_SCATTER_PRECIP_YIELD.map((pt, i) => {
      const ur = Math.round(32 + i * 2.4);
      const y = Math.min(97, Math.max(25, Math.round(18 + 0.82 * ur + ((i % 3) - 1) * 4)));
      return {
        x: ur,
        y,
        trend: Math.round(18 + 0.82 * ur),
        label: pt.label,
      };
    });
    return {
      title: 'Regressão Linear Simples — Umidade Relativa vs. Volume ANA (%)',
      equation: 'Ŷ = 18,0 + 0,82X',
      r2: 'R² = 0,34 (p = 0,002)',
      xUnit: '%',
      yUnit: '%',
      xDomain: [30, 92] as [number, number],
      yDomain: [20, 100] as [number, number],
      note: 'Bacias com umidade relativa sustentada acima de 70% preservam reservas hídricas superiores a 75% do volume útil.',
      points,
    };
  }, [varX, varY]);

  // Bernoulli PMF
  const bernoulliData = useMemo(() => {
    const q = Number((1 - bernoulliP).toFixed(2));
    return [
      { label: 'X = 0 (Normal)', prob: q, fill: '#94A3B8' },
      { label: 'X = 1 (Evento)', prob: bernoulliP, fill: '#0284C7' },
    ];
  }, [bernoulliP]);

  // Binomial PMF (n = 30, k = 1..15)
  const binomialData = useMemo(() => {
    const n = 30;
    const mean = n * binomialP;
    const rows = [];
    for (let k = 2; k <= 14; k++) {
      const prob = Number(binomialPmf(n, k, binomialP).toFixed(4));
      const isNearMean = Math.abs(k - mean) <= 0.8;
      rows.push({
        k: String(k),
        kNum: k,
        prob,
        fill: isNearMean ? '#1D4ED8' : Math.abs(k - mean) <= 2 ? '#0284C7' : '#94A3B8',
      });
    }
    return { mean: mean.toFixed(1).replace('.', ','), rows };
  }, [binomialP]);

  // Poisson PMF (k = 0..7)
  const poissonData = useMemo(() => {
    const rows = [];
    let pLessThan3 = 0;
    for (let k = 0; k <= 7; k++) {
      const prob = Number(poissonPmf(poissonLambda, k).toFixed(4));
      if (k < 3) pLessThan3 += poissonPmf(poissonLambda, k);
      rows.push({
        k: String(k),
        kNum: k,
        prob,
        fill:
          k >= 5
            ? '#991B1B'
            : k === 4
              ? '#EF4444'
              : k === 3
                ? '#F59E0B'
                : k === 2
                  ? '#22C55E'
                  : '#94A3B8',
      });
    }
    const pGe3Pct = ((1 - pLessThan3) * 100).toFixed(1).replace('.', ',');
    return { pGe3Pct, rows };
  }, [poissonLambda]);

  const showBernoulli = distFilter === 'todas' || distFilter === 'bernoulli';
  const showBinomial = distFilter === 'todas' || distFilter === 'binomial';
  const showPoisson = distFilter === 'todas' || distFilter === 'poisson';

  return (
    <main className="flex-1 p-4 flex flex-col gap-4 min-w-0">
      {/* Top Inline Filter Toolbar */}
      <div className="bg-card-surface border border-border-subtle rounded-md px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[16px] font-semibold text-on-surface">
            Laboratório Estatístico Agroclimático
          </h1>
          <p className="text-[12px] text-on-surface-variant">
            Modelos descritivos, regressão linear, correlograma de Pearson e distribuições discretas (INMET · ANA · IBGE)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Variável X"
            value={varX}
            onChange={(e) => onVarXChange(e.target.value as StatVarX)}
            className="rounded-sm border border-border-subtle bg-surface-low text-on-surface text-[12px] py-1.5 px-2.5 focus:border-deep-forest-green"
          >
            <option value="precipitacao">X: Precipitação (mm)</option>
            <option value="temperatura">X: Temp. Média (°C)</option>
            <option value="umidade">X: Umidade (%)</option>
          </select>

          <select
            aria-label="Variável Y"
            value={varY}
            onChange={(e) => onVarYChange(e.target.value as StatVarY)}
            className="rounded-sm border border-border-subtle bg-surface-low text-on-surface text-[12px] py-1.5 px-2.5 focus:border-deep-forest-green"
          >
            <option value="rendimento">Y: Rendimento Safra (kg/ha)</option>
            <option value="reservatorio">Y: Volume ANA (%)</option>
          </select>

          <select
            aria-label="Filtrar Distribuição Discreta"
            value={distFilter}
            onChange={(e) => onDistFilterChange(e.target.value as DistFilter)}
            className="rounded-sm border border-border-subtle bg-surface-low text-on-surface text-[12px] py-1.5 px-2.5 focus:border-deep-forest-green"
          >
            <option value="todas">Distribuições: Todas (3)</option>
            <option value="bernoulli">Somente Bernoulli</option>
            <option value="binomial">Somente Binomial</option>
            <option value="poisson">Somente Poisson</option>
          </select>
        </div>
      </div>

      {/* TOP ROW: 2 WIDER CARDS */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
        {/* CARD 1: SIMPLE LINEAR REGRESSION */}
        <article className="bg-card-surface border border-border-subtle rounded-md p-4 flex flex-col justify-between gap-3">
          <header className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-headline text-[15px] font-semibold text-on-surface">
                {regression.title}
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                Série histórica municipal (INMET × IBGE PAM, n = 180 estações)
              </p>
            </div>
            <div className="flex flex-col items-end gap-0.5 shrink-0">
              <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-xs bg-primary-soft text-on-primary-soft tabular-nums">
                {regression.equation}
              </span>
              <span className="font-mono text-[11px] font-semibold text-deep-forest-green tabular-nums">
                {regression.r2}
              </span>
            </div>
          </header>

          <div className="w-full h-56 bg-surface-low border border-border-subtle rounded-sm p-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={regression.points} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="x"
                  type="number"
                  domain={regression.xDomain}
                  unit={` ${regression.xUnit}`}
                  tick={{ fontSize: 10, fill: '#475569' }}
                  tickLine={false}
                />
                <YAxis
                  domain={regression.yDomain}
                  tick={{ fontSize: 10, fill: '#475569' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value, name) => [
                    `${Number(value ?? 0).toLocaleString('pt-BR')} ${regression.yUnit}`,
                    name === 'trend' || name === 'Reta Ajustada' ? 'Reta Ajustada (Ŷ)' : 'Observado (Y)',
                  ]}
                  labelFormatter={(label) => `X = ${label} ${regression.xUnit}`}
                  contentStyle={{ fontSize: '12px', borderRadius: '6px', borderColor: '#E2E8F0' }}
                />
                <Scatter name="Municípios" dataKey="y" fill="#0284C7" fillOpacity={0.88} />
                <Line
                  type="linear"
                  dataKey="trend"
                  stroke="#F59E0B"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={false}
                  name="Reta Ajustada"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[12px] text-on-surface-variant bg-surface-low border border-border-subtle rounded-xs px-3 py-2">
            <strong className="text-on-surface">Interpretação:</strong> {regression.note}
          </p>
        </article>

        {/* CARD 2: PEARSON CORRELATION MATRIX */}
        <article className="bg-card-surface border border-border-subtle rounded-md p-4 flex flex-col justify-between gap-3">
          <header className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-headline text-[15px] font-semibold text-on-surface">
                Correlograma — Matriz de Correlação de Pearson
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                Coeficientes lineares (r) entre variáveis agroclimáticas (-1,0 a +1,0)
              </p>
            </div>
            <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-xs bg-surface-container text-on-surface-variant shrink-0">
              Pearson r
            </span>
          </header>

          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-center">
              <thead>
                <tr>
                  <th className="w-28" />
                  {PEARSON_SHORT_LABELS.map((lbl) => (
                    <th key={lbl} className="pb-1.5 text-[11px] font-bold text-on-surface-variant">
                      {lbl}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="font-mono text-[11px] font-semibold tabular-nums">
                {PEARSON_MATRIX.map((rowVals, rowIdx) => (
                  <tr key={PEARSON_VARIABLES[rowIdx]}>
                    <td className="py-1 pr-2.5 text-right font-body text-[11.5px] font-bold text-on-surface whitespace-nowrap">
                      {PEARSON_VARIABLES[rowIdx]}
                    </td>
                    {rowVals.map((val, colIdx) => {
                      const style = pearsonCellStyle(val);
                      const isActive =
                        hoveredCell?.row === rowIdx && hoveredCell?.col === colIdx;
                      return (
                        <td
                          key={colIdx}
                          onMouseEnter={() => setHoveredCell({ row: rowIdx, col: colIdx, r: val })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`p-2 border border-card-surface cursor-pointer transition-transform ${
                            isActive ? 'ring-2 ring-on-surface scale-[1.03]' : ''
                          }`}
                          style={{ backgroundColor: style.bg, color: style.text }}
                        >
                          {val > 0 ? `+${val.toFixed(2).replace('.', ',')}` : val.toFixed(2).replace('.', ',')}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-border-subtle">
            {hoveredCell && (
              <p className="text-[11.5px] font-bold text-deep-forest-green">
                {PEARSON_VARIABLES[hoveredCell.row]} × {PEARSON_VARIABLES[hoveredCell.col]}: r ={' '}
                {hoveredCell.r > 0 ? '+' : ''}
                {hoveredCell.r.toFixed(2).replace('.', ',')} (
                {Math.abs(hoveredCell.r) >= 0.7
                  ? 'Correlação forte'
                  : Math.abs(hoveredCell.r) >= 0.5
                    ? 'Correlação moderada'
                    : 'Correlação fraca'}
                )
              </p>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-risk-critical">-1,0 (Negativa)</span>
              <div
                className="flex-1 h-2.5 rounded-full mx-2"
                style={{
                  background:
                    'linear-gradient(90deg, #991B1B 0%, #EF4444 25%, #F1F5F9 50%, #4ADE80 75%, #15803D 100%)',
                }}
              />
              <span className="font-mono text-[11px] font-semibold text-[#15803D]">
                +1,0 (Positiva)
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* BOTTOM ROW: 3 DISCRETE PROBABILITY DISTRIBUTIONS */}
      <section
        className={`grid gap-4 items-stretch ${
          distFilter === 'todas' ? 'grid-cols-1 lg:grid-cols-3' : 'grid-cols-1 max-w-2xl'
        }`}
      >
        {/* BERNOULLI */}
        {showBernoulli && (
          <article className="bg-card-surface border border-border-subtle rounded-md p-4 flex flex-col justify-between gap-3">
            <header className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-xs bg-surface-container text-on-surface-variant tabular-nums">
                  Bernoulli (p = {bernoulliP.toFixed(2).replace('.', ',')})
                </span>
                <span className="font-mono text-[11px] font-semibold text-on-surface-variant tabular-nums">
                  σ² = {(bernoulliP * (1 - bernoulliP)).toFixed(3).replace('.', ',')}
                </span>
              </div>
              <h3 className="font-headline text-[14px] font-semibold text-on-surface">
                Distribuição de Bernoulli — Chuva Extrema &gt; 50mm
              </h3>
            </header>

            <div className="w-full h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bernoulliData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10.5, fill: '#475569' }} tickLine={false} />
                  <YAxis domain={[0, 1]} tick={{ fontSize: 9.5, fill: '#475569' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    formatter={(val) => [`${(Number(val ?? 0) * 100).toFixed(1).replace('.', ',')}%`, 'Probabilidade']}
                    contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                  />
                  <Bar dataKey="prob" radius={[4, 4, 0, 0]} maxBarSize={56}>
                    {bernoulliData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col gap-1.5 pt-1 border-t border-border-subtle">
              <div className="flex items-center justify-between text-[11px]">
                <label htmlFor="slider-bernoulli" className="font-bold text-on-surface-variant">
                  Ajustar p: {bernoulliP.toFixed(2).replace('.', ',')}
                </label>
                {bernoulliP !== 0.32 && (
                  <button
                    type="button"
                    onClick={() => setBernoulliP(0.32)}
                    className="inline-flex items-center gap-1 text-deep-forest-green font-bold hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" /> Resetar
                  </button>
                )}
              </div>
              <input
                id="slider-bernoulli"
                type="range"
                min={0.05}
                max={0.9}
                step={0.01}
                value={bernoulliP}
                onChange={(e) => setBernoulliP(Number(e.target.value))}
                className="w-full accent-deep-forest-green cursor-pointer"
              />
              <p className="text-[12px] text-on-surface-variant">
                Probabilidade diária de precipitação extrema (&gt;50 mm) em estação monitorada.
              </p>
            </div>
          </article>
        )}

        {/* BINOMIAL */}
        {showBinomial && (
          <article className="bg-card-surface border border-border-subtle rounded-md p-4 flex flex-col justify-between gap-3">
            <header className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-xs bg-surface-container text-on-surface-variant tabular-nums">
                  Binomial (n=30, p={binomialP.toFixed(2).replace('.', ',')})
                </span>
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-xs bg-primary-soft text-on-primary-soft tabular-nums">
                  E[X] = {binomialData.mean} dias
                </span>
              </div>
              <h3 className="font-headline text-[14px] font-semibold text-on-surface">
                Distribuição Binomial — Dias de Veranico (30d)
              </h3>
            </header>

            <div className="w-full h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={binomialData.rows} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="k" tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} />
                  <YAxis domain={[0, 0.25]} tick={{ fontSize: 9.5, fill: '#475569' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    formatter={(val) => [`${(Number(val ?? 0) * 100).toFixed(2).replace('.', ',')}%`, 'P(X = k)']}
                    labelFormatter={(k) => `k = ${k} dias secos`}
                    contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                  />
                  <Bar dataKey="prob" radius={[2, 2, 0, 0]}>
                    {binomialData.rows.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col gap-1.5 pt-1 border-t border-border-subtle">
              <div className="flex items-center justify-between text-[11px]">
                <label htmlFor="slider-binomial" className="font-bold text-on-surface-variant">
                  Probabilidade diária de secura (p): {binomialP.toFixed(2).replace('.', ',')}
                </label>
                {binomialP !== 0.25 && (
                  <button
                    type="button"
                    onClick={() => setBinomialP(0.25)}
                    className="inline-flex items-center gap-1 text-deep-forest-green font-bold hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" /> Resetar
                  </button>
                )}
              </div>
              <input
                id="slider-binomial"
                type="range"
                min={0.1}
                max={0.45}
                step={0.01}
                value={binomialP}
                onChange={(e) => setBinomialP(Number(e.target.value))}
                className="w-full accent-deep-forest-green cursor-pointer"
              />
              <p className="text-[12px] text-on-surface-variant">
                Número esperado de dias secos consecutivos (veranico) em janela de 30 dias.
              </p>
            </div>
          </article>
        )}

        {/* POISSON */}
        {showPoisson && (
          <article className="bg-card-surface border border-border-subtle rounded-md p-4 flex flex-col justify-between gap-3">
            <header className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-xs bg-surface-container text-on-surface-variant tabular-nums">
                  Poisson (λ = {poissonLambda.toFixed(1).replace('.', ',')})
                </span>
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-xs bg-warning-soft text-on-warning-soft tabular-nums">
                  P(X ≥ 3) = {poissonData.pGe3Pct}%
                </span>
              </div>
              <h3 className="font-headline text-[14px] font-semibold text-on-surface">
                Distribuição de Poisson — Eventos Severos / Trim.
              </h3>
            </header>

            <div className="w-full h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={poissonData.rows} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="k" tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} />
                  <YAxis domain={[0, 0.35]} tick={{ fontSize: 9.5, fill: '#475569' }} tickLine={false} axisLine={false} />
                  <ReferenceLine x="3" stroke="#EF4444" strokeDasharray="3 3" />
                  <Tooltip
                    formatter={(val) => [`${(Number(val ?? 0) * 100).toFixed(2).replace('.', ',')}%`, 'P(X = k)']}
                    labelFormatter={(k) => `k = ${k} eventos no trimestre`}
                    contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                  />
                  <Bar dataKey="prob" radius={[2, 2, 0, 0]}>
                    {poissonData.rows.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col gap-1.5 pt-1 border-t border-border-subtle">
              <div className="flex items-center justify-between text-[11px]">
                <label htmlFor="slider-poisson" className="font-bold text-on-surface-variant">
                  Taxa média trimestral (λ): {poissonLambda.toFixed(1).replace('.', ',')}
                </label>
                {poissonLambda !== 2.4 && (
                  <button
                    type="button"
                    onClick={() => setPoissonLambda(2.4)}
                    className="inline-flex items-center gap-1 text-deep-forest-green font-bold hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" /> Resetar
                  </button>
                )}
              </div>
              <input
                id="slider-poisson"
                type="range"
                min={0.8}
                max={4.5}
                step={0.1}
                value={poissonLambda}
                onChange={(e) => setPoissonLambda(Number(e.target.value))}
                className="w-full accent-deep-forest-green cursor-pointer"
              />
              <p className="text-[12px] text-on-surface-variant">
                Taxa média de {poissonLambda.toFixed(1).replace('.', ',')} eventos severos/trimestre;{' '}
                {poissonData.pGe3Pct}% de chance de ≥ 3 ocorrências.
              </p>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}
