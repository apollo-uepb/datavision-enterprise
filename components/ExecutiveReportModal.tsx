'use client';

import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import {
  MACRO_REGIONS,
  NATIONAL_SUMMARY,
  PRIORITY_RISK_MUNICIPALITIES,
  STATES_BY_CODE,
} from '@/data/mockData';
import {
  CROP_YEAR_MULTIPLIERS,
  CropYear,
  GeoSelection,
  MunicipalityMetrics,
} from '@/types/datavision';

interface ExecutiveReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  selection: GeoSelection;
  selectedMunicipality: MunicipalityMetrics | null;
  cropYear: CropYear;
}

export default function ExecutiveReportModal({
  isOpen,
  onClose,
  selection,
  selectedMunicipality,
  cropYear,
}: ExecutiveReportModalProps) {
  if (!isOpen) return null;

  const ym = CROP_YEAR_MULTIPLIERS[cropYear];

  const region = selection.regionCode ? MACRO_REGIONS[selection.regionCode] : null;
  const state = selection.stateCode ? STATES_BY_CODE[selection.stateCode] : null;
  const scopeTitle = selectedMunicipality
    ? `${selectedMunicipality.name} (${selectedMunicipality.ufSigla})`
    : state
      ? `${state.name} (${state.sigla})`
      : region
        ? `Macrorregião ${region.name}`
        : 'Brasil — Panorama Consolidado';

  const handlePrintPdf = () => {
    window.print();
  };

  const handleExportCsv = () => {
    const headers = [
      'Macrorregiao',
      'Precipitacao_mm',
      'Temperatura_C',
      'Reservatorios_ANA_pct',
      'Municipios_Alerta',
      'Rendimento_kg_ha',
    ];
    const rows = Object.values(MACRO_REGIONS).map((r) => [
      r.name,
      Math.round(r.precipMm * ym),
      r.tempC,
      Math.min(100, Math.round(r.reservoirPct * ym)),
      r.alertsCount,
      Math.round(r.yieldKgHa * ym),
    ]);
    const csvContent =
      [headers.join(';'), ...rows.map((row) => row.join(';'))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `datavision_boletim_agroclimatico_${cropYear}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="bg-card-surface border border-border-subtle rounded-md shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Toolbar */}
        <div className="px-4 py-3 bg-surface-low border-b border-border-subtle flex items-center justify-between gap-3">
          <div>
            <h2 id="report-modal-title" className="font-headline text-[15px] font-semibold text-on-surface">
              Gerar Boletim Executivo (PDF / CSV)
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Pré-visualização pronta para impressão A4 · Escopo: {scopeTitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-border-subtle bg-card-surface text-on-surface hover:bg-surface-container text-[12px] font-bold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-deep-forest-green text-on-deep-forest-green hover:bg-ticker-green text-[12px] font-bold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / Salvar PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar pré-visualização do boletim"
              className="w-8 h-8 inline-flex items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Report Content */}
        <div className="p-6 overflow-y-auto bg-surface-container">
          <div
            id="printable-executive-report"
            className="bg-card-surface border border-border-subtle rounded-xs shadow-sm mx-auto max-w-2xl overflow-hidden"
          >
            {/* Branded Report Header */}
            <div className="bg-deep-forest-green text-on-deep-forest-green px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-headline text-[18px] font-bold tracking-tight">DataVision</p>
                <p className="text-[11px] text-primary-soft">
                  Inteligência Climática, Hidrológica e de Risco Agrícola
                </p>
              </div>
              <div className="text-right font-mono text-[11px]">
                <p className="text-primary-soft font-semibold">BOLETIM EXECUTIVO · SAFRA {cropYear}</p>
                <p className="text-white/80">Edição Nº 48/{cropYear}</p>
              </div>
            </div>

            <div className="p-6 flex flex-col gap-5">
              {/* Scope Title */}
              <div className="border-b border-border-subtle pb-3">
                <p className="text-[11px] font-bold uppercase text-deep-forest-green">
                  Relatório Técnico Situacional
                </p>
                <h3 className="font-headline text-[18px] font-bold text-on-surface">
                  {scopeTitle} — Impactos Climáticos &amp; Safra {cropYear}
                </h3>
              </div>

              {/* 4 KPI Strip */}
              <div className="grid grid-cols-4 gap-3">
                <div className="bg-surface-low border border-border-subtle rounded-xs p-3">
                  <p className="text-[11px] font-bold text-on-surface-variant">IBGE PAM</p>
                  <p className="font-headline text-[16px] font-bold text-deep-forest-green tabular-nums">
                    R$ {(928 * ym).toFixed(1).replace('.', ',')} bi
                  </p>
                </div>
                <div className="bg-surface-low border border-border-subtle rounded-xs p-3">
                  <p className="text-[11px] font-bold text-on-surface-variant">ANA SAR</p>
                  <p className="font-headline text-[16px] font-bold text-info tabular-nums">
                    {Math.min(
                      100,
                      Math.round(
                        (selectedMunicipality
                          ? selectedMunicipality.reservoirPct
                          : state
                            ? state.reservoirPct
                            : region
                              ? region.reservoirPct
                              : NATIONAL_SUMMARY.reservoirPct) * ym
                      )
                    )}
                    %
                  </p>
                </div>
                <div className="bg-surface-low border border-border-subtle rounded-xs p-3">
                  <p className="text-[11px] font-bold text-on-surface-variant">Perdas CNM (NE)</p>
                  <p className="font-headline text-[16px] font-bold text-danger tabular-nums">
                    R$ 3,6 bi
                  </p>
                </div>
                <div className="bg-surface-low border border-border-subtle rounded-xs p-3">
                  <p className="text-[11px] font-bold text-on-surface-variant">Em Alerta</p>
                  <p className="font-headline text-[16px] font-bold text-warning tabular-nums">
                    {state
                      ? `${state.alertsCount} mun.`
                      : region
                        ? `${region.alertsCount} mun.`
                        : `${NATIONAL_SUMMARY.alertsCount} mun.`}
                  </p>
                </div>
              </div>

              {/* Regional Summary Table */}
              <div>
                <h4 className="font-headline text-[13px] font-bold text-on-surface mb-2">
                  Síntese por Macrorregião (INMET · ANA · CONAB)
                </h4>
                <table className="w-full text-left border-collapse border border-border-subtle text-[12px]">
                  <thead>
                    <tr className="bg-surface-low border-b border-border-subtle text-on-surface-variant">
                      <th className="py-2 px-3 font-bold">Macrorregião</th>
                      <th className="py-2 px-3 font-bold text-right">Chuva (mm)</th>
                      <th className="py-2 px-3 font-bold text-right">Temp. (°C)</th>
                      <th className="py-2 px-3 font-bold text-right">Reserv. ANA</th>
                      <th className="py-2 px-3 font-bold text-right">Alertas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle tabular-nums">
                    {Object.values(MACRO_REGIONS).map((r) => (
                      <tr key={r.code}>
                        <td className="py-1.5 px-3 font-bold text-on-surface">{r.name}</td>
                        <td className="py-1.5 px-3 text-right">{Math.round(r.precipMm * ym)} mm</td>
                        <td className="py-1.5 px-3 text-right">
                          {r.tempC.toFixed(1).replace('.', ',')}°C
                        </td>
                        <td className="py-1.5 px-3 text-right">
                          {Math.min(100, Math.round(r.reservoirPct * ym))}%
                        </td>
                        <td className="py-1.5 px-3 text-right font-bold">{r.alertsCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Priority Risk Action */}
              <div className="bg-surface-low border border-border-subtle rounded-xs p-3.5">
                <h4 className="font-headline text-[13px] font-bold text-on-surface mb-1.5">
                  Ações Prioritárias (Horizonte 90 Dias)
                </h4>
                <ul className="flex flex-col gap-1 text-[12px] text-on-surface-variant">
                  {PRIORITY_RISK_MUNICIPALITIES.map((p) => (
                    <li key={p.municipality}>
                      <strong className="text-on-surface">{p.municipality}:</strong> Risco{' '}
                      {p.riskLabel} · Impacto {p.cropImpact} · Recomendação: {p.action}.
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
                <span>Fontes Oficiais: INMET · INPE · ANA SAR · IBGE PAM · CONAB · CNM</span>
                <span>Emitido em 11/12/2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
