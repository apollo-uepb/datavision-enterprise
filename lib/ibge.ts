import rewind from '@turf/rewind';
import { IbgeMunicipio } from '@/types/datavision';

export interface GeoFeatureProperties {
  codarea: string;
  [key: string]: unknown;
}

export interface GeoJsonFeature {
  type: 'Feature';
  geometry: GeoJSON.Geometry;
  properties: GeoFeatureProperties;
}

export interface GeoJsonFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

const geoCache = new Map<string, GeoJsonFeatureCollection>();
const muniCache = new Map<string, Record<string, IbgeMunicipio>>();

export function rewindForD3(data: GeoJsonFeatureCollection): GeoJsonFeatureCollection {
  return rewind(
    data as unknown as GeoJSON.FeatureCollection,
    { reverse: true }
  ) as unknown as GeoJsonFeatureCollection;
}

async function fetchJsonWithFallback<T>(
  primaryUrl: string | undefined,
  fallbackUrl: string,
  signal?: AbortSignal
): Promise<{ data: T; fromLocal: boolean }> {
  if (primaryUrl) {
    try {
      const localRes = await fetch(primaryUrl, { signal });
      if (localRes.ok) {
        return {
          data: (await localRes.json()) as T,
          fromLocal: true,
        };
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      // Fall through to remote IBGE API
    }
  }

  const remoteRes = await fetch(fallbackUrl, { signal });
  if (!remoteRes.ok) {
    throw new Error(`Falha ao carregar dados do IBGE (${remoteRes.status})`);
  }
  return {
    data: (await remoteRes.json()) as T,
    fromLocal: false,
  };
}

export async function fetchIbgeMalha(
  url: string,
  signal?: AbortSignal,
  localUrl?: string
): Promise<GeoJsonFeatureCollection> {
  const cacheKey = localUrl ? `${localUrl}|${url}` : url;
  const cached = geoCache.get(cacheKey);
  if (cached) return cached;

  const { data, fromLocal } = await fetchJsonWithFallback<GeoJsonFeatureCollection>(
    localUrl,
    url,
    signal
  );
  // Local /geo/*.json files are pre-rewound at build/setup time by scripts/download-geo.mjs;
  // only apply runtime rewind when falling back to the live IBGE endpoint.
  const prepared = fromLocal ? data : rewindForD3(data);
  geoCache.set(cacheKey, prepared);
  return prepared;
}

export async function fetchIbgeMunicipiosByUF(
  ufSigla: string,
  signal?: AbortSignal
): Promise<Record<string, IbgeMunicipio>> {
  const key = ufSigla.toUpperCase();
  const cached = muniCache.get(key);
  if (cached) return cached;

  const localUrl = `/geo/municipios-${key}.json`;
  const fallbackUrl = `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${key}/municipios`;
  const { data: list } = await fetchJsonWithFallback<IbgeMunicipio[]>(localUrl, fallbackUrl, signal);

  const indexed: Record<string, IbgeMunicipio> = {};
  for (const item of list) {
    indexed[String(item.id)] = item;
  }
  muniCache.set(key, indexed);
  return indexed;
}

export function getCountryLocalMalhaPath(): string {
  return '/geo/br-regioes.json';
}

export function getCountryUfsLocalMalhaPath(): string {
  return '/geo/br-ufs.json';
}

export function getRegionLocalMalhaPath(regionSigla: string): string {
  return `/geo/regiao-${regionSigla.toUpperCase()}.json`;
}

export function getStateLocalMalhaPath(ufSigla: string): string {
  return `/geo/uf-${ufSigla.toUpperCase()}.json`;
}

export function getCountryMalhaUrl(): string {
  return 'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=regiao&formato=application/vnd.geo+json&qualidade=minima';
}

export function getCountryUfsMalhaUrl(): string {
  return 'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=UF&formato=application/vnd.geo+json&qualidade=minima';
}

export function getRegionMalhaUrl(regionSigla: string): string {
  return `https://servicodados.ibge.gov.br/api/v3/malhas/regioes/${regionSigla}?intrarregiao=UF&formato=application/vnd.geo+json&qualidade=minima`;
}

export function getStateMunicipalitiesMalhaUrl(ufSigla: string): string {
  return `https://servicodados.ibge.gov.br/api/v3/malhas/estados/${ufSigla}?intrarregiao=municipio&formato=application/vnd.geo+json&qualidade=minima`;
}
