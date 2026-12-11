export type ViewId =
  | 'panorama'
  | 'drilldown'
  | 'laboratorio'
  | 'alertas';

export type MapMode = 'panorama' | 'drilldown';

export type DrawerTabId = 'clima' | 'seca' | 'safra' | 'previsoes';

export type MapLevel = 'country' | 'region' | 'state';

export type RiskLevel = 'baixo' | 'moderado' | 'alto' | 'critico';

export type MacroRegionCode = '1' | '2' | '3' | '4' | '5';

export type MacroRegionSigla = 'N' | 'NE' | 'SE' | 'S' | 'CO';

export type ZarcRiskTier = 20 | 30 | 40;

export interface GeoSelection {
  level: MapLevel;
  regionCode: MacroRegionCode | null;
  regionName: string | null;
  stateCode: string | null;
  stateSigla: string | null;
  stateName: string | null;
  municipalityCode: string | null;
  municipalityName: string | null;
}

export type CropYear = '2026' | '2025' | '2024';

export const CROP_YEAR_MULTIPLIERS: Record<CropYear, number> = {
  '2026': 1.0,
  '2025': 0.92,
  '2024': 1.06,
};

export interface MacroRegionMetrics {
  code: MacroRegionCode;
  sigla: MacroRegionSigla;
  name: string;
  precipMm: number;
  tempC: number;
  tempAnomaly: string;
  alertsCount: number;
  riskLevel: RiskLevel;
  riskColor: string;
  predictiveColor: string;
  predictiveLabel: string;
  predictiveDelta: string;
  reservoirPct: number;
  yieldKgHa: number;
  plantedAreaHa: number;
  productionTons: number;
  weatherIcon: 'rain' | 'sun' | 'partly' | 'storm' | 'alert';
  alertDist: { critico: number; alto: number; moderado: number; baixo: number };
}

export interface StateMetrics {
  code: string;
  sigla: string;
  name: string;
  regionCode: MacroRegionCode;
  regionName: string;
  precipMm: number;
  tempC: number;
  alertsCount: number;
  municipalityCount: number;
  riskLevel: RiskLevel;
  reservoirPct: number;
  floodRiskPct: number;
  droughtRiskPct: number;
  yieldKgHa: number;
  plantedAreaHa: number;
  productionTons: number;
  mainCultures: string;
}

export interface MunicipalityMetrics {
  codarea: string;
  name: string;
  ufSigla: string;
  mesorregiao: string;
  precipMm: number;
  tempC: number;
  humidityPct: number;
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  hydricStatus: 'deficit' | 'adequado' | 'excesso' | 'cheia';
  riverQuotaM?: number;
  yieldKgHa: number;
  plantedAreaHa: number;
  productionTons: number;
  mainCulture: string;
  reservoirPct: number;
  preventiveAction: string;
}

export interface TerritoryCropProfile {
  crop: string;
  plantedKHa: number;
  harvestedKHa: number;
  yieldKgHa: number;
}

export interface TerritoryReservoirItem {
  name: string;
  pct: number;
  color: string;
}

export interface TerritoryMetrics {
  id: string;
  name: string;
  regionCode: MacroRegionCode;
  regionName: string;
  year: CropYear;
  precipMm: number;
  tempC: number;
  tempAnomalyC: number;
  humidityPct: number;
  spiIndex: number;
  reservoirPct: number;
  droughtRiskPct: number;
  floodRiskPct: number;
  normalPct: number;
  riskScore: number;
  riskLevel: RiskLevel;
  hydricStatus: 'deficit' | 'adequado' | 'excesso' | 'cheia';
  zarcRiskTier: ZarcRiskTier;
  forecastAnomalyPct: number;
  forecastRainProbPct: number;
  forecastReservoir90dPct: number;
  forecastLabel: string;
  ensoStatus: string;
  yieldKgHa: number;
  plantedAreaHa: number;
  harvestedAreaHa: number;
  productionTons: number;
  grossValueDisplay: string;
  grossValueLabel: string;
  mainCultures: string;
  crops: TerritoryCropProfile[];
  alertsCount: number;
  alertDist: {
    critico: number;
    alto: number;
    moderado: number;
    baixo: number;
  };
  dailyRain7d: Array<{ day: string; mm: number; fill: string }>;
  tempHumidityHist: Array<{ range: string; tempFreq: number; urPct: number }>;
  anomaly12m: Array<{ month: string; anomaly: number }>;
  reservoirs: TerritoryReservoirItem[];
  forecast90d: Array<{
    horizon: string;
    chuva: number;
    chuvaRange: [number, number];
    reservatorio: number;
  }>;
  riverQuotaM?: number;
  preventiveAction: string;
  recommendation: string;
}

export interface IbgeMunicipio {
  id: number;
  nome: string;
  microrregiao?: {
    nome: string;
    mesorregiao?: {
      nome: string;
    };
  };
}

export interface AlertBulletin {
  id: string;
  severity: 'ALTO RISCO' | 'ATENÇÃO' | 'INFORMATIVO';
  agency: 'CNM' | 'INMET' | 'ANA SAR' | 'MAPA' | 'CEMADEN' | 'SEMA-RS';
  regionLabel: string;
  timestamp: string;
  title: string;
  summary: string;
  categories: Array<'elnino' | 'seca' | 'chuvas' | 'zarc'>;
  affectedMunicipalities?: number;
}

export interface PriorityRiskRow {
  municipality: string;
  riskLabel: string;
  riskPct: number;
  severity: 'critico' | 'alto' | 'moderado';
  cropImpact: string;
  action: string;
}

export interface ZarcRow {
  soilType: string;
  description: string;
  /** 18 decêndios (Out 1..Mar 3): 20 | 30 | 40 */
  tiers: Array<20 | 30 | 40>;
}
