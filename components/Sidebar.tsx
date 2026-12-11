'use client';

import React from 'react';
import {
  AlertTriangle,
  BarChart3,
  Globe,
  Map as MapIcon,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
} from 'lucide-react';
import { CropYear, ViewId } from '@/types/datavision';

interface SidebarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  cropYear: CropYear;
  onCropYearChange: (year: CropYear) => void;
}

interface NavItem {
  id: ViewId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const MAP_VIEWS: NavItem[] = [
  { id: 'panorama', label: 'Panorama Nacional', icon: Globe },
  { id: 'drilldown', label: 'Detalhamento Regional', icon: MapIcon },
];

const ANALYTICAL_TOOLS: NavItem[] = [
  { id: 'laboratorio', label: 'Laboratório Estatístico', icon: BarChart3 },
  { id: 'alertas', label: 'Central de Alertas', icon: AlertTriangle, badge: 18 },
];

const CONNECTED_SOURCES = [
  'INMET / INPE',
  'ANA SAR',
  'IBGE PAM',
  'MAPA ZARC',
];

export default function Sidebar({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  cropYear,
  onCropYearChange,
}: SidebarProps) {
  const renderNavButton = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = activeView === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectView(item.id)}
        title={collapsed ? item.label : undefined}
        aria-current={isActive ? 'page' : undefined}
        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-sm text-[12px] font-bold transition-colors cursor-pointer ${
          isActive
            ? 'bg-deep-forest-green text-on-deep-forest-green'
            : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Icon className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="truncate whitespace-nowrap">{item.label}</span>}
        </span>
        {!collapsed && item.badge !== undefined && (
          <span
            className={`px-1.5 py-0.5 rounded-xs text-[10.5px] font-bold tabular-nums shrink-0 ${
              isActive
                ? 'bg-danger text-on-danger'
                : 'bg-danger-soft text-on-danger-soft'
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside
      className={`shrink-0 bg-card-surface border-r border-border-subtle flex flex-col justify-start gap-6 p-3 pb-20 transition-all duration-200 ${
        collapsed ? 'w-16' : 'w-[228px]'
      }`}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between px-1">
          {!collapsed && (
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Navegação
            </span>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
            className="inline-flex items-center justify-center w-7 h-7 rounded-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav aria-label="Menu principal" className="flex flex-col gap-4">
          {/* Group 1: VISÕES DE MAPA */}
          <div className="flex flex-col gap-1">
            {!collapsed && (
              <span className="px-1.5 pb-0.5 text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                VISÕES DE MAPA
              </span>
            )}
            {MAP_VIEWS.map(renderNavButton)}
          </div>

          {/* Group 2: FERRAMENTAS ANALÍTICAS */}
          <div className="flex flex-col gap-1 pt-2 border-t border-border-subtle">
            {!collapsed && (
              <span className="px-1.5 pb-0.5 text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                FERRAMENTAS ANALÍTICAS
              </span>
            )}
            {ANALYTICAL_TOOLS.map(renderNavButton)}
          </div>
        </nav>
      </div>

      {/* Ano-Safra & Connected Data Sources */}
      {!collapsed && (
        <div className="border-t border-border-subtle pt-3 flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="filter-ano-safra"
                className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wide"
              >
                Ano-Safra
              </label>
              <SlidersHorizontal className="w-3.5 h-3.5 text-on-surface-variant" />
            </div>
            <select
              id="filter-ano-safra"
              value={cropYear}
              onChange={(e) => onCropYearChange(e.target.value as CropYear)}
              className="w-full rounded-sm border border-border-subtle bg-surface-low text-on-surface text-[12px] font-semibold py-1.5 px-2 focus:border-deep-forest-green focus:outline-none cursor-pointer"
            >
              <option value="2026">2026 (Atual)</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5 pt-2 border-t border-border-subtle">
            <span className="text-[10.5px] font-bold text-on-surface-variant uppercase tracking-wide">
              Fontes Conectadas
            </span>
            <ul className="flex flex-col gap-1">
              {CONNECTED_SOURCES.map((source) => (
                <li
                  key={source}
                  className="flex items-center gap-2 text-[11px] font-semibold text-on-surface-variant"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-risk-low shrink-0" />
                  <span>{source}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </aside>
  );
}
