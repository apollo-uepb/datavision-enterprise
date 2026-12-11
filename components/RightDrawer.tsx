'use client';

import React, { useMemo, useState } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Calendar,
  ChevronRight,
  Droplets,
  Globe,
  Lightbulb,
  Thermometer,
  TrendingUp,
} from 'lucide-react';
import {
  MACRO_REGIONS,
  PB_MESO_BOXPLOT,
  PRIORITY_RISK_MUNICIPALITIES,
  SAFRA_YIELD_BOXPLOT,
  STATES_BY_CODE,
  ZARC_CALENDAR_ROWS,
  ZARC_MONTH_LABELS,
} from '@/data/mockData';
import { getTerritoryMetrics } from '@/lib/geoMetrics';
import {
  CropYear,
  DrawerTabId,
  GeoSelection,
  MacroRegionCode,
  MunicipalityMetrics,
} from '@/types/datavision';

interface RightDrawerProps {
  activeTab: DrawerTabId;
  onTabChange: (tab: DrawerTabId) => void;
  selection: GeoSelection;
  selectedMunicipality: MunicipalityMetrics | null;
  cropYear: CropYear;
  onDrillDownRegion?: (regionCode: MacroRegionCode) => void;
  onDrillDownState?: (stateCode: string) => void;
}

const TABS: Array<{ id: DrawerTabId; label: string }> = [
  { id: 'clima', label: '1. Clima Iminente' },
  { id: 'seca', label: '2. Seca & Alagamento' },
  { id: 'safra', label: '3. Safra & ZARC' },
  { id: 'previsoes', label: '4. Previsões' },
];

const REGION_ANCHOR_STATE: Record<MacroRegionCode, { code: string; sigla: string }> = {
  '1': { code: '13', sigla: 'AM' },
  '2': { code: '25', sigla: 'PB' },
  '3': { code: '35', sigla: 'SP' },
  '4': { code: '43', sigla: 'RS' },
  '5': { code: '51', sigla: 'MT' },
};

export default function RightDrawer({
  activeTab,
  onTabChange,
  selection,
  selectedMunicipality,
  cropYear,
  onDrillDownRegion,
  onDrillDownState,
}: RightDrawerProps) {
  const [hoveredZarc, setHoveredZarc] = useState<{
    soil: string;
    month: string;
    decendio: number;
    tier: 20 | 30 | 40;
  } | null>(null);

  const selectedRegion = selection.regionCode ? MACRO_REGIONS[selection.regionCode] : null;
  const selectedState = selection.stateCode ? STATES_BY_CODE[selection.stateCode] : null;

  const contextLabel = useMemo(() => {
    if (selectedMunicipality) return `${selectedMunicipality.name} (${selectedMunicipality.ufSigla})`;
    if (selectedState) return `${selectedState.name} (${selectedState.sigla})`;
    if (selectedRegion) return `Região ${selectedRegion.name}`;
    return 'Brasil (Nacional)';
  }, [selectedMunicipality, selectedState, selectedRegion]);

  // Unified Territory Metrics from deterministic seeded generator
  const tm = useMemo(() => {
    if (selectedMunicipality) {
      return getTerritoryMetrics(
        selectedMunicipality.codarea,
        selectedMunicipality.name,
        selection.regionCode ?? selectedMunicipality.codarea.charAt(0),
        cropYear
      );
    }
    if (selectedState) {
      return getTerritoryMetrics(
        selectedState.code,
        selectedState.name,
        selectedState.regionCode,
        cropYear
      );
    }
    if (selectedRegion) {
      return getTerritoryMetrics(
        selectedRegion.code,
        selectedRegion.name,
        selectedRegion.code,
        cropYear
      );
    }
    return getTerritoryMetrics('BR', 'Brasil', '5', cropYear);
  }, [selectedMunicipality, selectedState, selectedRegion, selection.regionCode, cropYear]);

  // Macroregion OR Regional-States Rainfall Bar Chart
  const comparativeRainData = useMemo(() => {
    if (selection.level === 'region' && selection.regionCode) {
      return Object.values(STATES_BY_CODE)
        .filter((uf) => uf.regionCode === selection.regionCode)
        .map((uf) => {
          const m = getTerritoryMetrics(uf.code, uf.name, uf.regionCode, cropYear);
          const fill =
            m.hydricStatus === 'cheia' || m.hydricStatus === 'excesso'
              ? '#0284C7'
              : m.riskLevel === 'critico'
                ? '#991B1B'
                : m.riskLevel === 'alto'
                  ? '#EF4444'
                  : m.riskLevel === 'moderado'
                    ? '#F59E0B'
                    : '#22C55E';
          return { name: uf.sigla, mm: m.precipMm, fill };
        });
    }

    const order: MacroRegionCode[] = ['1', '4', '5', '3', '2'];
    return order.map((code) => {
      const reg = MACRO_REGIONS[code];
      const m = getTerritoryMetrics(reg.code, reg.name, reg.code, cropYear);
      const fill =
        code === '4'
          ? '#0284C7'
          : code === '2'
            ? '#991B1B'
            : code === '5'
              ? '#F59E0B'
              : code === '1'
                ? '#22C55E'
                : '#4ADE80';
      return {
        name: reg.name === 'Centro-Oeste' ? 'C-Oeste' : reg.name,
        mm: m.precipMm,
        fill,
      };
    });
  }, [selection.level, selection.regionCode, cropYear]);

  // Alert distribution donut data
  const alertDonutData = useMemo(() => {
    const dist = tm.alertDist;
    const total = Math.max(1, dist.critico + dist.alto + dist.moderado + dist.baixo);
    return {
      total: tm.alertsCount,
      items: [
        { name: 'Crítico (Emergência)', count: dist.critico, pct: Math.round((dist.critico / total) * 100), color: '#991B1B' },
        { name: 'Alto (Alerta)', count: dist.alto, pct: Math.round((dist.alto / total) * 100), color: '#EF4444' },
        { name: 'Moderado (Atenção)', count: dist.moderado, pct: Math.round((dist.moderado / total) * 100), color: '#F59E0B' },
        { name: 'Baixo (Monitorado)', count: dist.baixo, pct: Math.round((dist.baixo / total) * 100), color: '#22C55E' },
      ],
    };
  }, [tm]);

  const gaugeColor =
    tm.reservoirPct >= 82 ? '#1D4ED8' : tm.reservoirPct <= 45 ? '#991B1B' : '#22C55E';
  const gaugeLabel =
    tm.reservoirPct >= 82
      ? 'Cota de Alerta'
      : tm.reservoirPct <= 45
        ? 'Nível Crítico'
        : 'Operação Regular';

  const priorityRows = useMemo(() => {
    if (!selectedMunicipality && !selectedState) return PRIORITY_RISK_MUNICIPALITIES;
    const label = selectedMunicipality
      ? `${selectedMunicipality.name} (${selectedMunicipality.ufSigla})`
      : `${selectedState!.name} (${selectedState!.sigla})`;
    const customRow = {
      municipality: label,
      riskLabel: `${
        tm.riskLevel === 'critico'
          ? 'Crítico'
          : tm.riskLevel === 'alto'
            ? 'Alto'
            : tm.riskLevel === 'moderado'
              ? 'Moderado'
              : 'Baixo'
      } (${tm.riskScore}%)`,
      riskPct: tm.riskScore,
      severity: (tm.riskLevel === 'baixo' ? 'moderado' : tm.riskLevel) as
        | 'critico'
        | 'alto'
        | 'moderado',
      cropImpact:
        tm.hydricStatus === 'cheia'
          ? `Atraso ${tm.crops[0]?.crop ?? 'Safra'}`
          : `-${Math.max(3, Math.round(tm.riskScore * 0.24))}% ${tm.crops[0]?.crop ?? 'Safra'}`,
      action: tm.preventiveAction,
    };
    const others = PRIORITY_RISK_MUNICIPALITIES.filter(
      (r) => !r.municipality.startsWith(tm.name)
    );
    return [customRow, ...others].slice(0, 4);
  }, [selectedMunicipality, selectedState, tm]);

  const regionAnchor = selection.regionCode ? REGION_ANCHOR_STATE[selection.regionCode] : null;

  return (
    <section className="bg-card-surface border border-border-subtle rounded-md flex flex-col overflow-hidden min-w-0">
      {/* 4 Horizontal Thematic Tabs */}
      <div
        role="tablist"
        aria-label="Painéis de inteligência agroclimática"
        className="flex items-center justify-between gap-1 border-b border-border-subtle bg-surface-low px-3 overflow-x-auto"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.id)}
              className={`py-3 px-1.5 border-b-2 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'border-deep-forest-green text-deep-forest-green'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Context Ribbon + Contextual Fallback Drill-Down */}
      <div className="px-4 py-2 bg-surface-low/60 border-b border-border-subtle flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-on-surface-variant font-bold shrink-0">Recorte Ativo:</span>
          <span className="font-mono font-semibold text-deep-forest-green truncate">
            {contextLabel}
          </span>
        </div>

        {selection.level !== 'state' && selection.stateCode && selection.stateSigla && onDrillDownState && (
          <button
            type="button"
            onClick={() => onDrillDownState(selection.stateCode!)}
            className="inline-flex items-center gap-0.5 text-[11px] font-bold text-deep-forest-green hover:underline shrink-0 cursor-pointer"
          >
            <span>Ver municípios de {selection.stateSigla}</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        )}

        {selection.level === 'country' && selection.regionCode && !selection.stateCode && onDrillDownRegion && (
          <button
            type="button"
            onClick={() => onDrillDownRegion(selection.regionCode!)}
            className="inline-flex items-center gap-0.5 text-[11px] font-bold text-deep-forest-green hover:underline shrink-0 cursor-pointer"
          >
            <span>Explorar estados</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        )}

        {selection.level === 'region' && !selection.stateCode && regionAnchor && onDrillDownState && (
          <button
            type="button"
            onClick={() => onDrillDownState(regionAnchor.code)}
            className="inline-flex items-center gap-0.5 text-[11px] font-bold text-deep-forest-green hover:underline shrink-0 cursor-pointer"
          >
            <span>Ver municípios de {regionAnchor.sigla}</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* TAB 1: CLIMA IMINENTE */}
      {activeTab === 'clima' && (
        <div role="tabpanel" className="p-4 flex flex-col gap-4 flex-1 justify-between">
          {/* 3 KPI Cards */}
          <div className="grid grid-cols-3 gap-2.5 items-stretch">
            <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-[11px] font-bold text-on-surface-variant">Precipitação Média</h3>
                <Droplets className="w-3.5 h-3.5 text-info shrink-0" />
              </div>
              <div>
                <p className="font-headline text-[20px] leading-6 font-bold text-on-surface tabular-nums">
                  {tm.precipMm} mm
                </p>
                <p className="text-[11px] text-on-surface-variant truncate">
                  UR {tm.humidityPct}% · Safra {cropYear}
                </p>
              </div>
            </article>

            <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-[11px] font-bold text-on-surface-variant">Temp. Média</h3>
                <Thermometer className="w-3.5 h-3.5 text-warning shrink-0" />
              </div>
              <div>
                <p className="font-headline text-[20px] leading-6 font-bold text-on-surface tabular-nums">
                  {tm.tempC.toFixed(1).replace('.', ',')}°C
                </p>
                <p className="text-[11px] text-on-surface-variant truncate">
                  {selectedMunicipality
                    ? selectedMunicipality.mesorregiao
                    : `${tm.tempAnomalyC >= 0 ? '+' : ''}${tm.tempAnomalyC.toFixed(1).replace('.', ',')}°C vs. média`}
                </p>
              </div>
            </article>

            <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-[11px] font-bold text-on-surface-variant whitespace-nowrap">
                  {selectedMunicipality ? 'Índice de Risco' : 'Alertas Ativos'}
                </h3>
                <AlertTriangle className="w-3.5 h-3.5 text-danger shrink-0" />
              </div>
              <div>
                <p className="font-headline text-[20px] leading-6 font-bold text-on-surface tabular-nums">
                  {selectedMunicipality ? `${tm.riskScore}%` : tm.alertsCount}
                </p>
                <p className="text-[11px] text-on-surface-variant truncate">
                  {selectedMunicipality ? tm.preventiveAction : 'CEMADEN / Defesa Civil'}
                </p>
              </div>
            </article>
          </div>

          {/* Chart 1: Comparative Rain (Country/Region) OR 7-Day Daily Rain (State/Municipality) */}
          <article className="bg-card-surface border border-border-subtle rounded-md p-3 flex flex-col gap-2">
            <header className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-[14px] font-semibold text-on-surface">
                  {selection.level === 'state'
                    ? `Precipitação Diária — Últimos 7 Dias (${contextLabel})`
                    : selection.level === 'region'
                      ? `Precipitação por Estado — Região ${selection.regionName} (mm)`
                      : 'Precipitação por Macrorregião (mm)'}
                </h2>
                <p className="text-[11px] text-on-surface-variant">
                  {selection.level === 'state'
                    ? `Acumulado semanal: ${tm.dailyRain7d
                        .reduce((acc, d) => acc + d.mm, 0)
                        .toFixed(1)
                        .replace('.', ',')} mm`
                    : 'Acumulado médio mensal comparado à referência nacional (112 mm)'}
                </p>
              </div>
              <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-xs bg-surface-container text-on-surface-variant shrink-0">
                INMET/INPE
              </span>
            </header>

            <div className="w-full h-44">
              <ResponsiveContainer width="100%" height="100%">
                {selection.level === 'state' ? (
                  <BarChart data={tm.dailyRain7d} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#475569' }} axisLine={{ stroke: '#CBD5E1' }} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(val) => [`${Number(val ?? 0).toFixed(1).replace('.', ',')} mm`, 'Precipitação']}
                      contentStyle={{ fontSize: '12px', borderRadius: '6px', borderColor: '#E2E8F0' }}
                    />
                    <Bar dataKey="mm" radius={[4, 4, 0, 0]} maxBarSize={34}>
                      {tm.dailyRain7d.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                ) : (
                  <BarChart data={comparativeRainData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} axisLine={{ stroke: '#CBD5E1' }} tickLine={false} />
                    <YAxis domain={[0, 260]} tick={{ fontSize: 10, fill: '#475569' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(val) => [`${val ?? 0} mm`, 'Precipitação']}
                      contentStyle={{ fontSize: '12px', borderRadius: '6px', borderColor: '#E2E8F0' }}
                    />
                    <ReferenceLine
                      y={112}
                      stroke="#475569"
                      strokeDasharray="4 3"
                      label={{ value: 'Média 112mm', position: 'insideTopRight', fill: '#475569', fontSize: 10, fontWeight: 700 }}
                    />
                    <Bar dataKey="mm" radius={[4, 4, 0, 0]} maxBarSize={38}>
                      {comparativeRainData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </article>

          {/* Chart 2: Dynamic Temp/UR Histogram at State/Municipality level, Alert Donut at Country/Region */}
          {selection.level === 'state' ? (
            <>
              <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col gap-2">
                <header className="flex items-center justify-between gap-2">
                  <h3 className="text-[12px] font-bold text-on-surface truncate">
                    Histograma: Temperatura (°C) &amp; Umidade Relativa (%)
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] shrink-0">
                    <span className="inline-flex items-center gap-1 text-on-surface-variant">
                      <span className="w-2.5 h-2.5 rounded-xs bg-warning inline-block" /> Temp.
                    </span>
                    <span className="inline-flex items-center gap-1 text-on-surface-variant">
                      <span className="w-2.5 h-2.5 rounded-xs bg-info inline-block" /> UR (%)
                    </span>
                  </div>
                </header>
                <div className="w-full h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tm.tempHumidityHist} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} />
                      <YAxis tick={{ fontSize: 9, fill: '#475569' }} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '6px' }} />
                      <Bar dataKey="tempFreq" name="Ocorrência Temp (%)" fill="#F59E0B" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="urPct" name="Umidade Relativa (%)" fill="#0284C7" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </article>

              {selection.stateSigla === 'PB' ? (
                <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col gap-2">
                  <header className="flex items-center justify-between">
                    <h3 className="text-[12px] font-bold text-on-surface">
                      Dispersão Pluviométrica por Mesorregião (mm)
                    </h3>
                    <span className="font-mono text-[10px] text-on-surface-variant">Boxplot (Q1–Med–Q3)</span>
                  </header>
                  <svg viewBox="0 0 460 132" className="w-full h-28" role="img" aria-label="Boxplot mesorregiões da Paraíba">
                    <line x1="115" y1="110" x2="435" y2="110" stroke="#CBD5E1" strokeWidth="1" />
                    {[0, 20, 40, 60, 80].map((v) => {
                      const x = 115 + (v / 90) * 320;
                      return (
                        <g key={v}>
                          <line x1={x} y1="8" x2={x} y2="110" stroke="#E2E8F0" strokeDasharray="3 3" />
                          <text x={x} y="125" textAnchor="middle" fontSize="9.5" fill="#475569" className="font-mono">
                            {v === 80 ? '80 mm' : v}
                          </text>
                        </g>
                      );
                    })}
                    {PB_MESO_BOXPLOT.map((row, i) => {
                      const y = 20 + i * 24;
                      const scaleX = (v: number) => 115 + (v / 90) * 320;
                      const xMin = scaleX(row.min);
                      const xQ1 = scaleX(row.q1);
                      const xMed = scaleX(row.med);
                      const xQ3 = scaleX(row.q3);
                      const xMax = scaleX(row.max);
                      return (
                        <g key={row.name}>
                          <text x="106" y={y + 4} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#0F172A">
                            {row.name}
                          </text>
                          <line x1={xMin} y1={y} x2={xMax} y2={y} stroke={row.stroke} strokeWidth="1.5" />
                          <line x1={xMin} y1={y - 4} x2={xMin} y2={y + 4} stroke={row.stroke} strokeWidth="1.5" />
                          <line x1={xMax} y1={y - 4} x2={xMax} y2={y + 4} stroke={row.stroke} strokeWidth="1.5" />
                          <rect
                            x={xQ1}
                            y={y - 7}
                            width={Math.max(4, xQ3 - xQ1)}
                            height="14"
                            rx="2"
                            fill={row.fill}
                            stroke={row.stroke}
                            strokeWidth="1.5"
                          />
                          <line x1={xMed} y1={y - 7} x2={xMed} y2={y + 7} stroke="#0F172A" strokeWidth="2.2" />
                        </g>
                      );
                    })}
                  </svg>
                </article>
              ) : (
                <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex items-center justify-between gap-3 text-[12px]">
                  <div className="min-w-0">
                    <p className="font-bold text-on-surface truncate">
                      Diagnóstico Local — {contextLabel}
                    </p>
                    <p className="text-[11px] text-on-surface-variant truncate">
                      {tm.recommendation}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-bold px-2 py-1 rounded-xs bg-card-surface border border-border-subtle text-deep-forest-green shrink-0 tabular-nums">
                    SPI {tm.spiIndex > 0 ? '+' : ''}{tm.spiIndex.toFixed(2)}
                  </span>
                </article>
              )}
            </>
          ) : (
            <article className="bg-card-surface border border-border-subtle rounded-md p-3 flex flex-col gap-3">
              <header className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-[14px] font-semibold text-on-surface">
                    Distribuição dos Níveis de Alerta Climático
                  </h2>
                  <p className="text-[11px] text-on-surface-variant">
                    {alertDonutData.total} municípios sob monitoramento ativo
                  </p>
                </div>
                <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-xs bg-surface-container text-on-surface-variant shrink-0">
                  CEMADEN
                </span>
              </header>

              <div className="flex items-center gap-4">
                <div className="relative w-32 h-32 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={alertDonutData.items}
                        dataKey="count"
                        nameKey="name"
                        innerRadius={36}
                        outerRadius={54}
                        paddingAngle={2}
                        strokeWidth={0}
                      >
                        {alertDonutData.items.map((item, idx) => (
                          <Cell key={idx} fill={item.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val, name) => [`${val ?? 0} municípios`, String(name ?? '')]}
                        contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="font-headline text-[18px] font-bold text-on-surface tabular-nums leading-none">
                      {alertDonutData.total}
                    </span>
                    <span className="text-[10px] font-bold text-on-surface-variant">Municípios</span>
                  </div>
                </div>

                <div className="flex-1 flex flex-col gap-2 min-w-0">
                  {alertDonutData.items.map((item) => (
                    <div key={item.name} className="flex items-center justify-between gap-2 text-[12px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-on-surface truncate">{item.name}</span>
                      </div>
                      <span className="font-bold text-on-surface tabular-nums whitespace-nowrap shrink-0">
                        {item.count} ({item.pct}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          )}
        </div>
      )}

      {/* TAB 2: SECA & ALAGAMENTO */}
      {activeTab === 'seca' && (
        <div role="tabpanel" className="p-4 flex flex-col gap-3.5 flex-1 justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-headline text-[14px] font-semibold text-on-surface">
                Disponibilidade Hídrica &amp; Risco Extremo — {contextLabel}
              </h2>
              <p className="text-[11px] text-on-surface-variant">
                Integração ANA SAR, Monitor de Secas e índice SPI local
              </p>
            </div>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-xs bg-surface-container text-on-surface shrink-0 tabular-nums">
              SPI {tm.spiIndex > 0 ? '+' : ''}{tm.spiIndex.toFixed(2).replace('.', ',')}
            </span>
          </div>

          {/* Gauge + Reservoir Bars */}
          <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col gap-2.5">
            <header className="flex items-center justify-between">
              <h3 className="text-[12px] font-bold text-on-surface">
                Capacidade de Reservatórios &amp; Volume Acumulado (%)
              </h3>
              <span className="font-mono text-[10px] font-semibold text-on-surface-variant">ANA SAR</span>
            </header>

            <div className="flex items-center gap-3">
              <div className="w-32 shrink-0 flex flex-col items-center">
                <svg viewBox="0 0 120 74" className="w-32 h-20" role="img" aria-label={`Reservatórios em ${tm.reservoirPct}%`}>
                  <path
                    d="M 12 62 A 48 48 0 0 1 108 62"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 12 62 A 48 48 0 0 1 108 62"
                    fill="none"
                    stroke={gaugeColor}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${(tm.reservoirPct / 100) * 150.8} 150.8`}
                  />
                  <text x="60" y="54" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0F172A" className="font-headline">
                    {tm.reservoirPct}%
                  </text>
                  <text x="60" y="69" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={gaugeColor}>
                    {gaugeLabel}
                  </text>
                </svg>
              </div>

              <div className="flex-1 flex flex-col gap-2 min-w-0">
                {tm.reservoirs.map((res) => (
                  <div key={res.name} className="flex items-center gap-2 text-[12px]">
                    <span className="text-on-surface w-28 truncate" title={res.name}>{res.name}</span>
                    <div className="flex-1 h-2.5 bg-surface-container rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${res.pct}%`, backgroundColor: res.color }}
                      />
                    </div>
                    <span className="font-bold text-on-surface tabular-nums w-9 text-right text-[11px]">
                      {res.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          {/* Severity Classification Stacked Bar */}
          <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col gap-2">
            <header className="flex items-center justify-between">
              <h3 className="text-[12px] font-bold text-on-surface">
                Classificação de Severidade: Alagamento vs. Seca
              </h3>
              <span className="font-mono text-[10px] text-on-surface-variant">
                {tm.riverQuotaM ? `Cota ${tm.riverQuotaM.toFixed(1).replace('.', ',')} m` : 'Monitoramento'}
              </span>
            </header>

            <div className="w-full h-5 rounded-sm overflow-hidden flex border border-border-subtle text-[10px] font-bold">
              <div
                className="h-full flex items-center justify-center text-white tabular-nums truncate px-1"
                style={{ width: `${tm.floodRiskPct}%`, backgroundColor: '#1D4ED8' }}
              >
                {tm.floodRiskPct >= 18 ? `${tm.floodRiskPct}% Cheia` : ''}
              </div>
              <div
                className="h-full bg-risk-low flex items-center justify-center text-white tabular-nums truncate px-1"
                style={{ width: `${tm.normalPct}%` }}
              >
                {tm.normalPct >= 20 ? `${tm.normalPct}% Normal` : ''}
              </div>
              <div
                className="h-full bg-danger flex items-center justify-center text-white tabular-nums truncate px-1"
                style={{ width: `${tm.droughtRiskPct}%` }}
              >
                {tm.droughtRiskPct >= 18 ? `${tm.droughtRiskPct}% Seca` : ''}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-xs inline-block bg-flood-critical" />
                Cheia / Excesso: <strong className="tabular-nums">{tm.floodRiskPct}%</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-xs inline-block bg-risk-low" />
                Normal: <strong className="tabular-nums">{tm.normalPct}%</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-xs inline-block bg-danger" />
                Estiagem / Seca: <strong className="tabular-nums">{tm.droughtRiskPct}%</strong>
              </span>
            </div>
          </article>

          {/* 12-Month Historical Anomaly Bar Chart */}
          <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col gap-2">
            <header className="flex items-center justify-between">
              <h3 className="text-[12px] font-bold text-on-surface">
                Anomalia Pluviométrica Histórica — 12 Meses (%)
              </h3>
              <span className="font-mono text-[10px] text-on-surface-variant">INMET {cropYear}</span>
            </header>
            <div className="w-full h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tm.anomaly12m} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#475569' }} tickLine={false} axisLine={false} />
                  <ReferenceLine y={0} stroke="#64748B" strokeWidth={1.2} />
                  <Tooltip
                    formatter={(val) => {
                      const num = Number(val ?? 0);
                      return [`${num > 0 ? '+' : ''}${num}%`, 'Anomalia'];
                    }}
                    contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                  />
                  <Bar dataKey="anomaly" radius={[2, 2, 2, 2]}>
                    {tm.anomaly12m.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          entry.anomaly >= 45
                            ? '#1D4ED8'
                            : entry.anomaly >= 0
                              ? '#0284C7'
                              : entry.anomaly <= -40
                                ? '#991B1B'
                                : entry.anomaly <= -20
                                  ? '#EF4444'
                                  : '#F59E0B'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
        </div>
      )}

      {/* TAB 3: SAFRA & ZARC */}
      {activeTab === 'safra' && (
        <div role="tabpanel" className="p-4 flex flex-col gap-3 flex-1 justify-between">
          {/* 2 KPI Cards */}
          <div className="grid grid-cols-2 gap-2.5 items-stretch">
            <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-[11px] font-bold text-on-surface-variant truncate">
                  {tm.grossValueLabel}
                </h3>
                <Globe className="w-3.5 h-3.5 text-deep-forest-green shrink-0" />
              </div>
              <div>
                <p className="font-headline text-[20px] font-bold text-on-surface tabular-nums">
                  {tm.grossValueDisplay}
                </p>
                <p className="text-[11px] text-on-surface-variant truncate">{tm.mainCultures}</p>
              </div>
            </article>

            <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-[11px] font-bold text-on-surface-variant">Rendimento Médio</h3>
                <TrendingUp className="w-3.5 h-3.5 text-success shrink-0" />
              </div>
              <div>
                <p className="font-headline text-[20px] font-bold text-success tabular-nums">
                  {tm.yieldKgHa.toLocaleString('pt-BR')} kg/ha
                </p>
                <p className="text-[11px] text-on-surface-variant truncate">
                  Risco ZARC {tm.zarcRiskTier}% · Safra {cropYear}
                </p>
              </div>
            </article>
          </div>

          {/* Grouped Bar Chart: Planted vs Harvested Area by Regional Crops */}
          <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col gap-1.5">
            <header className="flex items-center justify-between gap-2">
              <h3 className="text-[12px] font-bold text-on-surface truncate">
                Culturas: Área Plantada vs. Colhida (mil ha)
              </h3>
              <div className="flex items-center gap-3 text-[11px] shrink-0">
                <span className="inline-flex items-center gap-1 text-on-surface-variant">
                  <span className="w-2.5 h-2.5 rounded-xs bg-info inline-block" /> Plantada
                </span>
                <span className="inline-flex items-center gap-1 text-on-surface-variant">
                  <span className="w-2.5 h-2.5 rounded-xs bg-risk-low inline-block" /> Colhida
                </span>
              </div>
            </header>
            <div className="w-full h-28">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tm.crops} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="crop" tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#475569' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    formatter={(val) => [`${Number(val ?? 0).toLocaleString('pt-BR')} mil ha`]}
                    contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                  />
                  <Bar dataKey="plantedKHa" name="Área Plantada" fill="#0284C7" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="harvestedKHa" name="Área Colhida" fill="#22C55E" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          {/* Boxplot of Municipal Yield Dispersion */}
          <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col gap-1.5">
            <header className="flex items-center justify-between">
              <h3 className="text-[12px] font-bold text-on-surface">
                Dispersão de Rendimento Regional (t/ha)
              </h3>
              <span className="font-mono text-[10px] text-on-surface-variant">Boxplot PAM</span>
            </header>
            <svg viewBox="0 0 460 94" className="w-full h-24" role="img" aria-label="Boxplot rendimento municipal">
              <line x1="120" y1="74" x2="438" y2="74" stroke="#CBD5E1" strokeWidth="1" />
              {[0, 10, 20, 30].map((v) => {
                const x = 120 + (v / 30) * 318;
                return (
                  <text key={v} x={x} y="88" textAnchor="middle" fontSize="9" fill="#475569" className="font-mono">
                    {v === 30 ? '30 t/ha' : v}
                  </text>
                );
              })}
              {SAFRA_YIELD_BOXPLOT.map((row, idx) => {
                const y = 18 + idx * 22;
                const sx = (v: number) => 120 + (v / 30) * 318;
                return (
                  <g key={row.name}>
                    <text x="112" y={y + 4} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#0F172A">
                      {row.name}
                    </text>
                    <line x1={sx(row.min)} y1={y} x2={sx(row.max)} y2={y} stroke={row.stroke} strokeWidth="1.5" />
                    <rect
                      x={sx(row.q1)}
                      y={y - 6.5}
                      width={Math.max(4, sx(row.q3) - sx(row.q1))}
                      height="13"
                      rx="2"
                      fill={row.fill}
                      stroke={row.stroke}
                      strokeWidth="1.5"
                    />
                    <line x1={sx(row.med)} y1={y - 6.5} x2={sx(row.med)} y2={y + 6.5} stroke="#0F172A" strokeWidth="2.2" />
                  </g>
                );
              })}
            </svg>
          </article>

          {/* Interactive MAPA ZARC 10-Day Planting Window Timeline */}
          <article className="bg-card-surface border border-deep-forest-green rounded-md p-3 flex flex-col gap-2">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-deep-forest-green" />
                <h3 className="text-[12px] font-bold text-deep-forest-green">
                  Calendário de Janela de Plantio — ZARC (MAPA)
                </h3>
              </div>
              <span className="font-mono text-[10px] font-semibold text-deep-forest-green">
                Faixa Ativa: {tm.zarcRiskTier}%
              </span>
            </header>

            <div className="flex flex-col gap-1">
              <div className="grid grid-cols-[74px_repeat(6,1fr)] gap-1 text-center">
                <span />
                {ZARC_MONTH_LABELS.map((m) => (
                  <span key={m} className="text-[11px] font-bold text-on-surface-variant">
                    {m}
                  </span>
                ))}
              </div>

              {ZARC_CALENDAR_ROWS.map((row) => (
                <div key={row.soilType} className="grid grid-cols-[74px_repeat(18,1fr)] gap-0.5 items-center">
                  <span className="text-[11px] font-bold text-on-surface truncate" title={row.description}>
                    {row.soilType}
                  </span>
                  {row.tiers.map((tier, idx) => {
                    const monthIdx = Math.floor(idx / 3);
                    const decendio = (idx % 3) + 1;
                    const isHighlighted = tier === tm.zarcRiskTier;
                    const bgClass =
                      tier === 20
                        ? 'bg-risk-low hover:brightness-95'
                        : tier === 30
                          ? 'bg-risk-moderate hover:brightness-95'
                          : 'bg-risk-high hover:brightness-95';
                    return (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`${row.soilType} · ${ZARC_MONTH_LABELS[monthIdx]} ${decendio}º decêndio · Risco ${tier}%`}
                        onMouseEnter={() =>
                          setHoveredZarc({
                            soil: row.soilType,
                            month: ZARC_MONTH_LABELS[monthIdx],
                            decendio,
                            tier,
                          })
                        }
                        onClick={() =>
                          setHoveredZarc({
                            soil: row.soilType,
                            month: ZARC_MONTH_LABELS[monthIdx],
                            decendio,
                            tier,
                          })
                        }
                        className={`h-4 rounded-xs transition-transform hover:scale-y-110 cursor-pointer ${bgClass} ${
                          isHighlighted ? 'ring-1 ring-deep-forest-green/70' : 'opacity-90'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>

            {hoveredZarc ? (
              <p className="text-[11px] font-bold text-deep-forest-green bg-primary-soft/50 rounded-xs px-2 py-1">
                {hoveredZarc.soil} · {hoveredZarc.month} ({hoveredZarc.decendio}º decêndio): Risco Climático de{' '}
                {hoveredZarc.tier}% —{' '}
                {hoveredZarc.tier === 20
                  ? 'Janela Ideal de Semeadura'
                  : hoveredZarc.tier === 30
                    ? 'Atenção Moderada (Monitorar Umidade)'
                    : 'Plantio Não Recomendado'}
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-border-subtle text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-xs bg-risk-low inline-block" /> Verde: Risco 20%
                </span>
                <span className="inline-flex items-center gap-1.5 text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-xs bg-risk-moderate inline-block" /> Amarelo: Risco 30%
                </span>
                <span className="inline-flex items-center gap-1.5 text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-xs bg-risk-high inline-block" /> Vermelho: Risco 40%
                </span>
              </div>
            )}
          </article>
        </div>
      )}

      {/* TAB 4: PREVISÕES */}
      {activeTab === 'previsoes' && (
        <div role="tabpanel" className="p-4 flex flex-col gap-3.5 flex-1 justify-between">
          {/* 90-Day Projection ComposedChart */}
          <article className="bg-surface-low border border-border-subtle rounded-md p-3 flex flex-col gap-2">
            <header className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-[12px] font-bold text-on-surface truncate">
                  Projeção 90 Dias: Chuva &amp; Reservatórios (IC 95%)
                </h2>
                <p className="text-[10.5px] text-on-surface-variant truncate">
                  {tm.forecastLabel} · {tm.ensoStatus}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] shrink-0">
                <span className="inline-flex items-center gap-1 text-on-surface-variant">
                  <span className="w-3 h-0.5 bg-info inline-block" /> Chuva
                </span>
                <span className="inline-flex items-center gap-1 text-on-surface-variant">
                  <span className="w-3 h-0.5 bg-risk-low inline-block" /> Reserv. (%)
                </span>
              </div>
            </header>

            <div className="w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={tm.forecast90d} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="horizon" tick={{ fontSize: 10.5, fill: '#475569' }} tickLine={false} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 9.5, fill: '#475569' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    formatter={(val, name) => {
                      if (Array.isArray(val)) return [`${val[0]}% – ${val[1]}%`, 'Intervalo 95%'];
                      return [`${val ?? 0}%`, String(name ?? '')];
                    }}
                    contentStyle={{ fontSize: '11px', borderRadius: '6px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="chuvaRange"
                    stroke="none"
                    fill="#BAE6FD"
                    fillOpacity={0.45}
                    name="IC 95% Chuva"
                  />
                  <Line
                    type="monotone"
                    dataKey="chuva"
                    name="Prob. Chuva Regular"
                    stroke="#0284C7"
                    strokeWidth={2.4}
                    dot={{ r: 3.5, fill: '#0284C7' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="reservatorio"
                    name="Volume Reservatórios"
                    stroke="#22C55E"
                    strokeWidth={2.4}
                    strokeDasharray="5 3"
                    dot={{ r: 3.5, fill: '#22C55E' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </article>

          {/* Priority Risk Municipalities Table */}
          <article className="bg-card-surface border border-border-subtle rounded-md overflow-hidden">
            <header className="px-3 py-2 bg-surface-low border-b border-border-subtle flex items-center justify-between">
              <h3 className="text-[12px] font-bold text-on-surface">
                Municípios Prioritários em Risco (90d)
              </h3>
              <span className="font-mono text-[10px] text-on-surface-variant">Top 4</span>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle bg-surface-low text-[11px] font-bold text-on-surface-variant">
                    <th className="py-1.5 px-2.5">Território</th>
                    <th className="py-1.5 px-2.5">Risco Hídrico</th>
                    <th className="py-1.5 px-2.5">Impacto Safra</th>
                    <th className="py-1.5 px-2.5">Ação Preventiva</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle text-[11.5px]">
                  {priorityRows.map((row) => (
                    <tr key={row.municipality} className="hover:bg-surface-low/60">
                      <td className="py-2 px-2.5 font-bold text-on-surface whitespace-nowrap">
                        {row.municipality}
                      </td>
                      <td className="py-2 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded-xs font-bold tabular-nums text-[11px] ${
                            row.severity === 'critico' || row.severity === 'alto'
                              ? 'bg-danger-soft text-on-danger-soft'
                              : 'bg-warning-soft text-on-warning-soft'
                          }`}
                        >
                          {row.riskLabel}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-on-surface tabular-nums whitespace-nowrap">
                        {row.cropImpact}
                      </td>
                      <td className="py-2 px-2.5 text-on-surface-variant">{row.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          {/* Executive Recommendation Callout */}
          <aside className="bg-primary-soft border border-deep-forest-green rounded-md p-3 flex items-start gap-2.5">
            <Lightbulb className="w-5 h-5 text-on-primary-soft shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <h3 className="text-[12px] font-bold text-on-primary-soft">
                Recomendação Executiva: Irrigação &amp; Janela ZARC
              </h3>
              <p className="text-[11.5px] text-on-primary-soft leading-relaxed">
                {tm.recommendation}
              </p>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
