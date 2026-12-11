'use client';

import React, { useState } from 'react';
import { Bell, ChevronRight } from 'lucide-react';
import { ALERT_BULLETINS } from '@/data/mockData';
import { GeoSelection, ViewId } from '@/types/datavision';

interface HeaderBarProps {
  activeView: ViewId;
  selection: GeoSelection;
  onNavigateView: (view: ViewId) => void;
  onResetToCountry: () => void;
  onBackToRegion: () => void;
  onClearMunicipality: () => void;
}

const VIEW_LABELS: Record<ViewId, string> = {
  panorama: 'Panorama Nacional',
  drilldown: 'Detalhamento Regional',
  laboratorio: 'Laboratório Estatístico',
  alertas: 'Central de Alertas',
};

export default function HeaderBar({
  activeView,
  selection,
  onNavigateView,
  onResetToCountry,
  onBackToRegion,
  onClearMunicipality,
}: HeaderBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const isMapWorkspace = activeView === 'panorama' || activeView === 'drilldown';

  return (
    <header className="bg-[#0F3D2E] text-white px-6 py-3 flex items-center justify-between border-b border-ticker-green shrink-0 relative z-40">
      {/* Left Cluster: System Title | Breadcrumb */}
      <div className="flex items-center min-w-0">
        <button
          type="button"
          onClick={() => {
            onNavigateView('panorama');
            onResetToCountry();
          }}
          className="text-left shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-sm"
        >
          <p className="font-headline text-sm font-semibold leading-tight text-white whitespace-nowrap">
            Sistema de Inteligência Climática &amp; Hídrica
          </p>
          <p className="text-[11px] text-emerald-200/80 leading-tight whitespace-nowrap">
            Análise Descritiva e Preditiva de Riscos
          </p>
        </button>

        <span className="h-7 w-px bg-emerald-700/70 mx-4 shrink-0" aria-hidden="true" />

        {/* Dynamic Interactive Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1 text-xs text-emerald-100 min-w-0 truncate"
        >
          <button
            type="button"
            onClick={onResetToCountry}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isMapWorkspace && selection.level === 'country' && !selection.regionName && !selection.stateName
                ? 'font-semibold text-white'
                : ''
            }`}
          >
            {activeView === 'panorama' ? 'Brasil (27 UFs)' : 'Brasil'}
          </button>

          {activeView === 'drilldown' && selection.regionName && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-emerald-300/80" aria-hidden="true" />
              <button
                type="button"
                onClick={onBackToRegion}
                className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selection.level === 'region' && !selection.stateName ? 'font-semibold text-white' : ''
                }`}
              >
                Região {selection.regionName}
              </button>
            </>
          )}

          {isMapWorkspace && selection.stateName && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-emerald-300/80" aria-hidden="true" />
              <button
                type="button"
                onClick={onClearMunicipality}
                className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !selection.municipalityName ? 'font-semibold text-white' : ''
                }`}
              >
                {selection.stateName}
              </button>
            </>
          )}

          {isMapWorkspace && selection.municipalityName && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-emerald-300/80" aria-hidden="true" />
              <span className="font-semibold text-white truncate">{selection.municipalityName}</span>
            </>
          )}

          {((isMapWorkspace && selection.level === 'country' && !selection.stateName && !selection.regionName) ||
            !isMapWorkspace) && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-emerald-300/80" aria-hidden="true" />
              <span className="font-semibold text-white truncate">{VIEW_LABELS[activeView]}</span>
            </>
          )}
        </nav>
      </div>

      {/* Right Cluster: Company Signature + Notification Bell */}
      <div className="ml-auto flex items-center gap-4 shrink-0">
        <div className="hidden sm:flex items-center gap-2.5 whitespace-nowrap">
          <svg
            viewBox="0 0 80 54"
            fill="none"
            aria-hidden="true"
            className="w-9 h-6 shrink-0"
          >
            <path
              d="M 5 27 C 20 3 60 3 75 27 C 60 51 20 51 5 27 Z"
              stroke="#D2E2B4"
              strokeWidth="4.5"
              strokeLinejoin="round"
              fill="none"
            />
            <circle cx="40" cy="27" r="13" fill="#6B8545" />
            <circle cx="33.75" cy="21.5" r="2.1" fill="#EEF3E6" />
            <rect x="31.5" y="26.5" width="4.5" height="8.5" rx="2" fill="#D2E2B4" />
            <rect x="37.75" y="22.5" width="4.5" height="12.5" rx="2" fill="#98C93C" />
            <rect x="44" y="18.5" width="4.5" height="16.5" rx="2" fill="#F5F7F2" />
          </svg>
          <span className="font-headline text-sm font-semibold tracking-wide text-white">
            Empresa DataVision
          </span>
        </div>

        {/* Notification Bell with Badge */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Central de notificações — 7 alertas ativos"
            aria-expanded={notifOpen}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-sm bg-emerald-900/80 border border-emerald-700/60 text-white hover:bg-emerald-800/80 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-danger text-on-danger text-[10px] font-bold tabular-nums border border-[#0F3D2E] pointer-events-none"
          >
            7
          </span>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-card-surface text-on-surface border border-border-subtle rounded-md shadow-lg overflow-hidden z-50">
              <div className="px-3 py-2 bg-surface-low border-b border-border-subtle flex items-center justify-between">
                <span className="text-[12px] font-bold text-on-surface">
                  Alertas Prioritários (7)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigateView('alertas');
                  }}
                  className="text-[11px] font-bold text-deep-forest-green hover:underline cursor-pointer"
                >
                  Ver Central Completa
                </button>
              </div>
              <div className="divide-y divide-border-subtle max-h-72 overflow-y-auto">
                {ALERT_BULLETINS.slice(0, 4).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onNavigateView('alertas');
                    }}
                    className="w-full text-left px-3 py-2.5 hover:bg-surface-low transition-colors flex flex-col gap-0.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span
                        className={`font-bold ${
                          b.severity === 'ALTO RISCO'
                            ? 'text-danger'
                            : b.severity === 'ATENÇÃO'
                              ? 'text-warning'
                              : 'text-deep-forest-green'
                        }`}
                      >
                        {b.severity} · {b.agency}
                      </span>
                      <span className="font-mono text-on-surface-variant">{b.timestamp.split('•')[1]}</span>
                    </div>
                    <p className="text-[12px] font-bold text-on-surface line-clamp-2">{b.title}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
