import {
  CropYear,
  DrawerTabId,
  MacroRegionCode,
  MapLevel,
  MapMode,
  RiskLevel,
  TerritoryCropProfile,
  TerritoryMetrics,
  TerritoryReservoirItem,
  ZarcRiskTier,
} from '@/types/datavision';

export interface MapHeaderInfo {
  title: string;
  subtitle: string;
  badge: string;
  scopeSuffix: string;
}

export interface MapLegendItem {
  label: string;
  color: string;
}

export interface MapLegendInfo {
  title: string;
  items: MapLegendItem[];
  footerSource: string;
}

const REGION_NAMES: Record<MacroRegionCode, string> = {
  '1': 'Norte',
  '2': 'Nordeste',
  '3': 'Sudeste',
  '4': 'Sul',
  '5': 'Centro-Oeste',
};

const SIGLA_TO_REGION: Record<string, MacroRegionCode> = {
  N: '1',
  NE: '2',
  SE: '3',
  S: '4',
  CO: '5',
};

const YEAR_CLIMATE_MOD: Record<CropYear, { rainFactor: number; tempDelta: number; reservoirDelta: number; yieldFactor: number }> = {
  '2026': { rainFactor: 1.0, tempDelta: 0.0, reservoirDelta: 0, yieldFactor: 1.0 },
  '2025': { rainFactor: 0.88, tempDelta: 0.6, reservoirDelta: -6, yieldFactor: 0.93 },
  '2024': { rainFactor: 1.09, tempDelta: -0.3, reservoirDelta: 5, yieldFactor: 1.05 },
};

const REGION_CROPS: Record<MacroRegionCode, string[]> = {
  '1': ['Soja', 'Mandioca', 'Cacau', 'Açaí'],
  '2': ['Milho', 'Feijão', 'Algodão', 'Cana-de-açúcar'],
  '3': ['Café Arábica', 'Cana-de-açúcar', 'Citros', 'Soja'],
  '4': ['Soja', 'Milho', 'Trigo', 'Arroz Irrigado'],
  '5': ['Soja', 'Milho 2ª Safra', 'Algodão', 'Cana-de-açúcar'],
};

const REGION_RESERVOIRS: Record<MacroRegionCode, Array<{ name: string; baseOffset: number }>> = {
  '1': [
    { name: 'Tucuruí', baseOffset: 4 },
    { name: 'Belo Monte', baseOffset: 1 },
    { name: 'Balbina', baseOffset: -3 },
    { name: 'Samuel', baseOffset: 2 },
  ],
  '2': [
    { name: 'Sobradinho', baseOffset: 8 },
    { name: 'Itaparica', baseOffset: 3 },
    { name: 'Coremas / Mãe d’Água', baseOffset: -4 },
    { name: 'Boqueirão / Castanhão', baseOffset: -7 },
  ],
  '3': [
    { name: 'Furnas', baseOffset: 3 },
    { name: 'Cantareira', baseOffset: -4 },
    { name: 'Três Marias', baseOffset: 2 },
    { name: 'Paraíba do Sul', baseOffset: -1 },
  ],
  '4': [
    { name: 'Passo Real', baseOffset: 5 },
    { name: 'Itaipu / Foz do Areia', baseOffset: 2 },
    { name: 'Ernestina', baseOffset: 4 },
    { name: 'Dona Francisca', baseOffset: -2 },
  ],
  '5': [
    { name: 'Serra da Mesa', baseOffset: 2 },
    { name: 'Itumbiara', baseOffset: 4 },
    { name: 'Corumbá IV', baseOffset: -3 },
    { name: 'Manso', baseOffset: 1 },
  ],
};

// Known key territory anchors to ensure macro-authentic anchors for key states/municipalities
const STATE_ANCHORS: Record<
  string,
  { precipBase: number; tempBase: number; reservoirBase: number; droughtBias: number; floodBias: number; yieldBase: number; crops?: string[] }
> = {
  '11': { precipBase: 184, tempBase: 27.8, reservoirBase: 76, droughtBias: 12, floodBias: 20, yieldBase: 3520 },
  '12': { precipBase: 205, tempBase: 27.5, reservoirBase: 81, droughtBias: 8, floodBias: 28, yieldBase: 2840 },
  '13': { precipBase: 226, tempBase: 28.4, reservoirBase: 78, droughtBias: 10, floodBias: 26, yieldBase: 2650 },
  '14': { precipBase: 145, tempBase: 29.2, reservoirBase: 68, droughtBias: 26, floodBias: 14, yieldBase: 3310 },
  '15': { precipBase: 212, tempBase: 28.1, reservoirBase: 75, droughtBias: 14, floodBias: 24, yieldBase: 3480 },
  '16': { precipBase: 196, tempBase: 27.9, reservoirBase: 80, droughtBias: 8, floodBias: 22, yieldBase: 2920 },
  '17': { precipBase: 152, tempBase: 28.9, reservoirBase: 62, droughtBias: 34, floodBias: 12, yieldBase: 3610 },
  '21': { precipBase: 66, tempBase: 30.1, reservoirBase: 48, droughtBias: 54, floodBias: 8, yieldBase: 3420, crops: ['Soja', 'Milho', 'Arroz', 'Algodão'] },
  '22': { precipBase: 48, tempBase: 31.4, reservoirBase: 37, droughtBias: 72, floodBias: 4, yieldBase: 3180, crops: ['Milho', 'Feijão', 'Soja', 'Caju'] },
  '23': { precipBase: 34, tempBase: 30.8, reservoirBase: 35, droughtBias: 78, floodBias: 5, yieldBase: 2850, crops: ['Milho', 'Feijão', 'Caju', 'Algodão'] },
  '24': { precipBase: 28, tempBase: 31.1, reservoirBase: 40, droughtBias: 74, floodBias: 4, yieldBase: 3120, crops: ['Milho', 'Feijão', 'Melão', 'Cana-de-açúcar'] },
  '25': { precipBase: 26, tempBase: 30.6, reservoirBase: 38, droughtBias: 76, floodBias: 6, yieldBase: 2760, crops: ['Milho', 'Feijão', 'Algodão', 'Cana-de-açúcar'] },
  '26': { precipBase: 34, tempBase: 30.4, reservoirBase: 43, droughtBias: 68, floodBias: 8, yieldBase: 3290, crops: ['Cana-de-açúcar', 'Milho', 'Feijão', 'Manga/Uva'] },
  '27': { precipBase: 54, tempBase: 29.3, reservoirBase: 51, droughtBias: 50, floodBias: 14, yieldBase: 4120, crops: ['Cana-de-açúcar', 'Milho', 'Feijão', 'Algodão'] },
  '28': { precipBase: 49, tempBase: 29.5, reservoirBase: 48, droughtBias: 54, floodBias: 10, yieldBase: 3540, crops: ['Milho', 'Feijão', 'Citros', 'Cana-de-açúcar'] },
  '29': { precipBase: 44, tempBase: 31.0, reservoirBase: 42, droughtBias: 69, floodBias: 6, yieldBase: 3780, crops: ['Milho', 'Feijão', 'Algodão', 'Soja'] },
  '31': { precipBase: 132, tempBase: 25.1, reservoirBase: 61, droughtBias: 26, floodBias: 22, yieldBase: 3580 },
  '32': { precipBase: 118, tempBase: 26.4, reservoirBase: 66, droughtBias: 20, floodBias: 18, yieldBase: 2890 },
  '33': { precipBase: 141, tempBase: 26.8, reservoirBase: 68, droughtBias: 14, floodBias: 32, yieldBase: 3120 },
  '35': { precipBase: 124, tempBase: 25.4, reservoirBase: 65, droughtBias: 18, floodBias: 19, yieldBase: 4120 },
  '41': { precipBase: 162, tempBase: 22.8, reservoirBase: 85, droughtBias: 12, floodBias: 52, yieldBase: 3940 },
  '42': { precipBase: 182, tempBase: 21.7, reservoirBase: 90, droughtBias: 9, floodBias: 68, yieldBase: 3820 },
  '43': { precipBase: 198, tempBase: 21.9, reservoirBase: 94, droughtBias: 8, floodBias: 78, yieldBase: 3680 },
  '50': { precipBase: 138, tempBase: 28.4, reservoirBase: 60, droughtBias: 32, floodBias: 16, yieldBase: 3890 },
  '51': { precipBase: 152, tempBase: 29.4, reservoirBase: 65, droughtBias: 28, floodBias: 14, yieldBase: 4180 },
  '52': { precipBase: 136, tempBase: 28.1, reservoirBase: 59, droughtBias: 34, floodBias: 12, yieldBase: 3920 },
  '53': { precipBase: 130, tempBase: 26.9, reservoirBase: 68, droughtBias: 20, floodBias: 10, yieldBase: 3960 },
};

function fnv1aHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createSeededRng(seedStr: string): () => number {
  let state = fnv1aHash(seedStr) || 1;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function resolveRegionCode(
  territoryId: string,
  regionCode?: string | null
): MacroRegionCode {
  if (regionCode) {
    const upper = String(regionCode).trim().toUpperCase();
    if (upper === '1' || upper === '2' || upper === '3' || upper === '4' || upper === '5') {
      return upper;
    }
    if (SIGLA_TO_REGION[upper]) {
      return SIGLA_TO_REGION[upper];
    }
  }
  const firstChar = String(territoryId ?? '').trim().charAt(0);
  if (
    firstChar === '1' ||
    firstChar === '2' ||
    firstChar === '3' ||
    firstChar === '4' ||
    firstChar === '5'
  ) {
    return firstChar;
  }
  return '2';
}

export function getMapHeaderInfo(
  mapMode: MapMode,
  drillLevel: MapLevel,
  territoryName: string | null,
  activeRightTab: DrawerTabId,
  featureCount?: number
): MapHeaderInfo {
  let scopeSuffix: string;
  if (drillLevel === 'state' && territoryName) {
    scopeSuffix = `— ${territoryName} (Municípios)`;
  } else if (drillLevel === 'region' && territoryName) {
    scopeSuffix = `— Região ${territoryName}`;
  } else if (mapMode === 'drilldown') {
    scopeSuffix = 'por Macrorregiões';
  } else {
    scopeSuffix = 'Nacional';
  }

  let title: string;
  let badge: string;

  switch (activeRightTab) {
    case 'seca':
      title = `Monitoramento Hídrico & Seca ${scopeSuffix}`;
      badge = 'ANA SAR / MONITOR DE SECAS';
      break;
    case 'safra':
      title = `Zoneamento ZARC & Safra ${scopeSuffix}`;
      badge = 'IBGE PAM / MAPA ZARC';
      break;
    case 'previsoes':
      title = `Projeção Climática (90 Dias) ${scopeSuffix}`;
      badge = 'INPE / MODELOS ENSO';
      break;
    case 'clima':
    default:
      title = `Panorama Climático ${scopeSuffix}`;
      badge = 'INMET / INPE / CEMADEN';
      break;
  }

  let subtitle: string;
  if (drillLevel === 'state' && territoryName) {
    const countPart = featureCount ? `${featureCount} municípios` : 'malha municipal';
    if (activeRightTab === 'seca') {
      subtitle = `Balanço hídrico e risco de seca/cheia em ${territoryName} (${countPart}) · Clique em um município para detalhar`;
    } else if (activeRightTab === 'safra') {
      subtitle = `Risco agroclimático ZARC (20%/30%/40%) em ${territoryName} (${countPart}) · Clique em um município para analisar`;
    } else if (activeRightTab === 'previsoes') {
      subtitle = `Anomalia climática projetada (90 dias) em ${territoryName} (${countPart}) · Clique em um município`;
    } else {
      subtitle = `Malha municipal oficial IBGE (${countPart}) · Clique em um município ou use os controles de zoom`;
    }
  } else if (drillLevel === 'region' && territoryName) {
    subtitle = `Estados da Região ${territoryName} · Clique em um estado para detalhar os municípios`;
  } else if (mapMode === 'drilldown') {
    subtitle = '5 macrorregiões brasileiras · Clique em uma região para detalhar estados e municípios';
  } else {
    subtitle = 'Clique em um estado para detalhar os municípios ou use os controles de zoom';
  }

  return {
    title,
    subtitle,
    badge,
    scopeSuffix,
  };
}

export function getTerritoryMetrics(
  territoryId: string,
  territoryName: string,
  regionCode: MacroRegionCode | string,
  year: CropYear
): TerritoryMetrics {
  const cleanId = String(territoryId || 'BR').trim();
  const resolvedRegion = resolveRegionCode(cleanId, regionCode);
  const regionName = REGION_NAMES[resolvedRegion];
  const rng = createSeededRng(`${cleanId}:${resolvedRegion}:${year}`);
  const yearMod = YEAR_CLIMATE_MOD[year];

  const isCountryRoot = cleanId === 'BR' || cleanId === '0';
  const isMacroRoot = cleanId.length === 1 && ['1', '2', '3', '4', '5'].includes(cleanId);
  const ufCode = cleanId.length >= 2 ? cleanId.slice(0, 2) : '';
  const stateAnchor = STATE_ANCHORS[ufCode];

  const lowerName = (territoryName || '').toLowerCase();
  const isCoastal =
    lowerName.includes('joão pessoa') ||
    lowerName.includes('recife') ||
    lowerName.includes('salvador') ||
    lowerName.includes('maceió') ||
    lowerName.includes('aracaju') ||
    lowerName.includes('natal') ||
    lowerName.includes('fortaleza') ||
    lowerName.includes('litoral') ||
    lowerName.includes('cabedelo');

  // Base regional parameters
  let precipBase: number;
  let tempBase: number;
  let reservoirMin: number;
  let reservoirMax: number;
  let droughtBase: number;
  let floodBase: number;
  let yieldBase: number;

  if (isCountryRoot) {
    precipBase = 112;
    tempBase = 27.4;
    reservoirMin = 50;
    reservoirMax = 58;
    droughtBase = 44;
    floodBase = 22;
    yieldBase = 3680;
  } else if (stateAnchor) {
    precipBase = stateAnchor.precipBase;
    tempBase = stateAnchor.tempBase;
    if (resolvedRegion === '2') {
      reservoirMin = isCoastal ? 46 : 25;
      reservoirMax = isCoastal ? 55 : 52;
    } else if (resolvedRegion === '4') {
      reservoirMin = 80;
      reservoirMax = 98;
    } else {
      reservoirMin = Math.max(45, stateAnchor.reservoirBase - 9);
      reservoirMax = Math.min(95, stateAnchor.reservoirBase + 9);
    }
    droughtBase = stateAnchor.droughtBias;
    floodBase = stateAnchor.floodBias;
    yieldBase = stateAnchor.yieldBase;
  } else {
    switch (resolvedRegion) {
      case '1':
        precipBase = 198;
        tempBase = 28.1;
        reservoirMin = 64;
        reservoirMax = 84;
        droughtBase = 14;
        floodBase = 24;
        yieldBase = 3420;
        break;
      case '2':
        precipBase = 38;
        tempBase = 31.0;
        reservoirMin = 25;
        reservoirMax = 55;
        droughtBase = 72;
        floodBase = 7;
        yieldBase = 2840;
        break;
      case '3':
        precipBase = 126;
        tempBase = 25.6;
        reservoirMin = 56;
        reservoirMax = 74;
        droughtBase = 22;
        floodBase = 22;
        yieldBase = 3650;
        break;
      case '4':
        precipBase = 178;
        tempBase = 22.1;
        reservoirMin = 82;
        reservoirMax = 98;
        droughtBase = 9;
        floodBase = 68;
        yieldBase = 3780;
        break;
      case '5':
      default:
        precipBase = 142;
        tempBase = 28.8;
        reservoirMin = 54;
        reservoirMax = 72;
        droughtBase = 28;
        floodBase = 14;
        yieldBase = 3980;
        break;
    }
  }

  // Organic seeded jitter (wider for municipalities, tighter for states/macroregions)
  const jitterSpread = isCountryRoot ? 0.04 : isMacroRoot ? 0.06 : cleanId.length === 2 ? 0.14 : 0.34;
  const r1 = rng();
  const r2 = rng();
  const r3 = rng();
  const r4 = rng();
  const r5 = rng();

  const coastalRainBonus = resolvedRegion === '2' && isCoastal ? 24 : 0;
  const rawPrecip = (precipBase + coastalRainBonus) * (1 + (r1 - 0.5) * 2 * jitterSpread) * yearMod.rainFactor;
  const precipMm = Math.round(clamp(rawPrecip, 10, 290));

  const tempAnomalyC = Number(
    clamp(
      (resolvedRegion === '2' ? 1.8 : resolvedRegion === '5' ? 1.2 : 0.6) + (r2 - 0.45) * 1.4 + yearMod.tempDelta,
      -0.8,
      3.4
    ).toFixed(1)
  );
  const tempC = Number(
    clamp(tempBase + (r2 - 0.5) * (cleanId.length > 2 ? 4.2 : 1.4) + yearMod.tempDelta, 16.5, 36.4).toFixed(1)
  );

  const baseHumidity =
    resolvedRegion === '4' ? 81 : resolvedRegion === '1' ? 79 : resolvedRegion === '2' ? (isCoastal ? 71 : 41) : resolvedRegion === '3' ? 66 : 58;
  const humidityPct = Math.round(clamp(baseHumidity + (r3 - 0.5) * 20, 28, 94));

  const rawReservoir = reservoirMin + r4 * (reservoirMax - reservoirMin) + yearMod.reservoirDelta;
  const reservoirPct =
    resolvedRegion === '2' && !isCoastal
      ? Math.round(clamp(rawReservoir, 25, 55))
      : Math.round(clamp(rawReservoir, 22, 99));

  // Drought vs Flood balance
  let droughtRiskPct = Math.round(
    clamp(
      droughtBase + (r1 < 0.5 ? 10 : -8) * (cleanId.length > 2 ? 1.3 : 0.5) - (isCoastal && resolvedRegion === '2' ? 24 : 0) + (year === '2025' ? 6 : 0),
      4,
      90
    )
  );
  let floodRiskPct = Math.round(
    clamp(
      floodBase + (r4 - 0.45) * (cleanId.length > 2 ? 28 : 12) + (year === '2024' ? 5 : 0),
      3,
      90
    )
  );

  if (droughtRiskPct + floodRiskPct > 94) {
    const scale = 92 / (droughtRiskPct + floodRiskPct);
    droughtRiskPct = Math.round(droughtRiskPct * scale);
    floodRiskPct = Math.round(floodRiskPct * scale);
  }
  const normalPct = Math.max(4, 100 - droughtRiskPct - floodRiskPct);

  // Standardized Precipitation Index (SPI)
  const spiIndex = Number(
    clamp(
      ((floodRiskPct - droughtRiskPct) / 48) + (r3 - 0.5) * 0.4,
      -2.2,
      2.3
    ).toFixed(2)
  );

  let hydricStatus: TerritoryMetrics['hydricStatus'] = 'adequado';
  if (floodRiskPct >= 62 || spiIndex >= 1.25) {
    hydricStatus = 'cheia';
  } else if (floodRiskPct >= 38 || spiIndex >= 0.55) {
    hydricStatus = 'excesso';
  } else if (droughtRiskPct >= 48 || spiIndex <= -0.65) {
    hydricStatus = 'deficit';
  }

  // Overall Climatic Risk Score (0-100)
  const riskScore = Math.round(
    clamp(
      resolvedRegion === '2'
        ? (isCoastal ? 34 : 58) + droughtRiskPct * 0.35 + (r5 - 0.5) * 18
        : resolvedRegion === '4'
          ? 42 + floodRiskPct * 0.52 + (r5 - 0.5) * 16
          : 26 + Math.max(droughtRiskPct, floodRiskPct) * 0.55 + (r5 - 0.5) * 20,
      14,
      96
    )
  );

  const riskLevel: RiskLevel =
    riskScore >= 80 ? 'critico' : riskScore >= 60 ? 'alto' : riskScore >= 38 ? 'moderado' : 'baixo';

  // ZARC Agro-Risk Tier (20%, 30%, 40%)
  let zarcRiskTier: ZarcRiskTier = 20;
  if (riskScore >= 72 || (resolvedRegion === '2' && precipMm < 28) || (resolvedRegion === '4' && floodRiskPct >= 72)) {
    zarcRiskTier = 40;
  } else if (riskScore >= 44 || droughtRiskPct >= 45 || floodRiskPct >= 45) {
    zarcRiskTier = 30;
  }

  // 90-day anomaly projection (%)
  const forecastAnomalyPct = Math.round(
    clamp(
      resolvedRegion === '2'
        ? -24 + (r1 - 0.4) * 24 + (isCoastal ? 14 : 0)
        : resolvedRegion === '4'
          ? 24 + (r2 - 0.4) * 24
          : resolvedRegion === '5'
            ? -8 + (r3 - 0.5) * 22
            : resolvedRegion === '1'
              ? 8 + (r4 - 0.5) * 18
              : 2 + (r5 - 0.5) * 20,
      -42,
      46
    )
  );

  const forecastLabel =
    forecastAnomalyPct <= -20
      ? `Déficit Severo (${forecastAnomalyPct}%)`
      : forecastAnomalyPct <= -8
        ? `Estiagem Moderada (${forecastAnomalyPct}%)`
        : forecastAnomalyPct >= 20
          ? `Excesso Hídrico (+${forecastAnomalyPct}%)`
          : forecastAnomalyPct >= 8
            ? `Acima da Média (+${forecastAnomalyPct}%)`
            : `Neutralidade (${forecastAnomalyPct >= 0 ? '+' : ''}${forecastAnomalyPct}%)`;

  const ensoStatus =
    resolvedRegion === '2'
      ? 'El Niño Modoki · Aumento de Evapotranspiração'
      : resolvedRegion === '4'
        ? 'Corredor de Umidade Sul · Bloqueio Atmosférico'
        : 'ENSO Neutro-Quente · Monção Sul-Americana';

  const forecastRainProbPct = Math.round(
    clamp(54 + forecastAnomalyPct * 0.9, 14, 94)
  );
  const forecastReservoir90dPct = Math.round(
    clamp(reservoirPct + forecastAnomalyPct * 0.35, 18, 99)
  );

  // Crops & Agricultural Yield
  const cropList = stateAnchor?.crops ?? REGION_CROPS[resolvedRegion];
  const mainCultures = cropList.join(', ');
  const yieldKgHa = Math.round(
    clamp(yieldBase * (0.82 + r2 * 0.38) * yearMod.yieldFactor, 1450, 9800)
  );

  const plantedScale = isCountryRoot ? 62500000 : isMacroRoot ? 12400000 : cleanId.length === 2 ? 1850000 : 28000;
  const plantedAreaHa = Math.round(plantedScale * (0.55 + r3 * 0.95));
  const lossFactor = zarcRiskTier === 40 ? 0.87 : zarcRiskTier === 30 ? 0.94 : 0.98;
  const harvestedAreaHa = Math.round(plantedAreaHa * lossFactor);
  const productionTons = Math.round((harvestedAreaHa * yieldKgHa) / 1000);

  const grossValueLabel =
    resolvedRegion === '2' && isMacroRoot
      ? 'Valor Bruto Regional (PAM)'
      : cleanId.length > 2
        ? 'VBP Municipal Estimado'
        : 'Valor Bruto Produção (PAM)';
  const grossValueNum = isCountryRoot
    ? 928 * yearMod.yieldFactor
    : isMacroRoot
      ? (resolvedRegion === '5' ? 312 : resolvedRegion === '4' ? 245 : resolvedRegion === '3' ? 198 : resolvedRegion === '2' ? 104 : 69) * yearMod.yieldFactor
      : (productionTons * 1.85) / (cleanId.length === 2 ? 1000000 : 1000);
  const grossValueDisplay =
    cleanId.length > 2
      ? `R$ ${Math.max(12, Math.round(grossValueNum))} Mi`
      : `R$ ${grossValueNum.toFixed(1).replace('.', ',')} bi`;

  const crops: TerritoryCropProfile[] = cropList.map((crop, idx) => {
    const share = idx === 0 ? 0.42 : idx === 1 ? 0.28 : idx === 2 ? 0.18 : 0.12;
    const pK = Math.max(1, Math.round((plantedAreaHa / 1000) * share * (0.85 + rng() * 0.3)));
    const hK = Math.max(1, Math.round(pK * (lossFactor - idx * 0.015)));
    const yC = Math.round(yieldKgHa * (0.82 + idx * 0.14 + rng() * 0.12));
    return {
      crop,
      plantedKHa: pK,
      harvestedKHa: hK,
      yieldKgHa: yC,
    };
  });

  // Alert counts & distribution
  const baseAlerts = isCountryRoot ? 418 : isMacroRoot ? 92 : cleanId.length === 2 ? 26 : 1;
  const alertsCount = Math.max(
    1,
    Math.round(baseAlerts * (0.7 + (riskScore / 100) * 0.8))
  );
  const critShare = riskLevel === 'critico' ? 0.44 : riskLevel === 'alto' ? 0.3 : 0.14;
  const altoShare = riskLevel === 'critico' ? 0.28 : riskLevel === 'alto' ? 0.34 : 0.24;
  const modShare = 0.24;
  const critico = Math.max(0, Math.round(alertsCount * critShare));
  const alto = Math.max(0, Math.round(alertsCount * altoShare));
  const moderado = Math.max(0, Math.round(alertsCount * modShare));
  const baixo = Math.max(0, alertsCount - critico - alto - moderado);

  // 7-day rain profile
  const days = ['Sex', 'Sáb', 'Dom', 'Seg', 'Ter', 'Qua', 'Qui'];
  const dailyRain7d = days.map((day, idx) => {
    const weight = [0.65, 1.15, 1.45, 0.85, 0.45, 0.35, 1.2][idx];
    const mm = Number(clamp((precipMm / 12) * weight * (0.7 + rng() * 0.65), 0.2, 48).toFixed(1));
    const fill =
      mm >= 22 ? '#1D4ED8' : mm >= 10 ? '#0284C7' : mm >= 4 ? '#22C55E' : mm >= 1.5 ? '#F59E0B' : '#EF4444';
    return { day, mm, fill };
  });

  // 5-bin Temperature & Humidity histogram
  const tempRanges = ['22–25°C', '26–28°C', '29–31°C', '32–34°C', '>34°C'];
  const tempHumidityHist = tempRanges.map((range, idx) => {
    const peakIdx = tempC >= 31 ? 3 : tempC >= 28 ? 2 : tempC >= 25 ? 1 : 0;
    const dist = Math.abs(idx - peakIdx);
    const tempFreq = Math.round(clamp(74 - dist * 20 + (rng() - 0.5) * 14, 8, 88));
    const urPct = Math.round(clamp(humidityPct + (1.5 - idx) * 8 + (rng() - 0.5) * 8, 22, 95));
    return { range, tempFreq, urPct };
  });

  // 12-month historical anomaly series
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const anomaly12m = months.map((month, idx) => {
    const seasonalWave =
      resolvedRegion === '2'
        ? -24 - Math.sin((idx / 11) * Math.PI) * 24 + (idx < 3 ? 28 : 0)
        : resolvedRegion === '4'
          ? 18 + (idx > 6 ? 42 : -8) + Math.cos(idx) * 18
          : Math.sin((idx / 11) * Math.PI * 2) * 26;
    const anomaly = Math.round(clamp(seasonalWave + (rng() - 0.5) * 22 + forecastAnomalyPct * 0.25, -62, 98));
    return { month, anomaly };
  });

  // 4-item Reservoir breakdown
  const reservoirs: TerritoryReservoirItem[] = REGION_RESERVOIRS[resolvedRegion].map((r) => {
    const pct =
      resolvedRegion === '2' && !isCoastal
        ? Math.round(clamp(reservoirPct + r.baseOffset + (rng() - 0.5) * 6, 22, 58))
        : Math.round(clamp(reservoirPct + r.baseOffset + (rng() - 0.5) * 8, 20, 99));
    const color = pct >= 85 ? '#1D4ED8' : pct >= 60 ? '#22C55E' : pct >= 44 ? '#F59E0B' : '#991B1B';
    return { name: r.name, pct, color };
  });

  // 90-day forecast curve
  const horizons = ['Hoje', '+30 dias', '+60 dias', '+90 dias'];
  const forecast90d = horizons.map((horizon, idx) => {
    const drift = (forecastAnomalyPct / 100) * idx * 14;
    const chuva = Math.round(clamp(54 + drift + (rng() - 0.5) * 6, 12, 96));
    const spread = 5 + idx * 3;
    const reservatorio = Math.round(clamp(reservoirPct + (forecastAnomalyPct * 0.14) * idx, 16, 98));
    return {
      horizon,
      chuva,
      chuvaRange: [clamp(chuva - spread, 6, 98), clamp(chuva + spread, 8, 100)] as [number, number],
      reservatorio,
    };
  });

  const riverQuotaM =
    resolvedRegion === '4' || hydricStatus === 'cheia'
      ? Number(clamp(3.2 + (floodRiskPct / 100) * 18 + rng() * 2.5, 2.4, 24.5).toFixed(1))
      : undefined;

  const preventiveAction =
    hydricStatus === 'cheia'
      ? 'Monitoramento de cotas e drenagem'
      : hydricStatus === 'excesso'
        ? 'Escalonar janela de semeadura'
        : hydricStatus === 'deficit'
          ? 'Irrigação noturna e manejo hídrico'
          : 'Aderir à janela ZARC 20%';

  const recommendation =
    hydricStatus === 'cheia' || hydricStatus === 'excesso'
      ? `Priorizar drenagem de várzeas e escalonar semeadura de ${cropList[0]} em ${territoryName} até estabilização da umidade do solo.`
      : hydricStatus === 'deficit'
        ? `Adotar irrigação localizada noturna em ${territoryName} (economia de até 18% por menor evapotranspiração) e priorizar cultivares tolerantes de ${cropList[0]} e ${cropList[1]}.`
        : `Manter calendário oficial ZARC para ${cropList[0]} e ${cropList[1]} em ${territoryName}, aproveitando a janela de menor risco climático (${zarcRiskTier}%).`;

  return {
    id: cleanId,
    name: territoryName,
    regionCode: resolvedRegion,
    regionName,
    year,
    precipMm,
    tempC,
    tempAnomalyC,
    humidityPct,
    spiIndex,
    reservoirPct,
    droughtRiskPct,
    floodRiskPct,
    normalPct,
    riskScore,
    riskLevel,
    hydricStatus,
    zarcRiskTier,
    forecastAnomalyPct,
    forecastRainProbPct,
    forecastReservoir90dPct,
    forecastLabel,
    ensoStatus,
    yieldKgHa,
    plantedAreaHa,
    harvestedAreaHa,
    productionTons,
    grossValueDisplay,
    grossValueLabel,
    mainCultures,
    crops,
    alertsCount,
    alertDist: { critico, alto, moderado, baixo },
    dailyRain7d,
    tempHumidityHist,
    anomaly12m,
    reservoirs,
    forecast90d,
    riverQuotaM,
    preventiveAction,
    recommendation,
  };
}

export function getTabChoroplethColor(
  metrics: TerritoryMetrics,
  activeTab: DrawerTabId
): string {
  switch (activeTab) {
    case 'seca': {
      // Drought red vs Flood blue scale
      if (metrics.hydricStatus === 'cheia' || metrics.floodRiskPct >= 62) return '#1D4ED8';
      if (metrics.hydricStatus === 'excesso' || metrics.floodRiskPct >= 40) return '#0284C7';
      if (metrics.spiIndex <= -1.2 || metrics.droughtRiskPct >= 68) return '#991B1B';
      if (metrics.hydricStatus === 'deficit' || metrics.droughtRiskPct >= 48) return '#EF4444';
      if (metrics.droughtRiskPct >= 34) return '#F59E0B';
      return '#4ADE80';
    }
    case 'safra': {
      // 20% / 30% / 40% ZARC agro-risk scale
      if (metrics.zarcRiskTier === 40) return '#EF4444';
      if (metrics.zarcRiskTier === 30) return '#F59E0B';
      return '#22C55E';
    }
    case 'previsoes': {
      // 90-day anomaly projection scale
      if (metrics.forecastAnomalyPct <= -20) return '#991B1B';
      if (metrics.forecastAnomalyPct <= -8) return '#F59E0B';
      if (metrics.forecastAnomalyPct >= 22) return '#1D4ED8';
      if (metrics.forecastAnomalyPct >= 10) return '#0284C7';
      return '#4ADE80';
    }
    case 'clima':
    default: {
      if (metrics.riskLevel === 'critico') return '#991B1B';
      if (metrics.riskLevel === 'alto') return '#EF4444';
      if (metrics.riskLevel === 'moderado') return '#F59E0B';
      return '#4ADE80';
    }
  }
}

export function getMapLegendInfo(
  activeTab: DrawerTabId,
  year: CropYear
): MapLegendInfo {
  switch (activeTab) {
    case 'seca':
      return {
        title: 'Escala Hídrica (Seca × Alagamento):',
        items: [
          { label: 'Seca Severa', color: '#991B1B' },
          { label: 'Estiagem', color: '#EF4444' },
          { label: 'Equilíbrio', color: '#4ADE80' },
          { label: 'Excesso Hídrico', color: '#0284C7' },
          { label: 'Alerta de Cheia', color: '#1D4ED8' },
        ],
        footerSource: `ANA SAR / Monitor de Secas · ${year}`,
      };
    case 'safra':
      return {
        title: 'Zoneamento Agroclimático (ZARC):',
        items: [
          { label: 'Risco 20% (Janela Ideal)', color: '#22C55E' },
          { label: 'Risco 30% (Atenção)', color: '#F59E0B' },
          { label: 'Risco 40% (Restrito)', color: '#EF4444' },
        ],
        footerSource: `IBGE PAM / MAPA ZARC · ${year}`,
      };
    case 'previsoes':
      return {
        title: 'Anomalia Projetada (90 Dias):',
        items: [
          { label: 'Déficit Severo (≤ -20%)', color: '#991B1B' },
          { label: 'Déficit Moderado', color: '#F59E0B' },
          { label: 'Neutralidade', color: '#4ADE80' },
          { label: 'Excesso Pluviométrico', color: '#1D4ED8' },
        ],
        footerSource: `INPE / Modelos ENSO · ${year}`,
      };
    case 'clima':
    default:
      return {
        title: 'Risco Climático (Chuva × Temp.):',
        items: [
          { label: 'Baixo (Normal)', color: '#4ADE80' },
          { label: 'Moderado (Atenção)', color: '#F59E0B' },
          { label: 'Alto (Alerta)', color: '#EF4444' },
          { label: 'Crítico (Emergência)', color: '#991B1B' },
        ],
        footerSource: `INMET / CEMADEN · Safra ${year}`,
      };
  }
}
