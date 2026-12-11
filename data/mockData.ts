import {
  AlertBulletin,
  MacroRegionCode,
  MacroRegionMetrics,
  MunicipalityMetrics,
  PriorityRiskRow,
  RiskLevel,
  StateMetrics,
  ZarcRow,
} from '@/types/datavision';

export const MACRO_REGIONS: Record<MacroRegionCode, MacroRegionMetrics> = {
  '1': {
    code: '1',
    sigla: 'N',
    name: 'Norte',
    precipMm: 198,
    tempC: 28.1,
    tempAnomaly: '+0,6°C vs. histórica',
    alertsCount: 32,
    riskLevel: 'baixo',
    riskColor: '#4ADE80',
    predictiveColor: '#4ADE80',
    predictiveLabel: 'Chuvas Regulares',
    predictiveDelta: '+6%',
    reservoirPct: 74,
    yieldKgHa: 3420,
    plantedAreaHa: 1480000,
    productionTons: 5061600,
    weatherIcon: 'rain',
    alertDist: { critico: 4, alto: 8, moderado: 11, baixo: 9 },
  },
  '2': {
    code: '2',
    sigla: 'NE',
    name: 'Nordeste',
    precipMm: 38,
    tempC: 31.2,
    tempAnomaly: '+2,1°C vs. histórica',
    alertsCount: 184,
    riskLevel: 'critico',
    riskColor: '#991B1B',
    predictiveColor: '#991B1B',
    predictiveLabel: 'Estiagem Moderada',
    predictiveDelta: '-32%',
    reservoirPct: 39,
    yieldKgHa: 2840,
    plantedAreaHa: 2150000,
    productionTons: 6106000,
    weatherIcon: 'alert',
    alertDist: { critico: 92, alto: 54, moderado: 28, baixo: 10 },
  },
  '5': {
    code: '5',
    sigla: 'CO',
    name: 'Centro-Oeste',
    precipMm: 142,
    tempC: 28.9,
    tempAnomaly: '+1,1°C vs. histórica',
    alertsCount: 64,
    riskLevel: 'moderado',
    riskColor: '#F59E0B',
    predictiveColor: '#F59E0B',
    predictiveLabel: 'Veranico Pontual',
    predictiveDelta: '-12%',
    reservoirPct: 62,
    yieldKgHa: 3890,
    plantedAreaHa: 18420000,
    productionTons: 71653800,
    weatherIcon: 'sun',
    alertDist: { critico: 10, alto: 18, moderado: 24, baixo: 12 },
  },
  '3': {
    code: '3',
    sigla: 'SE',
    name: 'Sudeste',
    precipMm: 126,
    tempC: 25.6,
    tempAnomaly: '+0,8°C vs. histórica',
    alertsCount: 58,
    riskLevel: 'baixo',
    riskColor: '#4ADE80',
    predictiveColor: '#4ADE80',
    predictiveLabel: 'Estabilidade',
    predictiveDelta: '+2%',
    reservoirPct: 64,
    yieldKgHa: 3650,
    plantedAreaHa: 9640000,
    productionTons: 35186000,
    weatherIcon: 'partly',
    alertDist: { critico: 8, alto: 14, moderado: 22, baixo: 14 },
  },
  '4': {
    code: '4',
    sigla: 'S',
    name: 'Sul',
    precipMm: 168,
    tempC: 22.4,
    tempAnomaly: '+0,5°C vs. histórica',
    alertsCount: 80,
    riskLevel: 'alto',
    riskColor: '#EF4444',
    predictiveColor: '#EF4444',
    predictiveLabel: 'Excesso Hídrico',
    predictiveDelta: '+28%',
    reservoirPct: 91,
    yieldKgHa: 3740,
    plantedAreaHa: 12850000,
    productionTons: 48059000,
    weatherIcon: 'storm',
    alertDist: { critico: 28, alto: 24, moderado: 19, baixo: 9 },
  },
};

export const NATIONAL_SUMMARY = {
  precipMm: 112,
  tempC: 27.4,
  tempAnomaly: '+1,2°C vs. histórica',
  alertsCount: 418,
  reservoirPct: 54,
  grossProductionValue: 'R$ 928,0 bi',
  fruitExportValue: 'US$ 961 Mi',
  alertDist: [
    { name: 'Crítico (Emergência)', count: 142, pct: 34, color: '#991B1B' },
    { name: 'Alto (Alerta)', count: 118, pct: 28, color: '#EF4444' },
    { name: 'Moderado (Atenção)', count: 104, pct: 25, color: '#F59E0B' },
    { name: 'Baixo (Monitorado)', count: 54, pct: 13, color: '#22C55E' },
  ],
};

export const STATES_BY_CODE: Record<string, StateMetrics> = {
  '11': { code: '11', sigla: 'RO', name: 'Rondônia', regionCode: '1', regionName: 'Norte', precipMm: 184, tempC: 27.8, alertsCount: 5, municipalityCount: 52, riskLevel: 'baixo', reservoirPct: 76, floodRiskPct: 18, droughtRiskPct: 12, yieldKgHa: 3520, plantedAreaHa: 540000, productionTons: 1900800, mainCultures: 'Soja, Café Robusta e Milho' },
  '12': { code: '12', sigla: 'AC', name: 'Acre', regionCode: '1', regionName: 'Norte', precipMm: 205, tempC: 27.5, alertsCount: 4, municipalityCount: 22, riskLevel: 'baixo', reservoirPct: 81, floodRiskPct: 26, droughtRiskPct: 8, yieldKgHa: 2840, plantedAreaHa: 95000, productionTons: 269800, mainCultures: 'Mandioca, Milho e Banana' },
  '13': { code: '13', sigla: 'AM', name: 'Amazonas', regionCode: '1', regionName: 'Norte', precipMm: 226, tempC: 28.4, alertsCount: 7, municipalityCount: 62, riskLevel: 'baixo', reservoirPct: 78, floodRiskPct: 24, droughtRiskPct: 10, yieldKgHa: 2650, plantedAreaHa: 112000, productionTons: 296800, mainCultures: 'Mandioca, Guaraná e Açaí' },
  '14': { code: '14', sigla: 'RR', name: 'Roraima', regionCode: '1', regionName: 'Norte', precipMm: 145, tempC: 29.2, alertsCount: 3, municipalityCount: 15, riskLevel: 'moderado', reservoirPct: 68, floodRiskPct: 12, droughtRiskPct: 24, yieldKgHa: 3310, plantedAreaHa: 128000, productionTons: 423680, mainCultures: 'Soja e Arroz Irrigado' },
  '15': { code: '15', sigla: 'PA', name: 'Pará', regionCode: '1', regionName: 'Norte', precipMm: 212, tempC: 28.1, alertsCount: 8, municipalityCount: 144, riskLevel: 'baixo', reservoirPct: 75, floodRiskPct: 22, droughtRiskPct: 14, yieldKgHa: 3480, plantedAreaHa: 920000, productionTons: 3201600, mainCultures: 'Soja, Cacau, Palma e Mandioca' },
  '16': { code: '16', sigla: 'AP', name: 'Amapá', regionCode: '1', regionName: 'Norte', precipMm: 196, tempC: 27.9, alertsCount: 2, municipalityCount: 16, riskLevel: 'baixo', reservoirPct: 80, floodRiskPct: 20, droughtRiskPct: 6, yieldKgHa: 2920, plantedAreaHa: 42000, productionTons: 122640, mainCultures: 'Soja e Mandioca' },
  '17': { code: '17', sigla: 'TO', name: 'Tocantins', regionCode: '1', regionName: 'Norte', precipMm: 154, tempC: 28.9, alertsCount: 9, municipalityCount: 139, riskLevel: 'moderado', reservoirPct: 62, floodRiskPct: 10, droughtRiskPct: 34, yieldKgHa: 3610, plantedAreaHa: 1420000, productionTons: 5126200, mainCultures: 'Soja (MATOPIBA) e Arroz' },
  '21': { code: '21', sigla: 'MA', name: 'Maranhão', regionCode: '2', regionName: 'Nordeste', precipMm: 86, tempC: 30.1, alertsCount: 24, municipalityCount: 217, riskLevel: 'alto', reservoirPct: 48, floodRiskPct: 8, droughtRiskPct: 54, yieldKgHa: 3620, plantedAreaHa: 1380000, productionTons: 4995600, mainCultures: 'Soja (Balsas) e Milho' },
  '22': { code: '22', sigla: 'PI', name: 'Piauí', regionCode: '2', regionName: 'Nordeste', precipMm: 52, tempC: 31.4, alertsCount: 28, municipalityCount: 224, riskLevel: 'critico', reservoirPct: 38, floodRiskPct: 4, droughtRiskPct: 72, yieldKgHa: 3560, plantedAreaHa: 1120000, productionTons: 3987200, mainCultures: 'Soja (Uruçuí), Milho e Caju' },
  '23': { code: '23', sigla: 'CE', name: 'Ceará', regionCode: '2', regionName: 'Nordeste', precipMm: 34, tempC: 30.8, alertsCount: 31, municipalityCount: 184, riskLevel: 'critico', reservoirPct: 36, floodRiskPct: 5, droughtRiskPct: 78, yieldKgHa: 16924, plantedAreaHa: 195000, productionTons: 1210000, mainCultures: 'Fruticultura (Jaguaribe) e Milho' },
  '24': { code: '24', sigla: 'RN', name: 'Rio Grande do Norte', regionCode: '2', regionName: 'Nordeste', precipMm: 28, tempC: 31.1, alertsCount: 19, municipalityCount: 167, riskLevel: 'critico', reservoirPct: 42, floodRiskPct: 4, droughtRiskPct: 74, yieldKgHa: 25630, plantedAreaHa: 118000, productionTons: 984200, mainCultures: 'Melão, Melancia (Mossoró) e Cana' },
  '25': { code: '25', sigla: 'PB', name: 'Paraíba', regionCode: '2', regionName: 'Nordeste', precipMm: 24, tempC: 30.6, alertsCount: 34, municipalityCount: 223, riskLevel: 'critico', reservoirPct: 41, floodRiskPct: 6, droughtRiskPct: 76, yieldKgHa: 13845, plantedAreaHa: 142000, productionTons: 645000, mainCultures: 'Fruticultura, Abacaxi e Milho Sequeiro' },
  '26': { code: '26', sigla: 'PE', name: 'Pernambuco', regionCode: '2', regionName: 'Nordeste', precipMm: 32, tempC: 30.4, alertsCount: 29, municipalityCount: 185, riskLevel: 'critico', reservoirPct: 44, floodRiskPct: 8, droughtRiskPct: 68, yieldKgHa: 21990, plantedAreaHa: 240000, productionTons: 1980000, mainCultures: 'Manga, Uva (Petrolina) e Cana' },
  '27': { code: '27', sigla: 'AL', name: 'Alagoas', regionCode: '2', regionName: 'Nordeste', precipMm: 54, tempC: 29.3, alertsCount: 11, municipalityCount: 102, riskLevel: 'alto', reservoirPct: 52, floodRiskPct: 14, droughtRiskPct: 48, yieldKgHa: 66160, plantedAreaHa: 315000, productionTons: 14800000, mainCultures: 'Cana-de-Açúcar e Milho' },
  '28': { code: '28', sigla: 'SE', name: 'Sergipe', regionCode: '2', regionName: 'Nordeste', precipMm: 49, tempC: 29.5, alertsCount: 9, municipalityCount: 75, riskLevel: 'alto', reservoirPct: 49, floodRiskPct: 10, droughtRiskPct: 52, yieldKgHa: 5120, plantedAreaHa: 185000, productionTons: 947200, mainCultures: 'Milho, Citros e Cana' },
  '29': { code: '29', sigla: 'BA', name: 'Bahia', regionCode: '2', regionName: 'Nordeste', precipMm: 41, tempC: 31.2, alertsCount: 46, municipalityCount: 417, riskLevel: 'critico', reservoirPct: 43, floodRiskPct: 6, droughtRiskPct: 71, yieldKgHa: 4090, plantedAreaHa: 2540000, productionTons: 10388600, mainCultures: 'Soja (Oeste Baiano), Algodão e Cacau' },
  '31': { code: '31', sigla: 'MG', name: 'Minas Gerais', regionCode: '3', regionName: 'Sudeste', precipMm: 132, tempC: 25.1, alertsCount: 24, municipalityCount: 853, riskLevel: 'moderado', reservoirPct: 61, floodRiskPct: 22, droughtRiskPct: 26, yieldKgHa: 3580, plantedAreaHa: 4120000, productionTons: 14749600, mainCultures: 'Café Arábica, Soja e Milho' },
  '32': { code: '32', sigla: 'ES', name: 'Espírito Santo', regionCode: '3', regionName: 'Sudeste', precipMm: 118, tempC: 26.4, alertsCount: 9, municipalityCount: 78, riskLevel: 'baixo', reservoirPct: 66, floodRiskPct: 18, droughtRiskPct: 20, yieldKgHa: 2890, plantedAreaHa: 410000, productionTons: 1184900, mainCultures: 'Café Conilon e Mamão' },
  '33': { code: '33', sigla: 'RJ', name: 'Rio de Janeiro', regionCode: '3', regionName: 'Sudeste', precipMm: 141, tempC: 26.8, alertsCount: 11, municipalityCount: 92, riskLevel: 'moderado', reservoirPct: 68, floodRiskPct: 31, droughtRiskPct: 14, yieldKgHa: 3120, plantedAreaHa: 165000, productionTons: 514800, mainCultures: 'Cana-de-Açúcar e Olericultura' },
  '35': { code: '35', sigla: 'SP', name: 'São Paulo', regionCode: '3', regionName: 'Sudeste', precipMm: 124, tempC: 25.4, alertsCount: 14, municipalityCount: 645, riskLevel: 'baixo', reservoirPct: 65, floodRiskPct: 19, droughtRiskPct: 18, yieldKgHa: 4120, plantedAreaHa: 4945000, productionTons: 20373400, mainCultures: 'Cana-de-Açúcar, Citros e Soja' },
  '41': { code: '41', sigla: 'PR', name: 'Paraná', regionCode: '4', regionName: 'Sul', precipMm: 158, tempC: 22.9, alertsCount: 19, municipalityCount: 399, riskLevel: 'moderado', reservoirPct: 86, floodRiskPct: 48, droughtRiskPct: 12, yieldKgHa: 3940, plantedAreaHa: 5890000, productionTons: 23206600, mainCultures: 'Soja, Milho 2ª Safra e Trigo' },
  '42': { code: '42', sigla: 'SC', name: 'Santa Catarina', regionCode: '4', regionName: 'Sul', precipMm: 174, tempC: 21.8, alertsCount: 22, municipalityCount: 295, riskLevel: 'alto', reservoirPct: 90, floodRiskPct: 64, droughtRiskPct: 9, yieldKgHa: 3820, plantedAreaHa: 1540000, productionTons: 5882800, mainCultures: 'Arroz Irrigado, Milho e Maçã' },
  '43': { code: '43', sigla: 'RS', name: 'Rio Grande do Sul', regionCode: '4', regionName: 'Sul', precipMm: 182, tempC: 22.1, alertsCount: 39, municipalityCount: 497, riskLevel: 'alto', reservoirPct: 94, floodRiskPct: 78, droughtRiskPct: 8, yieldKgHa: 3680, plantedAreaHa: 5420000, productionTons: 19945600, mainCultures: 'Soja, Arroz Irrigado e Trigo' },
  '50': { code: '50', sigla: 'MS', name: 'Mato Grosso do Sul', regionCode: '5', regionName: 'Centro-Oeste', precipMm: 138, tempC: 28.4, alertsCount: 14, municipalityCount: 79, riskLevel: 'moderado', reservoirPct: 60, floodRiskPct: 16, droughtRiskPct: 32, yieldKgHa: 3780, plantedAreaHa: 4320000, productionTons: 16329600, mainCultures: 'Soja, Milho e Cana-de-Açúcar' },
  '51': { code: '51', sigla: 'MT', name: 'Mato Grosso', regionCode: '5', regionName: 'Centro-Oeste', precipMm: 152, tempC: 29.4, alertsCount: 26, municipalityCount: 142, riskLevel: 'moderado', reservoirPct: 65, floodRiskPct: 14, droughtRiskPct: 28, yieldKgHa: 4050, plantedAreaHa: 10850000, productionTons: 43942500, mainCultures: 'Soja, Milho 2ª Safra e Algodão' },
  '52': { code: '52', sigla: 'GO', name: 'Goiás', regionCode: '5', regionName: 'Centro-Oeste', precipMm: 136, tempC: 28.1, alertsCount: 21, municipalityCount: 246, riskLevel: 'moderado', reservoirPct: 59, floodRiskPct: 12, droughtRiskPct: 34, yieldKgHa: 3840, plantedAreaHa: 3180000, productionTons: 12211200, mainCultures: 'Soja, Milho e Tomate Industrial' },
  '53': { code: '53', sigla: 'DF', name: 'Distrito Federal', regionCode: '5', regionName: 'Centro-Oeste', precipMm: 130, tempC: 26.9, alertsCount: 3, municipalityCount: 1, riskLevel: 'baixo', reservoirPct: 68, floodRiskPct: 10, droughtRiskPct: 20, yieldKgHa: 3920, plantedAreaHa: 70000, productionTons: 274400, mainCultures: 'Soja e Hortaliças' },
};

export const STATES_BY_SIGLA: Record<string, StateMetrics> = Object.values(STATES_BY_CODE).reduce(
  (acc, s) => {
    acc[s.sigla] = s;
    return acc;
  },
  {} as Record<string, StateMetrics>
);

// Deterministic hash from codarea for realistic municipal differentiation
function hashCodearea(codarea: string): number {
  let h = 2166136261;
  for (let i = 0; i < codarea.length; i++) {
    h ^= codarea.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const KNOWN_MUNICIPALITIES: Record<string, Partial<MunicipalityMetrics>> = {
  '2516201': { name: 'Sousa', ufSigla: 'PB', mesorregiao: 'Sertão Paraibano', precipMm: 12, tempC: 34.0, humidityPct: 34, riskScore: 86, riskLevel: 'critico', hydricStatus: 'deficit', yieldKgHa: 2180, plantedAreaHa: 14200, productionTons: 30956, mainCulture: 'Milho / Coco', reservoirPct: 36, preventiveAction: 'Revezamento hídrico' },
  '2510808': { name: 'Patos', ufSigla: 'PB', mesorregiao: 'Sertão Paraibano', precipMm: 18, tempC: 32.0, humidityPct: 39, riskScore: 79, riskLevel: 'alto', hydricStatus: 'deficit', yieldKgHa: 1940, plantedAreaHa: 9800, productionTons: 19012, mainCulture: 'Milho Sequeiro / Feijão', reservoirPct: 39, preventiveAction: 'Monitoramento captação' },
  '2504009': { name: 'Campina Grande', ufSigla: 'PB', mesorregiao: 'Agreste Paraibano', precipMm: 24, tempC: 28.0, humidityPct: 58, riskScore: 54, riskLevel: 'moderado', hydricStatus: 'adequado', yieldKgHa: 3120, plantedAreaHa: 11400, productionTons: 35568, mainCulture: 'Milho / Palma', reservoirPct: 48, preventiveAction: 'Gestão Boqueirão' },
  '2507507': { name: 'João Pessoa', ufSigla: 'PB', mesorregiao: 'Mata Paraibana', precipMm: 42, tempC: 29.0, humidityPct: 76, riskScore: 28, riskLevel: 'baixo', hydricStatus: 'adequado', yieldKgHa: 16400, plantedAreaHa: 8600, productionTons: 141040, mainCulture: 'Abacaxi / Cana', reservoirPct: 72, preventiveAction: 'Monitoramento regular' },
  '2503704': { name: 'Cajazeiras', ufSigla: 'PB', mesorregiao: 'Sertão Paraibano', precipMm: 14, tempC: 33.4, humidityPct: 36, riskScore: 82, riskLevel: 'critico', hydricStatus: 'deficit', yieldKgHa: 2050, plantedAreaHa: 10500, productionTons: 21525, mainCulture: 'Milho / Arroz', reservoirPct: 34, preventiveAction: 'Racionamento açude' },
  '2509701': { name: 'Monteiro', ufSigla: 'PB', mesorregiao: 'Borborema', precipMm: 16, tempC: 31.2, humidityPct: 42, riskScore: 74, riskLevel: 'alto', hydricStatus: 'deficit', yieldKgHa: 2340, plantedAreaHa: 8900, productionTons: 20826, mainCulture: 'Milho / Caprinocultura', reservoirPct: 44, preventiveAction: 'Irrigação localizada' },
  '4314902': { name: 'Porto Alegre', ufSigla: 'RS', mesorregiao: 'Metropolitana de Porto Alegre', precipMm: 214, tempC: 21.8, humidityPct: 86, riskScore: 88, riskLevel: 'critico', hydricStatus: 'cheia', riverQuotaM: 3.85, yieldKgHa: 3410, plantedAreaHa: 12400, productionTons: 42284, mainCulture: 'Arroz Irrigado', reservoirPct: 97, preventiveAction: 'Alerta cota Guaíba' },
  '4311403': { name: 'Lajeado', ufSigla: 'RS', mesorregiao: 'Centro Oriental Rio-grandense', precipMm: 242, tempC: 21.2, humidityPct: 89, riskScore: 93, riskLevel: 'critico', hydricStatus: 'cheia', riverQuotaM: 21.4, yieldKgHa: 3540, plantedAreaHa: 18200, productionTons: 64428, mainCulture: 'Milho / Soja', reservoirPct: 98, preventiveAction: 'Evacuação ribeirinha' },
  '4303004': { name: 'Cachoeira do Sul', ufSigla: 'RS', mesorregiao: 'Centro Oriental Rio-grandense', precipMm: 196, tempC: 22.0, humidityPct: 84, riskScore: 81, riskLevel: 'alto', hydricStatus: 'excesso', riverQuotaM: 18.2, yieldKgHa: 7420, plantedAreaHa: 64500, productionTons: 478590, mainCulture: 'Arroz Irrigado / Soja', reservoirPct: 94, preventiveAction: 'Drenagem de lavoura' },
  '4322400': { name: 'Uruguaiana', ufSigla: 'RS', mesorregiao: 'Sudoeste Rio-grandense', precipMm: 148, tempC: 23.4, humidityPct: 76, riskScore: 62, riskLevel: 'moderado', hydricStatus: 'excesso', riverQuotaM: 8.6, yieldKgHa: 8250, plantedAreaHa: 92400, productionTons: 762300, mainCulture: 'Arroz Irrigado', reservoirPct: 88, preventiveAction: 'Monitorar Rio Uruguai' },
  '4314100': { name: 'Passo Fundo', ufSigla: 'RS', mesorregiao: 'Noroeste Rio-grandense', precipMm: 188, tempC: 20.6, humidityPct: 83, riskScore: 74, riskLevel: 'alto', hydricStatus: 'excesso', yieldKgHa: 3920, plantedAreaHa: 48600, productionTons: 190512, mainCulture: 'Soja / Trigo', reservoirPct: 92, preventiveAction: 'Postergar semeadura' },
  '4305108': { name: 'Caxias do Sul', ufSigla: 'RS', mesorregiao: 'Nordeste Rio-grandense', precipMm: 204, tempC: 19.4, humidityPct: 87, riskScore: 79, riskLevel: 'alto', hydricStatus: 'cheia', yieldKgHa: 14200, plantedAreaHa: 16400, productionTons: 232880, mainCulture: 'Uva / Maçã', reservoirPct: 96, preventiveAction: 'Contenção encostas' },
  '4301602': { name: 'Bagé', ufSigla: 'RS', mesorregiao: 'Sudoeste Rio-grandense', precipMm: 112, tempC: 22.8, humidityPct: 68, riskScore: 46, riskLevel: 'moderado', hydricStatus: 'adequado', yieldKgHa: 3460, plantedAreaHa: 71200, productionTons: 246352, mainCulture: 'Soja / Pecuária', reservoirPct: 78, preventiveAction: 'Manejo de solo' },
  '4314407': { name: 'Pelotas', ufSigla: 'RS', mesorregiao: 'Sudeste Rio-grandense', precipMm: 162, tempC: 21.9, humidityPct: 82, riskScore: 69, riskLevel: 'alto', hydricStatus: 'excesso', yieldKgHa: 7680, plantedAreaHa: 28900, productionTons: 221952, mainCulture: 'Arroz / Pêssego', reservoirPct: 90, preventiveAction: 'Comportas São Gonçalo' },
  '2611101': { name: 'Petrolina', ufSigla: 'PE', mesorregiao: 'São Francisco Pernambucano', precipMm: 22, tempC: 32.8, humidityPct: 44, riskScore: 78, riskLevel: 'alto', hydricStatus: 'deficit', yieldKgHa: 21990, plantedAreaHa: 64800, productionTons: 1425000, mainCulture: 'Manga / Uva Irrigada', reservoirPct: 46, preventiveAction: 'Irrigação noturna' },
  '2918407': { name: 'Juazeiro', ufSigla: 'BA', mesorregiao: 'Vale São-Franciscano', precipMm: 24, tempC: 32.6, humidityPct: 45, riskScore: 74, riskLevel: 'alto', hydricStatus: 'deficit', yieldKgHa: 20450, plantedAreaHa: 51200, productionTons: 1047040, mainCulture: 'Manga / Uva', reservoirPct: 47, preventiveAction: 'Gotejamento 100%' },
  '2903201': { name: 'Barreiras', ufSigla: 'BA', mesorregiao: 'Extremo Oeste Baiano', precipMm: 68, tempC: 30.1, humidityPct: 54, riskScore: 58, riskLevel: 'moderado', hydricStatus: 'deficit', yieldKgHa: 4090, plantedAreaHa: 412000, productionTons: 1685080, mainCulture: 'Soja / Algodão', reservoirPct: 52, preventiveAction: 'Ajuste janela ZARC' },
  '2408003': { name: 'Mossoró', ufSigla: 'RN', mesorregiao: 'Oeste Potiguar', precipMm: 19, tempC: 32.1, humidityPct: 48, riskScore: 72, riskLevel: 'alto', hydricStatus: 'deficit', yieldKgHa: 25630, plantedAreaHa: 38400, productionTons: 984192, mainCulture: 'Melão / Melancia', reservoirPct: 43, preventiveAction: 'Microaspersão noturna' },
  '5107925': { name: 'Sorriso', ufSigla: 'MT', mesorregiao: 'Norte Mato-grossense', precipMm: 148, tempC: 28.9, humidityPct: 68, riskScore: 48, riskLevel: 'moderado', hydricStatus: 'adequado', yieldKgHa: 4120, plantedAreaHa: 625000, productionTons: 2575000, mainCulture: 'Soja / Milho 2ª Safra', reservoirPct: 64, preventiveAction: 'Antecipar plantio' },
};

export function getMunicipalityMetrics(
  codarea: string,
  name: string,
  ufSigla: string,
  mesorregiao = 'Mesorregião Central'
): MunicipalityMetrics {
  const known = KNOWN_MUNICIPALITIES[codarea];
  const state = STATES_BY_SIGLA[ufSigla];
  const h = hashCodearea(codarea);

  if (known) {
    return {
      codarea,
      name: known.name ?? name,
      ufSigla: known.ufSigla ?? ufSigla,
      mesorregiao: known.mesorregiao ?? mesorregiao,
      precipMm: known.precipMm ?? 45,
      tempC: known.tempC ?? 28,
      humidityPct: known.humidityPct ?? 60,
      riskScore: known.riskScore ?? 50,
      riskLevel: known.riskLevel ?? 'moderado',
      hydricStatus: known.hydricStatus ?? 'adequado',
      riverQuotaM: known.riverQuotaM,
      yieldKgHa: known.yieldKgHa ?? 3400,
      plantedAreaHa: known.plantedAreaHa ?? 18000,
      productionTons: known.productionTons ?? 61200,
      mainCulture: known.mainCulture ?? 'Soja / Milho',
      reservoirPct: known.reservoirPct ?? 54,
      preventiveAction: known.preventiveAction ?? 'Monitoramento contínuo',
    };
  }

  const basePrecip = state?.precipMm ?? 110;
  const baseTemp = state?.tempC ?? 27;
  const isNortheast = ['PB', 'PE', 'RN', 'CE', 'PI', 'BA', 'MA', 'AL', 'SE'].includes(ufSigla);
  const isSouth = ['RS', 'SC', 'PR'].includes(ufSigla);
  const isCoastOrAgreste =
    mesorregiao.toLowerCase().includes('mata') ||
    mesorregiao.toLowerCase().includes('agreste') ||
    mesorregiao.toLowerCase().includes('litoral') ||
    mesorregiao.toLowerCase().includes('metropolitana');

  const precipOffset = (h % 38) - 16 + (isNortheast && isCoastOrAgreste ? 22 : 0);
  const precipMm = Math.max(8, Math.round(basePrecip + precipOffset));
  const tempC = Number((baseTemp + ((h % 32) - 16) * 0.12).toFixed(1));
  const humidityPct = Math.min(92, Math.max(30, Math.round(isSouth ? 74 + (h % 18) : isNortheast ? 38 + (isCoastOrAgreste ? 24 : 0) + (h % 16) : 58 + (h % 22))));

  let riskScore = 40 + (h % 45);
  let hydricStatus: MunicipalityMetrics['hydricStatus'] = 'adequado';
  if (isNortheast) {
    riskScore = isCoastOrAgreste ? 28 + (h % 32) : 64 + (h % 30);
    hydricStatus = precipMm < 32 ? 'deficit' : 'adequado';
  } else if (isSouth) {
    riskScore = 52 + (h % 42);
    hydricStatus = precipMm > 195 ? 'cheia' : precipMm > 155 ? 'excesso' : 'adequado';
  }

  const riskLevel: RiskLevel =
    riskScore >= 80 ? 'critico' : riskScore >= 62 ? 'alto' : riskScore >= 38 ? 'moderado' : 'baixo';

  const plantedAreaHa = 6400 + (h % 42000);
  const yieldKgHa = isNortheast
    ? isCoastOrAgreste
      ? 6800 + (h % 9500)
      : 1950 + (h % 2100)
    : 3100 + (h % 2200);
  const productionTons = Math.round((plantedAreaHa * yieldKgHa) / 1000);

  return {
    codarea,
    name,
    ufSigla,
    mesorregiao,
    precipMm,
    tempC,
    humidityPct,
    riskScore,
    riskLevel,
    hydricStatus,
    riverQuotaM: isSouth ? Number((4.2 + (h % 160) * 0.1).toFixed(1)) : undefined,
    yieldKgHa,
    plantedAreaHa,
    productionTons,
    mainCulture: state?.mainCultures.split(',')[0] ?? 'Milho / Feijão',
    reservoirPct: Math.min(99, Math.max(22, (state?.reservoirPct ?? 54) + ((h % 26) - 13))),
    preventiveAction:
      hydricStatus === 'cheia'
        ? 'Alerta hidrológico'
        : hydricStatus === 'deficit'
          ? 'Irrigação localizada'
          : 'Ajuste janela ZARC',
  };
}

export function getChoroplethColor(
  riskLevel: RiskLevel,
  mode: 'risk' | 'hydric' | 'yield' | 'predictive',
  hydricStatus?: MunicipalityMetrics['hydricStatus'],
  yieldKgHa?: number
): string {
  if (mode === 'hydric') {
    if (hydricStatus === 'cheia') return '#1D4ED8';
    if (hydricStatus === 'excesso') return '#0284C7';
    if (hydricStatus === 'deficit') return '#F59E0B';
    return '#4ADE80';
  }
  if (mode === 'yield') {
    const y = yieldKgHa ?? 3200;
    if (y >= 15000) return '#15803D';
    if (y >= 5000) return '#22C55E';
    if (y >= 3400) return '#4ADE80';
    return '#BBF7D0';
  }
  if (mode === 'predictive') {
    if (riskLevel === 'critico') return '#991B1B';
    if (riskLevel === 'alto') return '#EF4444';
    if (riskLevel === 'moderado') return '#F59E0B';
    return '#4ADE80';
  }
  // Default climatic risk
  if (riskLevel === 'critico') return '#991B1B';
  if (riskLevel === 'alto') return '#EF4444';
  if (riskLevel === 'moderado') return '#F59E0B';
  return '#4ADE80';
}

export const PB_DAILY_RAIN_7D = [
  { day: 'Sex', mm: 4.2, fill: '#0284C7' },
  { day: 'Sáb', mm: 11.8, fill: '#0284C7' },
  { day: 'Dom', mm: 18.0, fill: '#1D4ED8' },
  { day: 'Seg', mm: 6.5, fill: '#0284C7' },
  { day: 'Ter', mm: 2.1, fill: '#F59E0B' },
  { day: 'Qua', mm: 0.8, fill: '#EF4444' },
  { day: 'Qui', mm: 14.4, fill: '#1D4ED8' },
];

export const PB_TEMP_HUMIDITY_HISTOGRAM = [
  { range: '24–26°C', tempFreq: 25, urPct: 78 },
  { range: '27–29°C', tempFreq: 46, urPct: 64 },
  { range: '30–32°C', tempFreq: 72, urPct: 52 },
  { range: '33–35°C', tempFreq: 58, urPct: 39 },
  { range: '>35°C', tempFreq: 28, urPct: 31 },
];

export const PB_MESO_BOXPLOT = [
  { name: 'Sertão', min: 4, q1: 12, med: 18, q3: 26, max: 38, stroke: '#EF4444', fill: '#FECACA' },
  { name: 'Borborema', min: 8, q1: 16, med: 24, q3: 34, max: 48, stroke: '#F59E0B', fill: '#FDE68A' },
  { name: 'Agreste', min: 14, q1: 24, med: 34, q3: 46, max: 62, stroke: '#22C55E', fill: '#BBF7D0' },
  { name: 'Mata Paraibana', min: 26, q1: 38, med: 48, q3: 64, max: 82, stroke: '#0284C7', fill: '#BAE6FD' },
];

export const RS_RESERVOIRS = [
  { name: 'Passo Real', pct: 98, color: '#1D4ED8' },
  { name: 'Ernestina', pct: 96, color: '#1D4ED8' },
  { name: 'Itaúba', pct: 92, color: '#0284C7' },
  { name: 'Dona Francisca', pct: 89, color: '#0284C7' },
];

export const NE_RESERVOIRS = [
  { name: 'Sobradinho', pct: 56, color: '#0284C7' },
  { name: 'Itaparica', pct: 49, color: '#F59E0B' },
  { name: 'Coremas (PB)', pct: 41, color: '#EF4444' },
  { name: 'Boqueirão (PB)', pct: 37, color: '#991B1B' },
];

export const NATIONAL_RESERVOIRS = [
  { name: 'Sistema Sul', pct: 91, color: '#1D4ED8' },
  { name: 'Norte / Tucuruí', pct: 74, color: '#22C55E' },
  { name: 'Sudeste / CO', pct: 63, color: '#0284C7' },
  { name: 'Nordeste / S. Francisco', pct: 39, color: '#991B1B' },
];

export const ANOMALY_12M_RS = [
  { month: 'Jan', anomaly: 12 },
  { month: 'Fev', anomaly: -28 },
  { month: 'Mar', anomaly: -15 },
  { month: 'Abr', anomaly: 24 },
  { month: 'Mai', anomaly: 42 },
  { month: 'Jun', anomaly: 18 },
  { month: 'Jul', anomaly: -10 },
  { month: 'Ago', anomaly: 32 },
  { month: 'Set', anomaly: 64 },
  { month: 'Out', anomaly: 82 },
  { month: 'Nov', anomaly: 96 },
  { month: 'Dez', anomaly: 88 },
];

export const ANOMALY_12M_NE = [
  { month: 'Jan', anomaly: 8 },
  { month: 'Fev', anomaly: 14 },
  { month: 'Mar', anomaly: -12 },
  { month: 'Abr', anomaly: -24 },
  { month: 'Mai', anomaly: -31 },
  { month: 'Jun', anomaly: -38 },
  { month: 'Jul', anomaly: -45 },
  { month: 'Ago', anomaly: -52 },
  { month: 'Set', anomaly: -48 },
  { month: 'Out', anomaly: -41 },
  { month: 'Nov', anomaly: -36 },
  { month: 'Dez', anomaly: -34 },
];

export const SAFRA_AREA_COMPARISON = [
  { uf: 'BA', plantada: 540, colhida: 518 },
  { uf: 'MA', plantada: 380, colhida: 362 },
  { uf: 'PE', plantada: 240, colhida: 215 },
  { uf: 'CE', plantada: 195, colhida: 168 },
  { uf: 'PB', plantada: 142, colhida: 118 },
];

export const SAFRA_NATIONAL_COMPARISON = [
  { uf: 'MT', plantada: 10850, colhida: 10720 },
  { uf: 'PR', plantada: 5890, colhida: 5710 },
  { uf: 'RS', plantada: 5420, colhida: 4980 },
  { uf: 'SP', plantada: 4945, colhida: 4860 },
  { uf: 'MG', plantada: 4120, colhida: 4010 },
];

export const SAFRA_YIELD_BOXPLOT = [
  { name: 'Vale S. Francisco', min: 13.0, q1: 17.0, med: 21.0, q3: 24.0, max: 28.0, fill: '#BBF7D0', stroke: '#15803D' },
  { name: 'Mossoró / Assu', min: 11.5, q1: 15.5, med: 19.5, q3: 22.8, max: 26.6, fill: '#DCFCE7', stroke: '#22C55E' },
  { name: 'Oeste Baiano', min: 2.1, q1: 3.3, med: 4.9, q3: 6.9, max: 8.9, fill: '#FEF3C7', stroke: '#F59E0B' },
];

export const ZARC_CALENDAR_ROWS: ZarcRow[] = [
  {
    soilType: 'Solo Tipo 1',
    description: 'Arenoso (menor retenção hídrica)',
    tiers: [40, 40, 30, 30, 20, 20, 20, 20, 20, 20, 20, 30, 30, 40, 40, 40, 40, 40],
  },
  {
    soilType: 'Solo Tipo 2',
    description: 'Textura média (equilíbrio hídrico)',
    tiers: [40, 30, 30, 20, 20, 20, 20, 20, 20, 20, 20, 20, 30, 30, 40, 40, 40, 40],
  },
  {
    soilType: 'Solo Tipo 3',
    description: 'Argiloso (alta capacidade de armazenamento)',
    tiers: [30, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 30, 30, 40, 40, 40],
  },
];

export const ZARC_MONTH_LABELS = ['Out', 'Nov', 'Dez', 'Jan', 'Fev', 'Mar'];

export const FORECAST_90D_SERIES = [
  { horizon: 'Hoje', chuva: 58, chuvaMin: 52, chuvaMax: 64, reservatorio: 54, resMin: 51, resMax: 58 },
  { horizon: '+30 dias', chuva: 46, chuvaMin: 38, chuvaMax: 55, reservatorio: 49, resMin: 44, resMax: 54 },
  { horizon: '+60 dias', chuva: 34, chuvaMin: 24, chuvaMax: 44, reservatorio: 43, resMin: 37, resMax: 50 },
  { horizon: '+90 dias', chuva: 29, chuvaMin: 18, chuvaMax: 40, reservatorio: 39, resMin: 32, resMax: 47 },
];

export const PRIORITY_RISK_MUNICIPALITIES: PriorityRiskRow[] = [
  { municipality: 'Sousa (PB)', riskLabel: 'Crítico (86%)', riskPct: 86, severity: 'critico', cropImpact: '-22% Milho', action: 'Revezamento hídrico' },
  { municipality: 'Petrolina (PE)', riskLabel: 'Alto (78%)', riskPct: 78, severity: 'alto', cropImpact: '-14% Fruticultura', action: 'Irrigação noturna' },
  { municipality: 'Juazeiro (BA)', riskLabel: 'Alto (74%)', riskPct: 74, severity: 'alto', cropImpact: '-11% Manga/Uva', action: 'Gotejamento 100%' },
  { municipality: 'Sorriso (MT)', riskLabel: 'Moderado (48%)', riskPct: 48, severity: 'moderado', cropImpact: '-5% Soja', action: 'Antecipar plantio' },
];

export const ALERT_BULLETINS: AlertBulletin[] = [
  {
    id: 'al-1',
    severity: 'ALTO RISCO',
    agency: 'CNM',
    regionLabel: 'Nordeste (Semiárido)',
    timestamp: '11/12/2026 • 09:15',
    title: 'Boletim El Niño 2026/2027: Perdas de R$ 3,6 bi no Nordeste entre julho e outubro',
    summary:
      'Levantamento da Confederação Nacional de Municípios registra 184 municípios em situação de emergência por estiagem severa, com impacto direto sobre milho sequeiro e fruticultura.',
    categories: ['elnino', 'seca'],
    affectedMunicipalities: 184,
  },
  {
    id: 'al-2',
    severity: 'ALTO RISCO',
    agency: 'INMET',
    regionLabel: 'Sul (Rio Grande do Sul)',
    timestamp: '11/12/2026 • 08:40',
    title: 'Chuvas intensas elevam cotas das bacias do Taquari-Antas e Guaíba',
    summary:
      'Acumulados acima de 110 mm em 48 horas mantêm cota de alerta hidrológico e provocam saturação do solo nas áreas produtoras de soja e arroz da Depressão Central.',
    categories: ['chuvas'],
    affectedMunicipalities: 62,
  },
  {
    id: 'al-3',
    severity: 'ATENÇÃO',
    agency: 'ANA SAR',
    regionLabel: 'Brasil (Sistema Nacional)',
    timestamp: '11/12/2026 • 07:30',
    title: 'Nível médio nacional de reservatórios atinge 54% da capacidade útil',
    summary:
      'Sistema de Acompanhamento de Reservatórios recomenda adoção de irrigação noturna localizada nos perímetros do São Francisco para reduzir evapotranspiração em até 18%.',
    categories: ['elnino', 'seca'],
  },
  {
    id: 'al-4',
    severity: 'INFORMATIVO',
    agency: 'MAPA',
    regionLabel: 'Nordeste & Centro-Oeste',
    timestamp: '10/12/2026 • 17:45',
    title: 'Janelas de plantio ZARC atualizadas para Safra 2025/2026',
    summary:
      'Portaria revisada define novos decêndios de risco climático (20%, 30% e 40%) para solos Tipo 1, 2 e 3 nas culturas de soja, milho e fruticultura.',
    categories: ['zarc'],
  },
  {
    id: 'al-5',
    severity: 'ALTO RISCO',
    agency: 'CEMADEN',
    regionLabel: 'Paraíba (Sertão e Borborema)',
    timestamp: '10/12/2026 • 14:20',
    title: 'Estiagem prolongada acentua déficit hídrico em 118 municípios paraibanos',
    summary:
      'Umidade relativa abaixo de 35% nas tardes de Sousa e Patos eleva estresse hídrico na agricultura familiar; reservatório de Coremas opera em 41% do volume útil.',
    categories: ['elnino', 'seca'],
    affectedMunicipalities: 118,
  },
  {
    id: 'al-6',
    severity: 'ATENÇÃO',
    agency: 'SEMA-RS',
    regionLabel: 'Sul (Bacia do Jacuí)',
    timestamp: '10/12/2026 • 11:05',
    title: 'Previsão hidrológica indica novos volumes de 85–130 mm até domingo no RS',
    summary:
      'Operação preventiva de comportas e monitoramento contínuo das estações telemétricas em Lajeado, Cachoeira do Sul e Região Metropolitana de Porto Alegre.',
    categories: ['chuvas'],
    affectedMunicipalities: 39,
  },
];

// Statistical Lab: Regression datasets & Pearson Correlation Matrix
export interface ScatterPoint {
  x: number;
  y: number;
  label: string;
}

export const REGRESSION_SCATTER_PRECIP_YIELD: ScatterPoint[] = [
  { x: 52, y: 1620, label: 'Sousa (PB)' },
  { x: 68, y: 1710, label: 'Patos (PB)' },
  { x: 84, y: 1580, label: 'Cajazeiras (PB)' },
  { x: 102, y: 1840, label: 'Juazeiro (BA)' },
  { x: 118, y: 1790, label: 'Petrolina (PE)' },
  { x: 134, y: 1960, label: 'Mossoró (RN)' },
  { x: 152, y: 1910, label: 'Irecê (BA)' },
  { x: 168, y: 2120, label: 'Quixadá (CE)' },
  { x: 184, y: 2040, label: 'Campina Grande (PB)' },
  { x: 202, y: 2210, label: 'Picos (PI)' },
  { x: 218, y: 2110, label: 'Caruaru (PE)' },
  { x: 236, y: 2340, label: 'Balsas (MA)' },
  { x: 252, y: 2260, label: 'Uruçuí (PI)' },
  { x: 270, y: 2490, label: 'Barreiras (BA)' },
  { x: 288, y: 2420, label: 'Luís Eduardo Magalhães (BA)' },
  { x: 306, y: 2580, label: 'Rio Verde (GO)' },
  { x: 324, y: 2680, label: 'Jataí (GO)' },
  { x: 342, y: 2560, label: 'Dourados (MS)' },
  { x: 362, y: 2780, label: 'Sinop (MT)' },
  { x: 382, y: 2890, label: 'Sorriso (MT)' },
  { x: 402, y: 2960, label: 'Lucas do Rio Verde (MT)' },
  { x: 422, y: 3040, label: 'Cascavel (PR)' },
  { x: 444, y: 3120, label: 'Passo Fundo (RS)' },
  { x: 462, y: 3198, label: 'Londrina (PR)' },
];

export const PEARSON_VARIABLES = [
  'Precipitação',
  'Temperatura',
  'Umidade',
  'Vol. Res. ANA',
  'Rendimento',
];

export const PEARSON_SHORT_LABELS = [
  'Precip.',
  'Temp.',
  'Umidade',
  'Res. ANA',
  'Rendim.',
];

export const PEARSON_MATRIX: number[][] = [
  [1.0, -0.62, 0.81, 0.74, 0.88],
  [-0.62, 1.0, -0.76, -0.48, -0.69],
  [0.81, -0.76, 1.0, 0.58, 0.71],
  [0.74, -0.48, 0.58, 1.0, 0.64],
  [0.88, -0.69, 0.71, 0.64, 1.0],
];

export const TICKER_ITEMS = [
  {
    prefix: 'BOLETIM EL NIÑO 2026/2027:',
    text: 'Prejuízos de R$ 3,6 bi no Nordeste (CNM)',
  },
  {
    prefix: 'IBGE PAM:',
    text: 'Produção agrícola nacional atinge R$ 928,0 bi',
  },
  {
    prefix: 'ANA SAR:',
    text: 'Monitoramento de reservatórios ativo (média nacional 54%)',
  },
  {
    prefix: 'NORDESTE:',
    text: '66% do valor e 70% do volume das exportações de frutas - US$ 961 mi',
  },
  {
    prefix: 'ALERTA HÍDRICO SUL:',
    text: 'Chuvas intensas elevam cotas das bacias do Taquari-Antas e Guaíba (RS)',
  },
];
