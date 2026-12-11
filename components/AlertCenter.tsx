'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Search } from 'lucide-react';
import { ALERT_BULLETINS, NATIONAL_SUMMARY } from '@/data/mockData';

export type AlertCategoryFilter = 'todos' | 'elnino' | 'seca' | 'chuvas' | 'zarc';

interface AlertCenterProps {
  activeFilter: AlertCategoryFilter;
  onFilterChange: (filter: AlertCategoryFilter) => void;
  onOpenReportModal: () => void;
}

const FILTER_OPTIONS: Array<{ id: AlertCategoryFilter; label: string }> = [
  { id: 'todos', label: 'Todos os Alertas' },
  { id: 'elnino', label: 'El Niño 2026/2027' },
  { id: 'seca', label: 'Crítico / Seca' },
  { id: 'chuvas', label: 'Crítico / Chuvas' },
  { id: 'zarc', label: 'Boletins ZARC' },
];

export default function AlertCenter({
  activeFilter,
  onFilterChange,
  onOpenReportModal,
}: AlertCenterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadMessage, setDownloadMessage] = useState(false);

  const filteredBulletins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALERT_BULLETINS.filter((item) => {
      const matchesCat =
        activeFilter === 'todos' || item.categories.includes(activeFilter);
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.agency.toLowerCase().includes(q) ||
        item.regionLabel.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeFilter, searchQuery]);

  const handleDownloadPreview = () => {
    setDownloadMessage(true);
    onOpenReportModal();
    setTimeout(() => setDownloadMessage(false), 3200);
  };

  return (
    <main className="flex-1 p-4 grid grid-cols-1 lg:grid-cols-[62fr_38fr] gap-4 items-stretch min-w-0">
      {/* LEFT COLUMN (62%): FILTERABLE OFFICIAL BULLETINS FEED */}
      <section className="flex flex-col gap-3 min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-[18px] font-semibold text-on-surface">
              Avisos Oficiais &amp; Boletins El Niño
            </h1>
            <p className="text-[12px] text-on-surface-variant">
              Consolidado de alertas climáticos, hidrológicos e agrícolas em tempo real (CNM · INMET · ANA SAR · MAPA)
            </p>
          </div>
          <span className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded-xs bg-card-surface border border-border-subtle text-on-surface-variant shrink-0">
            18 ativos · {filteredBulletins.length} exibidos
          </span>
        </header>

        {/* Filter Bar + Search */}
        <div className="bg-card-surface border border-border-subtle rounded-md p-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 bg-surface-container p-1 rounded-sm">
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onFilterChange(opt.id)}
                  className={`px-2.5 py-1 rounded-xs text-[11.5px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-card-surface text-deep-forest-green shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar órgão, região ou tema..."
              aria-label="Buscar boletins e alertas"
              className="w-full rounded-sm border border-border-subtle bg-surface-low pl-8 pr-3 py-1.5 text-[12px] text-on-surface placeholder:text-on-surface-variant focus:border-deep-forest-green focus:outline-none"
            />
          </div>
        </div>

        {/* Feed Cards */}
        <div className="flex flex-col gap-3">
          {filteredBulletins.length === 0 ? (
            <div className="bg-card-surface border border-border-subtle rounded-md p-8 text-center flex flex-col items-center gap-2">
              <p className="font-headline text-[14px] font-semibold text-on-surface">
                Nenhum boletim encontrado para este filtro
              </p>
              <button
                type="button"
                onClick={() => {
                  onFilterChange('todos');
                  setSearchQuery('');
                }}
                className="px-3 py-1.5 rounded-sm bg-deep-forest-green text-on-deep-forest-green text-[12px] font-bold"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            filteredBulletins.map((item) => (
              <article
                key={item.id}
                className="bg-card-surface border border-border-subtle rounded-md p-4 flex flex-col gap-2 hover:border-outline transition-colors"
              >
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`px-2 py-0.5 rounded-xs font-bold uppercase ${
                        item.severity === 'ALTO RISCO'
                          ? 'bg-danger text-on-danger'
                          : item.severity === 'ATENÇÃO'
                            ? 'bg-warning text-on-warning'
                            : 'bg-deep-forest-green text-on-deep-forest-green'
                      }`}
                    >
                      {item.severity}
                    </span>
                    <span className="font-mono font-semibold text-on-surface">
                      {item.agency}
                    </span>
                    <span aria-hidden="true" className="text-on-surface-variant">
                      ·
                    </span>
                    <span className="font-bold text-on-surface-variant">{item.regionLabel}</span>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-on-surface-variant shrink-0 tabular-nums">
                    {item.timestamp}
                  </span>
                </header>

                <h2 className="font-headline text-[15px] font-semibold text-on-surface leading-snug">
                  {item.title}
                </h2>
                <p className="text-[13.5px] text-on-surface-variant leading-relaxed">
                  {item.summary}
                </p>
              </article>
            ))
          )}
        </div>
      </section>

      {/* RIGHT COLUMN (38%): EXECUTIVE A4 PDF PREVIEW CARD */}
      <section className="bg-card-surface border border-border-subtle rounded-md p-4 flex flex-col justify-between gap-4">
        <header className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[15px] font-semibold text-on-surface">
            Pré-visualização do Boletim Executivo (PDF)
          </h2>
          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-xs bg-surface-container text-on-surface-variant shrink-0">
            A4 · 6 págs
          </span>
        </header>

        {/* Miniature A4 Report Layout */}
        <div className="flex-1 bg-surface-container border border-border-subtle rounded-sm p-4 flex items-center justify-center">
          <div className="w-full max-w-sm bg-card-surface border border-border-subtle rounded-xs shadow-sm overflow-hidden flex flex-col">
            {/* A4 Branded Header */}
            <div className="bg-deep-forest-green text-on-deep-forest-green px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-xs bg-ticker-green inline-flex items-center justify-center text-[10px] font-bold text-primary-soft">
                  D
                </span>
                <span className="font-headline text-[12px] font-bold">DataVision</span>
              </div>
              <span className="font-mono text-[10px] font-semibold text-primary-soft">
                BOLETIM · DEZ 2026
              </span>
            </div>

            {/* A4 Document Body */}
            <div className="p-3.5 flex flex-col gap-3">
              <div className="border-b border-border-subtle pb-2">
                <p className="text-[10px] font-bold text-deep-forest-green uppercase">
                  Relatório Executivo Consolidado
                </p>
                <h3 className="font-headline text-[14px] font-semibold text-on-surface">
                  Panorama Agroclimático &amp; El Niño 2026/2027
                </h3>
              </div>

              {/* Mini Executive KPIs */}
              <div className="grid grid-cols-3 gap-1.5">
                <div className="bg-surface-low border border-border-subtle rounded-xs p-1.5">
                  <p className="text-[10px] font-bold text-on-surface-variant">IBGE PAM</p>
                  <p className="font-headline text-[12px] font-bold text-deep-forest-green tabular-nums">
                    {NATIONAL_SUMMARY.grossProductionValue}
                  </p>
                </div>
                <div className="bg-surface-low border border-border-subtle rounded-xs p-1.5">
                  <p className="text-[10px] font-bold text-on-surface-variant">ANA SAR</p>
                  <p className="font-headline text-[12px] font-bold text-on-info-soft tabular-nums">
                    {NATIONAL_SUMMARY.reservoirPct}%
                  </p>
                </div>
                <div className="bg-surface-low border border-border-subtle rounded-xs p-1.5">
                  <p className="text-[10px] font-bold text-on-surface-variant">Em Alerta</p>
                  <p className="font-headline text-[12px] font-bold text-danger tabular-nums">
                    {NATIONAL_SUMMARY.alertsCount} mun.
                  </p>
                </div>
              </div>

              {/* Regional Synthesis */}
              <div className="bg-surface-low border border-border-subtle rounded-xs p-2.5 flex flex-col gap-1">
                <p className="text-[11px] font-bold text-on-surface">Síntese Regional</p>
                <p className="text-[11.5px] text-on-surface-variant leading-snug">
                  Déficit severo no Semiárido (R$ 3,6 bi em perdas CNM) e excesso hídrico nas bacias do Taquari-Antas e Guaíba (RS).
                </p>
              </div>

              {/* Mini ZARC & Priority Block */}
              <div className="bg-surface-low border border-border-subtle rounded-xs p-2.5 flex flex-col gap-1">
                <p className="text-[11px] font-bold text-on-surface">Recomendações Prioritárias</p>
                <p className="text-[11px] text-on-surface-variant leading-snug">
                  1. Irrigação noturna localizada no Vale do São Francisco (-18% evapotranspiração).
                </p>
                <p className="text-[11px] text-on-surface-variant leading-snug">
                  2. Observância estrita dos decêndios ZARC Solo Tipo 1–3 para Safra 2025/2026.
                </p>
              </div>

              {/* A4 Footer Strip */}
              <div className="pt-2 border-t border-border-subtle flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
                <span>Fontes: INMET · ANA · IBGE · CNM</span>
                <span>Pág. 1/6</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleDownloadPreview}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-deep-forest-green text-on-deep-forest-green font-bold text-[13px] hover:bg-ticker-green transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Baixar Boletim Completo (PDF)</span>
          </button>
          {downloadMessage && (
            <p className="inline-flex items-center justify-center gap-1.5 text-[12px] text-success font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Boletim Executivo aberto para impressão ou exportação em PDF.</span>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
