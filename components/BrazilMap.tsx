'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  CloudRain,
  CloudSun,
  Droplets,
  Eye,
  EyeOff,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sun,
  Waves,
  X,
} from 'lucide-react';
import {
  GeoFeatureProperties,
  GeoJsonFeature,
  GeoJsonFeatureCollection,
  fetchIbgeMalha,
  fetchIbgeMunicipiosByUF,
  getCountryLocalMalhaPath,
  getCountryMalhaUrl,
  getCountryUfsLocalMalhaPath,
  getCountryUfsMalhaUrl,
  getRegionLocalMalhaPath,
  getRegionMalhaUrl,
  getStateLocalMalhaPath,
  getStateMunicipalitiesMalhaUrl,
} from '@/lib/ibge';
import {
  getMapHeaderInfo,
  getMapLegendInfo,
  getTabChoroplethColor,
  getTerritoryMetrics,
} from '@/lib/geoMetrics';
import {
  MACRO_REGIONS,
  STATES_BY_CODE,
  getMunicipalityMetrics,
} from '@/data/mockData';
import {
  CropYear,
  DrawerTabId,
  GeoSelection,
  IbgeMunicipio,
  MacroRegionCode,
  MapMode,
  MunicipalityMetrics,
  RiskLevel,
} from '@/types/datavision';

interface BrazilMapProps {
  mapMode: MapMode;
  activeTab: DrawerTabId;
  selection: GeoSelection;
  cropYear: CropYear;
  onSelectRegion: (regionCode: MacroRegionCode | null, drillDown?: boolean) => void;
  onSelectState: (stateCode: string | null, drillDown?: boolean) => void;
  onSelectMunicipality: (muni: MunicipalityMetrics | null) => void;
  onResetToCountry: () => void;
  onBackToRegion: () => void;
}

interface TransformState {
  key: string;
  x: number;
  y: number;
  scale: number;
  animate: boolean;
}

interface HoveredMeta {
  key: string;
  codarea: string;
  title: string;
  subtitle: string;
  weatherSummary: string;
  metrics: Array<{ label: string; value: string; tone?: 'danger' | 'warning' | 'success' | 'info' }>;
}

interface PrecomputedFeature {
  id: string;
  d: string;
  centroid: [number, number];
  properties: GeoFeatureProperties;
}

interface StyledPathItem {
  id: string;
  d: string;
  fill: string;
}

const SVG_WIDTH = 640;
const SVG_HEIGHT = 500;
const MAP_PAD = 24;
const MIN_SCALE = 1;
const MAX_SCALE = 8;
const DRAG_THRESHOLD_PX = 5;

const RISK_LABEL_PT: Record<RiskLevel, string> = {
  baixo: 'Baixo',
  moderado: 'Moderado',
  alto: 'Alto',
  critico: 'Crítico',
};

const REGION_ANCHOR_STATE: Record<MacroRegionCode, { code: string; sigla: string }> = {
  '1': { code: '13', sigla: 'AM' },
  '2': { code: '25', sigla: 'PB' },
  '3': { code: '35', sigla: 'SP' },
  '4': { code: '43', sigla: 'RS' },
  '5': { code: '51', sigla: 'MT' },
};

function clampTransform(
  x: number,
  y: number,
  scale: number
): { x: number; y: number; scale: number } {
  const clampedScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
  if (clampedScale <= 1.005) {
    return { x: 0, y: 0, scale: 1 };
  }
  const minX = SVG_WIDTH - SVG_WIDTH * clampedScale - 120;
  const maxX = 120;
  const minY = SVG_HEIGHT - SVG_HEIGHT * clampedScale - 100;
  const maxY = 100;
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
    scale: clampedScale,
  };
}

function clientToSvgViewBox(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number
): { x: number; y: number; fitScale: number } {
  const rect = svg.getBoundingClientRect();
  const scaleX = rect.width / SVG_WIDTH;
  const scaleY = rect.height / SVG_HEIGHT;
  const fitScale = Math.min(scaleX, scaleY) || 1;
  const offsetX = (rect.width - SVG_WIDTH * fitScale) / 2;
  const offsetY = (rect.height - SVG_HEIGHT * fitScale) / 2;
  return {
    x: (clientX - rect.left - offsetX) / fitScale,
    y: (clientY - rect.top - offsetY) / fitScale,
    fitScale,
  };
}

function computeTooltipCoords(pos: { x: number; y: number; w: number; h: number }): {
  left: number;
  top: number;
} {
  const tipW = 272;
  const tipH = 172;
  const pad = 12;
  const placeLeft = pos.x + tipW + 18 > pos.w;
  const left = placeLeft
    ? Math.max(pad, pos.x - tipW - 14)
    : Math.min(Math.max(pad, pos.x + 14), pos.w - tipW - pad);
  const top = Math.min(
    Math.max(pad, pos.y - 24),
    Math.max(pad, pos.h - tipH - pad)
  );
  return { left: Math.round(left), top: Math.round(top) };
}

interface MapPathsLayerProps {
  paths: StyledPathItem[];
  selectedId: string | null;
  defaultStrokeWidth: number;
  selectedStrokeWidth: number;
  onFeatureHover: (codarea: string) => void;
  onFeatureClick: (codarea: string) => void;
}

const MapPathsLayer = React.memo(function MapPathsLayer({
  paths,
  selectedId,
  defaultStrokeWidth,
  selectedStrokeWidth,
  onFeatureHover,
  onFeatureClick,
}: MapPathsLayerProps) {
  const orderedPaths = useMemo(() => {
    if (!selectedId) return paths;
    const selected = paths.find((p) => p.id === selectedId);
    if (!selected) return paths;
    return [...paths.filter((p) => p.id !== selectedId), selected];
  }, [paths, selectedId]);

  return (
    <g>
      {orderedPaths.map((item) => {
        const isSelected = item.id === selectedId;
        return (
          <path
            key={item.id}
            d={item.d}
            fill={item.fill}
            stroke={isSelected ? '#0F3D2E' : '#FFFFFF'}
            strokeWidth={isSelected ? selectedStrokeWidth : defaultStrokeWidth}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className="cursor-pointer transition-[fill,filter] duration-200 hover:brightness-95"
            onMouseEnter={() => onFeatureHover(item.id)}
            onClick={() => onFeatureClick(item.id)}
          />
        );
      })}
    </g>
  );
});

export default function BrazilMap({
  mapMode,
  activeTab,
  selection,
  cropYear,
  onSelectRegion,
  onSelectState,
  onSelectMunicipality,
  onResetToCountry,
  onBackToRegion,
}: BrazilMapProps) {
  const [loaded, setLoaded] = useState<{
    key: string;
    geoData: GeoJsonFeatureCollection;
    muniIndex: Record<string, IbgeMunicipio>;
  } | null>(null);
  const [errorState, setErrorState] = useState<{ key: string; message: string } | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  const [transformState, setTransformState] = useState<TransformState>({
    key: 'country-ufs:::',
    x: 0,
    y: 0,
    scale: 1,
    animate: false,
  });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [hoveredMeta, setHoveredMeta] = useState<HoveredMeta | null>(null);
  const [showLabels, setShowLabels] = useState<boolean>(false);

  // Municipality search dropdown state (scoped to geoScopeKey so scope changes auto-reset without setState in effect)
  const [muniSearch, setMuniSearch] = useState<{
    scopeKey: string;
    query: string;
    open: boolean;
  }>({ scopeKey: 'country-ufs:::', query: '', open: false });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const panZoomGroupRef = useRef<SVGGElement | null>(null);
  const zoomBadgeRef = useRef<HTMLSpanElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const suppressClickRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const hoveredCodareaRef = useRef<string | null>(null);
  const lastMousePosRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const liveTransformRef = useRef<{ x: number; y: number; scale: number }>({
    x: 0,
    y: 0,
    scale: 1,
  });
  const rafIdRef = useRef<number | null>(null);
  const wheelCommitTimerRef = useRef<number | null>(null);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    startTx: number;
    startTy: number;
    movedBeyondThreshold: boolean;
  }>({
    active: false,
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startTx: 0,
    startTy: 0,
    movedBeyondThreshold: false,
  });

  const isCountryStatesMode = mapMode === 'panorama' && selection.level === 'country';
  const mapGeoMode = isCountryStatesMode ? 'country-ufs' : selection.level;
  const activeKey = `${mapGeoMode}:${selection.regionCode ?? ''}:${selection.stateSigla ?? ''}:${reloadTick}`;
  const geoScopeKey = `${mapGeoMode}:${selection.regionCode ?? ''}:${selection.stateSigla ?? ''}`;
  const hoverScopeKey = `${geoScopeKey}:${activeTab}:${cropYear}`;
  const geoScopeKeyRef = useRef<string>(geoScopeKey);

  useEffect(() => {
    geoScopeKeyRef.current = geoScopeKey;
    liveTransformRef.current = { x: 0, y: 0, scale: 1 };
    hoveredCodareaRef.current = null;
    if (panZoomGroupRef.current) {
      panZoomGroupRef.current.style.transition = 'none';
      panZoomGroupRef.current.setAttribute('transform', 'translate(0, 0) scale(1)');
    }
    if (zoomBadgeRef.current) {
      zoomBadgeRef.current.textContent = '1.0x';
    }
  }, [geoScopeKey]);

  useEffect(() => {
    hoveredCodareaRef.current = null;
  }, [activeTab, cropYear]);

  const muniQuery = muniSearch.scopeKey === geoScopeKey ? muniSearch.query : '';
  const muniSearchOpen = muniSearch.scopeKey === geoScopeKey ? muniSearch.open : false;

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      if (wheelCommitTimerRef.current !== null) window.clearTimeout(wheelCommitTimerRef.current);
    };
  }, []);

  const error = errorState?.key === activeKey ? errorState.message : null;
  const loading = !error && loaded?.key !== activeKey;
  const geoData = loaded?.key === activeKey ? loaded.geoData : null;
  const muniIndex = useMemo(
    () => (loaded?.key === activeKey ? loaded.muniIndex : {}),
    [loaded, activeKey]
  );

  // Automatically resets to { x: 0, y: 0, scale: 1 } whenever geoScopeKey changes
  const transform =
    transformState.key === geoScopeKey
      ? transformState
      : { key: geoScopeKey, x: 0, y: 0, scale: 1, animate: false };

  const hovered = hoveredMeta?.key === hoverScopeKey ? hoveredMeta : null;

  const applyLiveTransformToDom = useCallback(
    (next: { x: number; y: number; scale: number }) => {
      liveTransformRef.current = next;
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        if (panZoomGroupRef.current) {
          panZoomGroupRef.current.style.transition = 'none';
          panZoomGroupRef.current.setAttribute(
            'transform',
            `translate(${next.x}, ${next.y}) scale(${next.scale})`
          );
        }
        if (zoomBadgeRef.current) {
          zoomBadgeRef.current.textContent = `${next.scale.toFixed(1)}x`;
        }
      });
    },
    []
  );

  // Fetch IBGE GeoJSON boundaries (local /geo/*.json first, live IBGE fallback)
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      try {
        if (selection.level === 'state' && selection.stateSigla) {
          const [malha, munis] = await Promise.all([
            fetchIbgeMalha(
              getStateMunicipalitiesMalhaUrl(selection.stateSigla),
              controller.signal,
              getStateLocalMalhaPath(selection.stateSigla)
            ),
            fetchIbgeMunicipiosByUF(selection.stateSigla, controller.signal),
          ]);
          if (cancelled) return;
          setLoaded({ key: activeKey, geoData: malha, muniIndex: munis });
          setErrorState(null);
        } else if (selection.level === 'region' && selection.regionCode) {
          const macro = MACRO_REGIONS[selection.regionCode];
          const malha = await fetchIbgeMalha(
            getRegionMalhaUrl(macro.sigla),
            controller.signal,
            getRegionLocalMalhaPath(macro.sigla)
          );
          if (cancelled) return;
          setLoaded({ key: activeKey, geoData: malha, muniIndex: {} });
          setErrorState(null);
        } else if (isCountryStatesMode) {
          const malha = await fetchIbgeMalha(
            getCountryUfsMalhaUrl(),
            controller.signal,
            getCountryUfsLocalMalhaPath()
          );
          if (cancelled) return;
          setLoaded({ key: activeKey, geoData: malha, muniIndex: {} });
          setErrorState(null);
        } else {
          const malha = await fetchIbgeMalha(
            getCountryMalhaUrl(),
            controller.signal,
            getCountryLocalMalhaPath()
          );
          if (cancelled) return;
          setLoaded({ key: activeKey, geoData: malha, muniIndex: {} });
          setErrorState(null);
        }
      } catch (err) {
        if (cancelled || (err as Error).name === 'AbortError') return;
        setErrorState({
          key: activeKey,
          message: (err as Error).message || 'Erro ao consultar a API Malhas IBGE v3.',
        });
      }
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeKey, isCountryStatesMode, selection.level, selection.regionCode, selection.stateSigla]);

  // Native non-passive wheel listener for cursor-anchored zoom via rAF
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const svg = svgRef.current;
      if (!svg) return;

      const pt = clientToSvgViewBox(svg, e.clientX, e.clientY);
      const zoomFactor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      const scope = geoScopeKeyRef.current;
      const cur = liveTransformRef.current;

      const targetScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, cur.scale * zoomFactor));
      const gx = (pt.x - cur.x) / cur.scale;
      const gy = (pt.y - cur.y) / cur.scale;
      const rawX = pt.x - gx * targetScale;
      const rawY = pt.y - gy * targetScale;
      const clamped = clampTransform(rawX, rawY, targetScale);

      if (hoveredCodareaRef.current !== null) {
        hoveredCodareaRef.current = null;
        setHoveredMeta(null);
      }

      applyLiveTransformToDom(clamped);

      if (wheelCommitTimerRef.current !== null) {
        window.clearTimeout(wheelCommitTimerRef.current);
      }
      wheelCommitTimerRef.current = window.setTimeout(() => {
        wheelCommitTimerRef.current = null;
        setTransformState({
          key: scope,
          ...liveTransformRef.current,
          animate: false,
        });
      }, 90);
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, [applyLiveTransformToDom]);

  // Close municipality search dropdown on outside click
  useEffect(() => {
    if (!muniSearchOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setMuniSearch((prev) => ({
          scopeKey: geoScopeKeyRef.current,
          query: prev.scopeKey === geoScopeKeyRef.current ? prev.query : '',
          open: false,
        }));
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [muniSearchOpen]);

  // Stage 1: Strictly memoize D3 projection & SVG path strings on [geoData, dimensions] ONLY
  const dimensions = useMemo(
    () => ({ width: SVG_WIDTH, height: SVG_HEIGHT, pad: MAP_PAD }),
    []
  );

  const precomputedGeometry = useMemo(() => {
    if (!geoData || !geoData.features || geoData.features.length === 0) {
      return {
        features: [] as PrecomputedFeature[],
        centroidByCode: new Map<string, [number, number]>(),
      };
    }

    const projection = geoMercator().fitExtent(
      [
        [dimensions.pad, dimensions.pad],
        [dimensions.width - dimensions.pad, dimensions.height - dimensions.pad],
      ],
      geoData as unknown as GeoJSON.FeatureCollection
    );
    const pathGenerator = geoPath().projection(projection);

    const centroids = new Map<string, [number, number]>();
    const features: PrecomputedFeature[] = geoData.features.map((feature: GeoJsonFeature) => {
      const id = String(feature.properties?.codarea ?? '');
      const d = pathGenerator(feature as unknown as GeoJSON.Feature) || '';
      const centroid = pathGenerator.centroid(feature as unknown as GeoJSON.Feature);
      if (!Number.isNaN(centroid[0]) && !Number.isNaN(centroid[1])) {
        centroids.set(id, [centroid[0], centroid[1]]);
      }
      return {
        id,
        d,
        centroid: [centroid[0], centroid[1]],
        properties: feature.properties,
      };
    });

    return { features, centroidByCode: centroids };
  }, [geoData, dimensions]);

  // Stage 2: Map precomputed paths to activeTab choropleth colors via getTerritoryMetrics
  const styledPaths = useMemo<StyledPathItem[]>(() => {
    return precomputedGeometry.features.map((item) => {
      const codarea = item.id;
      let fill = '#4ADE80';

      if (isCountryStatesMode || selection.level === 'region') {
        const uf = STATES_BY_CODE[codarea];
        const name = uf?.name ?? `UF ${codarea}`;
        const reg = uf?.regionCode ?? codarea.charAt(0);
        const metrics = getTerritoryMetrics(codarea, name, reg, cropYear);
        fill = getTabChoroplethColor(metrics, activeTab);
      } else if (selection.level === 'country') {
        const macro = MACRO_REGIONS[codarea as MacroRegionCode];
        const name = macro?.name ?? `Região ${codarea}`;
        const metrics = getTerritoryMetrics(codarea, name, codarea, cropYear);
        fill = getTabChoroplethColor(metrics, activeTab);
      } else if (selection.level === 'state' && selection.stateSigla) {
        const muniObj = muniIndex[codarea];
        const name = muniObj?.nome || `Município ${codarea}`;
        const reg = selection.regionCode ?? codarea.charAt(0);
        const metrics = getTerritoryMetrics(codarea, name, reg, cropYear);
        fill = getTabChoroplethColor(metrics, activeTab);
      }

      return {
        id: codarea,
        d: item.d,
        fill,
      };
    });
  }, [
    precomputedGeometry,
    muniIndex,
    isCountryStatesMode,
    selection.level,
    selection.regionCode,
    selection.stateSigla,
    activeTab,
    cropYear,
  ]);

  // Stage 3: Floating callout badges (when showLabels is toggled ON)
  const callouts = useMemo(() => {
    if (!showLabels || selection.level === 'state') return [];

    const result: Array<{
      id: string;
      x: number;
      y: number;
      title: string;
      metric: string;
      tone: 'danger' | 'warning' | 'success' | 'info' | 'flood';
      icon: 'rain' | 'sun' | 'partly' | 'storm' | 'alert';
      alwaysShow: boolean;
    }> = [];

    const formatMetricForTab = (m: ReturnType<typeof getTerritoryMetrics>) => {
      if (activeTab === 'seca') {
        return `SPI ${m.spiIndex > 0 ? '+' : ''}${m.spiIndex.toFixed(1)} · ${m.reservoirPct}%`;
      }
      if (activeTab === 'safra') {
        return `ZARC ${m.zarcRiskTier}% · ${m.yieldKgHa.toLocaleString('pt-BR')} kg/ha`;
      }
      if (activeTab === 'previsoes') {
        return `${m.forecastAnomalyPct >= 0 ? '+' : ''}${m.forecastAnomalyPct}% (90d)`;
      }
      return `${m.precipMm}mm · ${m.tempC.toFixed(0)}°C`;
    };

    const getToneForTab = (
      m: ReturnType<typeof getTerritoryMetrics>
    ): 'danger' | 'warning' | 'success' | 'info' | 'flood' => {
      if (activeTab === 'seca') {
        if (m.hydricStatus === 'cheia' || m.hydricStatus === 'excesso') return 'flood';
        if (m.droughtRiskPct >= 60) return 'danger';
        if (m.droughtRiskPct >= 40) return 'warning';
        return 'success';
      }
      if (activeTab === 'safra') {
        return m.zarcRiskTier === 40 ? 'danger' : m.zarcRiskTier === 30 ? 'warning' : 'success';
      }
      if (activeTab === 'previsoes') {
        if (m.forecastAnomalyPct >= 15) return 'flood';
        if (m.forecastAnomalyPct <= -20) return 'danger';
        if (m.forecastAnomalyPct <= -8) return 'warning';
        return 'success';
      }
      return m.riskLevel === 'critico'
        ? 'danger'
        : m.riskLevel === 'alto' || m.riskLevel === 'moderado'
          ? 'warning'
          : 'success';
    };

    if (isCountryStatesMode || selection.level === 'region') {
      const featuredCountryUfs = new Set(['13', '15', '21', '25', '29', '51', '50', '31', '35', '43']);
      for (const item of precomputedGeometry.features) {
        const uf = STATES_BY_CODE[item.id];
        if (!uf || Number.isNaN(item.centroid[0]) || Number.isNaN(item.centroid[1])) continue;
        const m = getTerritoryMetrics(uf.code, uf.name, uf.regionCode, cropYear);
        result.push({
          id: uf.code,
          x: item.centroid[0],
          y: item.centroid[1],
          title: uf.sigla,
          metric: formatMetricForTab(m),
          tone: getToneForTab(m),
          icon:
            m.hydricStatus === 'cheia'
              ? 'storm'
              : m.precipMm < 55
                ? 'sun'
                : m.precipMm > 140
                  ? 'rain'
                  : 'partly',
          alwaysShow: selection.level === 'region' || featuredCountryUfs.has(uf.code),
        });
      }
    } else if (selection.level === 'country') {
      for (const item of precomputedGeometry.features) {
        const macro = MACRO_REGIONS[item.id as MacroRegionCode];
        if (!macro || Number.isNaN(item.centroid[0]) || Number.isNaN(item.centroid[1])) continue;
        const m = getTerritoryMetrics(macro.code, macro.name, macro.code, cropYear);
        result.push({
          id: macro.code,
          x: item.centroid[0],
          y: item.centroid[1],
          title: macro.name,
          metric: formatMetricForTab(m),
          tone: getToneForTab(m),
          icon: macro.weatherIcon,
          alwaysShow: true,
        });
      }
    }

    return result;
  }, [
    showLabels,
    selection.level,
    isCountryStatesMode,
    precomputedGeometry,
    activeTab,
    cropYear,
  ]);

  // Alphabetical list of municipalities for the search dropdown at municipal level
  const municipalityOptions = useMemo(() => {
    if (selection.level !== 'state' || !selection.stateSigla) return [];
    const list = Object.values(muniIndex);
    return list
      .map((m) => ({
        codarea: String(m.id),
        name: m.nome,
        mesorregiao: m.microrregiao?.mesorregiao?.nome || selection.stateName || '',
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [muniIndex, selection.level, selection.stateSigla, selection.stateName]);

  const filteredMunicipalities = useMemo(() => {
    const q = muniQuery.trim().toLowerCase();
    if (!q) return municipalityOptions.slice(0, 40);
    return municipalityOptions
      .filter((m) => m.name.toLowerCase().includes(q))
      .slice(0, 40);
  }, [municipalityOptions, muniQuery]);

  // Smooth zoom button helper centered at SVG center
  const zoomByFactor = useCallback(
    (factor: number) => {
      const cur = liveTransformRef.current;
      const targetScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, cur.scale * factor));
      const cx = SVG_WIDTH / 2;
      const cy = SVG_HEIGHT / 2;
      const gx = (cx - cur.x) / cur.scale;
      const gy = (cy - cur.y) / cur.scale;
      const clamped = clampTransform(cx - gx * targetScale, cy - gy * targetScale, targetScale);
      liveTransformRef.current = clamped;
      if (panZoomGroupRef.current) {
        panZoomGroupRef.current.style.transition = 'transform 180ms ease-out';
      }
      setTransformState({
        key: geoScopeKey,
        ...clamped,
        animate: true,
      });
    },
    [geoScopeKey]
  );

  const resetZoom = useCallback(() => {
    const reset = { x: 0, y: 0, scale: 1 };
    liveTransformRef.current = reset;
    if (panZoomGroupRef.current) {
      panZoomGroupRef.current.style.transition = 'transform 180ms ease-out';
    }
    setTransformState({
      key: geoScopeKey,
      ...reset,
      animate: true,
    });
  }, [geoScopeKey]);

  const handleSelectMunicipalityFromSearch = (codarea: string, name: string, mesorregiao: string) => {
    if (!selection.stateSigla) return;
    const base = getMunicipalityMetrics(codarea, name, selection.stateSigla, mesorregiao);
    const tm = getTerritoryMetrics(codarea, name, selection.regionCode ?? codarea.charAt(0), cropYear);
    onSelectMunicipality({
      ...base,
      precipMm: tm.precipMm,
      tempC: tm.tempC,
      humidityPct: tm.humidityPct,
      riskScore: tm.riskScore,
      riskLevel: tm.riskLevel,
      hydricStatus: tm.hydricStatus,
      riverQuotaM: tm.riverQuotaM,
      yieldKgHa: tm.yieldKgHa,
      plantedAreaHa: tm.plantedAreaHa,
      productionTons: tm.productionTons,
      mainCulture: tm.mainCultures,
      reservoirPct: tm.reservoirPct,
      preventiveAction: tm.preventiveAction,
    });

    const centroid = precomputedGeometry.centroidByCode.get(codarea);
    if (centroid) {
      const targetScale = 3.5;
      const clamped = clampTransform(
        SVG_WIDTH / 2 - centroid[0] * targetScale,
        SVG_HEIGHT / 2 - centroid[1] * targetScale,
        targetScale
      );
      liveTransformRef.current = clamped;
      if (panZoomGroupRef.current) {
        panZoomGroupRef.current.style.transition = 'transform 180ms ease-out';
      }
      setTransformState({
        key: geoScopeKey,
        ...clamped,
        animate: true,
      });
    }
    setMuniSearch({ scopeKey: geoScopeKey, query: name, open: false });
  };

  // Pointer panning handlers with 5px drag suppression threshold
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, select, [data-map-ui]')) return;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startTx: liveTransformRef.current.x,
      startTy: liveTransformRef.current.y,
      movedBeyondThreshold: false,
    };
    suppressClickRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;

    const dxScreen = e.clientX - dragRef.current.startClientX;
    const dyScreen = e.clientY - dragRef.current.startClientY;
    const dist = Math.hypot(dxScreen, dyScreen);

    if (!dragRef.current.movedBeyondThreshold) {
      if (dist <= DRAG_THRESHOLD_PX) return;
      dragRef.current.movedBeyondThreshold = true;
      suppressClickRef.current = true;
      isDraggingRef.current = true;
      setIsDragging(true);
      if (hoveredCodareaRef.current !== null) {
        hoveredCodareaRef.current = null;
        setHoveredMeta(null);
      }
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const fitScale = Math.min(rect.width / SVG_WIDTH, rect.height / SVG_HEIGHT) || 1;
    const dxSvg = dxScreen / fitScale;
    const dySvg = dyScreen / fitScale;

    const clamped = clampTransform(
      dragRef.current.startTx + dxSvg,
      dragRef.current.startTy + dySvg,
      liveTransformRef.current.scale
    );

    applyLiveTransformToDom(clamped);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const didDrag = dragRef.current.movedBeyondThreshold;
    dragRef.current.active = false;
    dragRef.current.movedBeyondThreshold = false;
    isDraggingRef.current = false;
    setIsDragging(false);

    if (didDrag) {
      setTransformState({
        key: geoScopeKey,
        ...liveTransformRef.current,
        animate: false,
      });
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 40);
    }
  };

  const handleContainerMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (dragRef.current.movedBeyondThreshold || isDraggingRef.current) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pos = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      w: rect.width,
      h: rect.height,
    };
    lastMousePosRef.current = pos;
    if (hoveredCodareaRef.current && tooltipRef.current) {
      const { left, top } = computeTooltipCoords(pos);
      tooltipRef.current.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    }
  }, []);

  useLayoutEffect(() => {
    if (!hovered || !tooltipRef.current || !lastMousePosRef.current) return;
    const { left, top } = computeTooltipCoords(lastMousePosRef.current);
    tooltipRef.current.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  }, [hovered]);

  const clearHover = useCallback(() => {
    if (hoveredCodareaRef.current !== null) {
      hoveredCodareaRef.current = null;
      setHoveredMeta(null);
    }
  }, []);

  const buildTooltipMetrics = useCallback(
    (tm: ReturnType<typeof getTerritoryMetrics>): HoveredMeta['metrics'] => {
      if (activeTab === 'seca') {
        return [
          {
            label: 'Índice SPI',
            value: `${tm.spiIndex > 0 ? '+' : ''}${tm.spiIndex.toFixed(2).replace('.', ',')}`,
            tone: tm.spiIndex >= 0.6 ? 'info' : tm.spiIndex <= -0.8 ? 'danger' : 'success',
          },
          {
            label: 'Reservatórios ANA',
            value: `${tm.reservoirPct}%`,
            tone: tm.reservoirPct >= 80 ? 'info' : tm.reservoirPct <= 45 ? 'danger' : 'success',
          },
          {
            label: 'Risco Seca vs. Cheia',
            value: `${tm.droughtRiskPct}% Seca · ${tm.floodRiskPct}% Cheia`,
            tone: tm.floodRiskPct >= 45 ? 'info' : tm.droughtRiskPct >= 55 ? 'danger' : 'warning',
          },
          {
            label: 'Status Hídrico',
            value:
              tm.hydricStatus === 'cheia'
                ? 'Alerta de Cheia'
                : tm.hydricStatus === 'excesso'
                  ? 'Excesso Hídrico'
                  : tm.hydricStatus === 'deficit'
                    ? 'Estiagem / Déficit'
                    : 'Equilíbrio Hídrico',
            tone: tm.hydricStatus === 'cheia' ? 'info' : tm.hydricStatus === 'deficit' ? 'danger' : 'success',
          },
        ];
      }

      if (activeTab === 'safra') {
        return [
          {
            label: 'Risco ZARC',
            value: `${tm.zarcRiskTier}% (${tm.zarcRiskTier === 20 ? 'Ideal' : tm.zarcRiskTier === 30 ? 'Moderado' : 'Restrito'})`,
            tone: tm.zarcRiskTier === 40 ? 'danger' : tm.zarcRiskTier === 30 ? 'warning' : 'success',
          },
          {
            label: 'Rendimento Médio',
            value: `${tm.yieldKgHa.toLocaleString('pt-BR')} kg/ha`,
            tone: 'success',
          },
          {
            label: 'Área Colhida',
            value: `${Math.round((tm.harvestedAreaHa / Math.max(1, tm.plantedAreaHa)) * 100)}% da plantada`,
          },
          { label: 'Cultura Líder', value: tm.crops[0]?.crop ?? 'Soja' },
        ];
      }

      if (activeTab === 'previsoes') {
        return [
          {
            label: 'Anomalia 90 Dias',
            value: `${tm.forecastAnomalyPct >= 0 ? '+' : ''}${tm.forecastAnomalyPct}%`,
            tone: tm.forecastAnomalyPct >= 15 ? 'info' : tm.forecastAnomalyPct <= -15 ? 'danger' : 'warning',
          },
          {
            label: 'Prob. Chuva Regular',
            value: `${tm.forecastRainProbPct}%`,
            tone: 'info',
          },
          {
            label: 'Reservatório (+90d)',
            value: `${tm.forecastReservoir90dPct}%`,
          },
          {
            label: 'Tendência',
            value: tm.forecastLabel.split('(')[0].trim(),
            tone: tm.forecastAnomalyPct <= -15 ? 'danger' : tm.forecastAnomalyPct >= 15 ? 'info' : 'success',
          },
        ];
      }

      // Tab 1: Clima Iminente
      return [
        { label: 'Precipitação', value: `${tm.precipMm} mm`, tone: 'info' },
        { label: 'Temp. / Umidade', value: `${tm.tempC.toFixed(1).replace('.', ',')}°C · ${tm.humidityPct}% UR` },
        { label: 'Reservatórios ANA', value: `${tm.reservoirPct}%` },
        {
          label: 'Nível de Risco',
          value: `${RISK_LABEL_PT[tm.riskLevel]} (${tm.riskScore}%)`,
          tone: tm.riskLevel === 'critico' ? 'danger' : tm.riskLevel === 'alto' ? 'warning' : 'success',
        },
      ];
    },
    [activeTab]
  );

  const handleFeatureHover = useCallback(
    (codarea: string) => {
      if (dragRef.current.movedBeyondThreshold || isDraggingRef.current) return;
      if (hoveredCodareaRef.current === codarea) return;
      hoveredCodareaRef.current = codarea;

      if (isCountryStatesMode || selection.level === 'region') {
        const uf = STATES_BY_CODE[codarea];
        if (!uf) return;
        const tm = getTerritoryMetrics(codarea, uf.name, uf.regionCode, cropYear);
        setHoveredMeta({
          key: hoverScopeKey,
          codarea,
          title: `${uf.name} (${uf.sigla})`,
          subtitle: `${uf.regionName} · ${uf.municipalityCount} municípios · Clique para explorar`,
          weatherSummary: activeTab === 'previsoes' ? tm.ensoStatus : tm.mainCultures,
          metrics: buildTooltipMetrics(tm),
        });
      } else if (selection.level === 'country') {
        const macro = MACRO_REGIONS[codarea as MacroRegionCode];
        if (!macro) return;
        const tm = getTerritoryMetrics(codarea, macro.name, macro.code, cropYear);
        setHoveredMeta({
          key: hoverScopeKey,
          codarea,
          title: `Macrorregião ${macro.name}`,
          subtitle: `IBGE Reg. ${macro.sigla} · Clique para ver os estados`,
          weatherSummary: activeTab === 'previsoes' ? tm.ensoStatus : tm.mainCultures,
          metrics: buildTooltipMetrics(tm),
        });
      } else if (selection.level === 'state' && selection.stateSigla) {
        const muniObj = muniIndex[codarea];
        const name = muniObj?.nome || `Município ${codarea}`;
        const meso = muniObj?.microrregiao?.mesorregiao?.nome || selection.stateName || '';
        const tm = getTerritoryMetrics(codarea, name, selection.regionCode ?? codarea.charAt(0), cropYear);

        setHoveredMeta({
          key: hoverScopeKey,
          codarea,
          title: `${name} (${selection.stateSigla})`,
          subtitle: `${meso} · IBGE ${codarea}`,
          weatherSummary:
            activeTab === 'previsoes'
              ? tm.forecastLabel
              : activeTab === 'safra'
                ? tm.mainCultures
                : tm.preventiveAction,
          metrics: buildTooltipMetrics(tm),
        });
      }
    },
    [
      hoverScopeKey,
      isCountryStatesMode,
      muniIndex,
      selection.level,
      selection.regionCode,
      selection.stateName,
      selection.stateSigla,
      activeTab,
      cropYear,
      buildTooltipMetrics,
    ]
  );

  // Fluid Single-Click Detalhamento Regional (<= 5px drag movement)
  const handleFeatureClick = useCallback(
    (codarea: string) => {
      if (suppressClickRef.current || dragRef.current.movedBeyondThreshold) {
        suppressClickRef.current = false;
        return;
      }

      if (isCountryStatesMode) {
        // Panorama Nacional: single-click immediately drills down to State municipalities & selects state
        onSelectState(codarea, true);
      } else if (selection.level === 'country') {
        // Drill-Down Regional root: single-click immediately drills down to Macroregion states & selects region
        onSelectRegion(codarea as MacroRegionCode, true);
      } else if (selection.level === 'region') {
        // Inside Macroregion: single-click immediately drills down to State municipalities & selects state
        onSelectState(codarea, true);
      } else if (selection.level === 'state' && selection.stateSigla) {
        // Inside State: single-click selects municipality and updates RightDrawer KPIs & charts
        if (selection.municipalityCode === codarea) {
          onSelectMunicipality(null);
          return;
        }
        const muniObj = muniIndex[codarea];
        const name = muniObj?.nome || `Município ${codarea}`;
        const meso = muniObj?.microrregiao?.mesorregiao?.nome || 'Mesorregião';
        const base = getMunicipalityMetrics(codarea, name, selection.stateSigla, meso);
        const tm = getTerritoryMetrics(codarea, name, selection.regionCode ?? codarea.charAt(0), cropYear);
        onSelectMunicipality({
          ...base,
          precipMm: tm.precipMm,
          tempC: tm.tempC,
          humidityPct: tm.humidityPct,
          riskScore: tm.riskScore,
          riskLevel: tm.riskLevel,
          hydricStatus: tm.hydricStatus,
          riverQuotaM: tm.riverQuotaM,
          yieldKgHa: tm.yieldKgHa,
          plantedAreaHa: tm.plantedAreaHa,
          productionTons: tm.productionTons,
          mainCulture: tm.mainCultures,
          reservoirPct: tm.reservoirPct,
          preventiveAction: tm.preventiveAction,
        });
      }
    },
    [
      isCountryStatesMode,
      muniIndex,
      onSelectMunicipality,
      onSelectRegion,
      onSelectState,
      selection.level,
      selection.municipalityCode,
      selection.regionCode,
      selection.stateSigla,
      cropYear,
    ]
  );

  const selectedId = isCountryStatesMode
    ? selection.stateCode
    : selection.level === 'country'
      ? selection.regionCode
      : selection.level === 'region'
        ? selection.stateCode
        : selection.municipalityCode;

  const defaultStrokeWidth = selection.level === 'state' ? 0.75 : isCountryStatesMode ? 1.1 : 1.5;
  const selectedStrokeWidth = selection.level === 'state' ? 2.2 : 2.8;

  // Dynamic Header Info (Context × Active Right Tab)
  const headerTerritoryName =
    selection.level === 'state'
      ? selection.stateName
      : selection.level === 'region'
        ? selection.regionName
        : null;
  const featureCount =
    selection.level === 'state'
      ? Object.keys(muniIndex).length ||
        STATES_BY_CODE[selection.stateCode || '']?.municipalityCount
      : undefined;
  const headerInfo = useMemo(
    () =>
      getMapHeaderInfo(
        mapMode,
        selection.level,
        headerTerritoryName,
        activeTab,
        featureCount
      ),
    [mapMode, selection.level, headerTerritoryName, activeTab, featureCount]
  );

  const legendInfo = useMemo(
    () => getMapLegendInfo(activeTab, cropYear),
    [activeTab, cropYear]
  );

  const selectedLabel = useMemo(() => {
    if (selection.municipalityName) return `${selection.municipalityName} (${selection.stateSigla})`;
    if (selection.stateName) return `${selection.stateName} (${selection.stateSigla})`;
    if (selection.regionName) return `Região ${selection.regionName}`;
    return isCountryStatesMode ? 'Brasil (27 UFs)' : 'Brasil (5 Regiões)';
  }, [selection, isCountryStatesMode]);

  // Contextual fallback drill-down button when a Macroregion or State is selected and not yet at municipal level
  const regionAnchor = selection.regionCode ? REGION_ANCHOR_STATE[selection.regionCode] : null;

  return (
    <section className="bg-card-surface border border-border-subtle rounded-md p-4 flex flex-col justify-between gap-3 relative min-w-0">
      {/* Dynamic Map Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-headline text-[17px] leading-6 font-semibold text-on-surface">
                {headerInfo.title}
              </h1>
              <span className="font-mono text-[10.5px] font-semibold px-2 py-0.5 rounded-xs bg-surface-container text-on-surface-variant whitespace-nowrap shrink-0">
                {headerInfo.badge}
              </span>
            </div>
            <p className="text-[12px] text-on-surface-variant">{headerInfo.subtitle}</p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-primary-soft text-on-primary-soft border border-border-subtle text-[12px] font-bold whitespace-nowrap shrink-0">
            <MapPin className="w-3.5 h-3.5" />
            <span>{selectedLabel}</span>
          </div>
        </div>

        {/* Controls + Municipality Search + Contextual Action Buttons */}
        {(selection.level === 'state' || selection.level !== 'country' || (selection.level === 'country' && !isCountryStatesMode && selection.regionCode)) && (
          <div className="flex flex-wrap items-center gap-2">
          {selection.level === 'state' && municipalityOptions.length > 0 && (
            <div ref={searchBoxRef} className="relative" data-map-ui="true">
              <div className="flex items-center bg-surface-low border border-border-subtle rounded-sm px-2 py-1 focus-within:border-deep-forest-green w-48">
                <Search className="w-3.5 h-3.5 text-on-surface-variant shrink-0 mr-1.5" />
                <input
                  type="text"
                  value={muniQuery}
                  onFocus={() =>
                    setMuniSearch({ scopeKey: geoScopeKey, query: muniQuery, open: true })
                  }
                  onChange={(e) => {
                    setMuniSearch({
                      scopeKey: geoScopeKey,
                      query: e.target.value,
                      open: true,
                    });
                  }}
                  placeholder="Buscar município..."
                  aria-label="Buscar município no mapa"
                  className="w-full bg-transparent text-[12px] text-on-surface placeholder:text-on-surface-variant focus:outline-none"
                />
                {muniQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setMuniSearch({ scopeKey: geoScopeKey, query: '', open: true });
                    }}
                    aria-label="Limpar busca de município"
                    className="text-on-surface-variant hover:text-on-surface ml-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {muniSearchOpen && (
                <div className="absolute right-0 mt-1 w-60 max-h-56 overflow-y-auto bg-card-surface border border-border-subtle rounded-md shadow-md z-40 py-1">
                  {filteredMunicipalities.length === 0 ? (
                    <p className="px-3 py-2 text-[11px] text-on-surface-variant">
                      Nenhum município encontrado.
                    </p>
                  ) : (
                    filteredMunicipalities.map((m) => (
                      <button
                        key={m.codarea}
                        type="button"
                        onClick={() =>
                          handleSelectMunicipalityFromSearch(m.codarea, m.name, m.mesorregiao)
                        }
                        className={`w-full text-left px-3 py-1.5 text-[12px] hover:bg-surface-low flex items-center justify-between gap-2 transition-colors ${
                          selection.municipalityCode === m.codarea
                            ? 'bg-primary-soft/60 font-bold text-deep-forest-green'
                            : 'text-on-surface'
                        }`}
                      >
                        <span className="truncate">{m.name}</span>
                        <span className="text-[10px] text-on-surface-variant truncate shrink-0">
                          {m.mesorregiao.split(' ')[0]}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {selection.level !== 'country' && (
            <button
              type="button"
              onClick={
                mapMode === 'panorama' || selection.level !== 'state'
                  ? onResetToCountry
                  : onBackToRegion
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-border-subtle bg-surface-low text-on-surface hover:bg-surface-container text-[12px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {mapMode === 'panorama'
                  ? 'Voltar a Brasil (27 UFs)'
                  : selection.level === 'state'
                    ? 'Voltar à Região'
                    : 'Voltar ao Brasil'}
              </span>
            </button>
          )}

          {/* Contextual Fallback Action Button whenever a Macroregion or State is selected and not yet at municipal level */}
          {selection.level !== 'state' && selection.stateCode && selection.stateSigla && (
            <button
              type="button"
              onClick={() => onSelectState(selection.stateCode, true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-deep-forest-green text-on-deep-forest-green hover:bg-ticker-green text-[12px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver municípios de {selection.stateSigla}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          {selection.level === 'country' && !isCountryStatesMode && selection.regionCode && !selection.stateCode && (
            <button
              type="button"
              onClick={() => onSelectRegion(selection.regionCode, true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-deep-forest-green text-on-deep-forest-green hover:bg-ticker-green text-[12px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explorar estados</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          {selection.level === 'region' && !selection.stateCode && regionAnchor && (
            <button
              type="button"
              onClick={() => onSelectState(regionAnchor.code, true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-deep-forest-green text-on-deep-forest-green hover:bg-ticker-green text-[12px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver municípios de {regionAnchor.sigla}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          </div>
        )}
      </div>

      {/* Interactive GeoJSON Map Canvas with Unified Pan & Cursor-Anchored Zoom */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onMouseMove={handleContainerMouseMove}
        onMouseLeave={clearHover}
        className={`relative flex-1 flex items-center justify-center bg-surface-low border border-border-subtle rounded-md overflow-hidden min-h-[430px] overscroll-contain select-none touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Loading Skeleton */}
        {loading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-surface-low/90 p-6">
            <div className="w-64 h-64 rounded-md bg-surface-container animate-pulse border border-border-subtle flex items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-on-surface-variant">
                <RefreshCw className="w-6 h-6 animate-spin text-deep-forest-green" />
                <span className="text-[12px] font-bold">
                  Carregando malha oficial IBGE v3...
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-24 h-3 rounded bg-surface-container animate-pulse" />
              <div className="w-32 h-3 rounded bg-surface-container animate-pulse" />
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="z-20 flex flex-col items-center justify-center gap-3 p-6 text-center max-w-sm">
            <AlertTriangle className="w-8 h-8 text-danger" />
            <p className="text-[13px] font-bold text-on-surface">{error}</p>
            <button
              type="button"
              onClick={() => setReloadTick((t) => t + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-deep-forest-green text-on-deep-forest-green text-[12px] font-bold hover:bg-ticker-green transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tentar novamente</span>
            </button>
          </div>
        )}

        {/* Rendered D3 GeoJSON SVG */}
        {!error && (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="w-full h-full max-h-[530px] select-none"
            role="img"
            aria-label={headerInfo.title}
          >
            <defs>
              <pattern id="dv-map-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
              </pattern>
              <filter id="dv-callout-shadow" x="-15%" y="-15%" width="130%" height="140%">
                <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#0F172A" floodOpacity="0.12" />
              </filter>
            </defs>

            <rect
              x="0"
              y="0"
              width={SVG_WIDTH}
              height={SVG_HEIGHT}
              fill="url(#dv-map-grid)"
              onMouseEnter={clearHover}
            />

            {/* Unified Pan & Zoom Transform Group */}
            <g
              ref={panZoomGroupRef}
              transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}
              style={{
                willChange: 'transform',
                transition: transform.animate && !isDragging ? 'transform 180ms ease-out' : 'none',
              }}
            >
              <MapPathsLayer
                paths={styledPaths}
                selectedId={selectedId}
                defaultStrokeWidth={defaultStrokeWidth}
                selectedStrokeWidth={selectedStrokeWidth}
                onFeatureHover={handleFeatureHover}
                onFeatureClick={handleFeatureClick}
              />

              {selection.level !== 'state' &&
                showLabels &&
                callouts
                  .filter(
                    (c) => c.alwaysShow || transform.scale >= 1.75 || c.id === selection.stateCode
                  )
                  .map((c) => {
                    const labelText = `${c.title} · ${c.metric}`;
                    const badgeW = Math.min(182, Math.max(96, Math.round(labelText.length * 5.6 + 24)));
                    const badgeH = 22;
                    const invScale = 1 / Math.min(2.2, Math.max(1, transform.scale * 0.8));
                    const clampedX = Math.max(8, Math.min(SVG_WIDTH - badgeW - 8, c.x - badgeW / 2));
                    const clampedY = Math.max(8, Math.min(SVG_HEIGHT - badgeH - 8, c.y - badgeH / 2));
                    const borderStroke =
                      c.tone === 'danger'
                        ? '#991B1B'
                        : c.tone === 'flood'
                          ? '#1D4ED8'
                          : c.tone === 'warning'
                            ? '#F59E0B'
                            : '#CBD5E1';
                    const metricColor =
                      c.tone === 'danger'
                        ? '#991B1B'
                        : c.tone === 'flood'
                          ? '#1D4ED8'
                          : c.tone === 'warning'
                            ? '#B45309'
                            : '#15803D';

                    return (
                      <g
                        key={c.id}
                        transform={`translate(${clampedX + badgeW / 2}, ${clampedY + badgeH / 2}) scale(${invScale}) translate(${-badgeW / 2}, ${-badgeH / 2})`}
                        filter="url(#dv-callout-shadow)"
                        className="pointer-events-none"
                      >
                        <rect
                          x="0"
                          y="0"
                          width={badgeW}
                          height={badgeH}
                          rx="4"
                          fill="#FFFFFF"
                          fillOpacity="0.95"
                          stroke={borderStroke}
                          strokeWidth="1"
                        />
                        <foreignObject x="4" y="5" width="12" height="12">
                          <div className="flex items-center justify-center w-3 h-3">
                            {c.icon === 'rain' && <CloudRain className="w-3 h-3 text-info" />}
                            {c.icon === 'sun' && <Sun className="w-3 h-3 text-warning" />}
                            {c.icon === 'partly' && <CloudSun className="w-3 h-3 text-info" />}
                            {c.icon === 'storm' && (
                              <Waves
                                className="w-3 h-3"
                                style={{ color: c.tone === 'flood' ? '#1D4ED8' : '#EF4444' }}
                              />
                            )}
                            {c.icon === 'alert' && <Droplets className="w-3 h-3 text-risk-critical" />}
                          </div>
                        </foreignObject>
                        <text x="19" y="14.5" fontSize="10" fontWeight="700" fill="#0F172A">
                          <tspan>{c.title}</tspan>
                          <tspan fill="#94A3B8"> · </tspan>
                          <tspan fill={metricColor}>{c.metric}</tspan>
                        </text>
                      </g>
                    );
                  })}
            </g>
          </svg>
        )}

        {/* Smart Hover Tooltip */}
        {hovered && !loading && !isDragging && (
          <div
            ref={tooltipRef}
            className="pointer-events-none absolute top-0 left-0 z-30 bg-card-surface border border-deep-forest-green rounded-md p-3 shadow-md w-[272px]"
            style={{ willChange: 'transform' }}
          >
            <div className="border-b border-border-subtle pb-1.5 mb-2">
              <p className="font-headline text-[13px] font-bold text-deep-forest-green truncate">
                {hovered.title}
              </p>
              <p className="text-[11px] text-on-surface-variant truncate">{hovered.subtitle}</p>
              <p className="text-[11px] font-semibold text-on-surface mt-0.5 truncate">
                {hovered.weatherSummary}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              {hovered.metrics.map((m) => (
                <div key={m.label} className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="text-on-surface-variant whitespace-nowrap shrink-0">{m.label}</span>
                  <span
                    className={`font-bold tabular-nums whitespace-nowrap ${
                      m.tone === 'danger'
                        ? 'text-danger'
                        : m.tone === 'warning'
                          ? 'text-warning'
                          : m.tone === 'success'
                            ? 'text-success'
                            : m.tone === 'info'
                              ? 'text-info'
                              : 'text-on-surface'
                    }`}
                  >
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top-Right Labels Visibility Toggle */}
        {!error && selection.level !== 'state' && (
          <button
            type="button"
            data-map-ui="true"
            aria-pressed={showLabels}
            aria-label={showLabels ? 'Ocultar rótulos do mapa' : 'Mostrar rótulos do mapa'}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setShowLabels((prev) => !prev);
            }}
            className="absolute top-3 right-3 z-20 bg-white/95 backdrop-blur border border-slate-200 shadow-sm text-xs font-medium text-slate-700 hover:bg-slate-50 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {showLabels ? (
              <EyeOff className="w-3.5 h-3.5 text-slate-600" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-slate-600" />
            )}
            <span>{showLabels ? 'Ocultar rótulos' : 'Mostrar rótulos'}</span>
          </button>
        )}

        {/* Zoom Level Indicator + Zoom & Reset Controls */}
        <div
          className="absolute bottom-3 right-3 flex items-end gap-2 z-20"
          data-map-ui="true"
        >
          <span
            ref={zoomBadgeRef}
            className="font-mono text-[11px] font-bold px-2 py-1 rounded-sm bg-card-surface/95 border border-border-subtle text-deep-forest-green shadow-sm tabular-nums"
            aria-label={`Nível de zoom ${transform.scale.toFixed(1)}x`}
          >
            {transform.scale.toFixed(1)}x
          </span>

          <div className="flex flex-col bg-card-surface border border-border-subtle rounded-sm shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => zoomByFactor(1.35)}
              disabled={transform.scale >= MAX_SCALE}
              aria-label="Aumentar zoom do mapa"
              title="Aumentar zoom (+)"
              className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-surface-container border-b border-border-subtle transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => zoomByFactor(1 / 1.35)}
              disabled={transform.scale <= MIN_SCALE}
              aria-label="Diminuir zoom do mapa"
              title="Diminuir zoom (-)"
              className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-surface-container border-b border-border-subtle transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              aria-label="Resetar zoom e centralizar mapa"
              title="Resetar zoom (1.0x)"
              className="w-8 h-8 flex items-center justify-center text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Synchronized Choropleth Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-subtle">
        <div className="flex flex-wrap items-center gap-4 text-[12px]">
          <span className="font-bold text-on-surface">{legendInfo.title}</span>
          {legendInfo.items.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5 text-on-surface-variant">
              <span
                className="w-3 h-3 rounded-xs inline-block shrink-0"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </span>
          ))}
        </div>

        <span className="font-mono text-[11px] font-semibold text-on-surface-variant">
          {legendInfo.footerSource}
        </span>
      </div>
    </section>
  );
}
