import fs from 'node:fs/promises';
import path from 'node:path';
import rewind from '@turf/rewind';

const OUT_DIR = path.resolve(process.cwd(), 'public', 'geo');
const DELAY_MS = 150;

const MACROREGIONS = ['N', 'NE', 'CO', 'SE', 'S'];
const UF_SIGLAS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithRetry(url, retries = 3) {
  let lastError;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await sleep(300 * attempt);
      }
    }
  }
  throw lastError;
}

async function saveRewoundGeoJson(filename, url) {
  const raw = await fetchJsonWithRetry(url);
  const rewound = rewind(raw, { reverse: true });
  const target = path.join(OUT_DIR, filename);
  await fs.writeFile(target, JSON.stringify(rewound), 'utf8');
  const stats = await fs.stat(target);
  console.log(`Saved ${filename} (${(stats.size / 1024).toFixed(1)} KB, ${rewound.features?.length ?? 0} features)`);
}

async function saveMunicipalitiesMetadata(ufSigla) {
  const url = `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${ufSigla}/municipios`;
  const list = await fetchJsonWithRetry(url);
  const compact = Array.isArray(list)
    ? list.map((item) => ({
        id: item.id,
        nome: item.nome,
        microrregiao: item.microrregiao
          ? {
              nome: item.microrregiao.nome,
              mesorregiao: item.microrregiao.mesorregiao
                ? { nome: item.microrregiao.mesorregiao.nome }
                : undefined,
            }
          : undefined,
      }))
    : [];
  const filename = `municipios-${ufSigla}.json`;
  const target = path.join(OUT_DIR, filename);
  await fs.writeFile(target, JSON.stringify(compact), 'utf8');
  const stats = await fs.stat(target);
  console.log(`Saved ${filename} (${(stats.size / 1024).toFixed(1)} KB, ${compact.length} municipalities)`);
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  // 1. National levels (27 UFs and 5 Macroregions)
  await saveRewoundGeoJson(
    'br-ufs.json',
    'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=UF&formato=application/vnd.geo+json&qualidade=minima'
  );
  await sleep(DELAY_MS);

  await saveRewoundGeoJson(
    'br-regioes.json',
    'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=regiao&formato=application/vnd.geo+json&qualidade=minima'
  );
  await sleep(DELAY_MS);

  // 2. All 5 macroregion state maps
  for (const sigla of MACROREGIONS) {
    await saveRewoundGeoJson(
      `regiao-${sigla}.json`,
      `https://servicodados.ibge.gov.br/api/v3/malhas/regioes/${sigla}?intrarregiao=UF&formato=application/vnd.geo+json&qualidade=minima`
    );
    await sleep(DELAY_MS);
  }

  // 3. All 27 state municipality GeoJSON maps + locality metadata
  for (const uf of UF_SIGLAS) {
    await saveRewoundGeoJson(
      `uf-${uf}.json`,
      `https://servicodados.ibge.gov.br/api/v3/malhas/estados/${uf}?intrarregiao=municipio&formato=application/vnd.geo+json&qualidade=minima`
    );
    await sleep(DELAY_MS);

    await saveMunicipalitiesMetadata(uf);
    await sleep(DELAY_MS);
  }

  console.log('All IBGE GeoJSON and municipality metadata files downloaded and pre-rewound successfully.');
}

main().catch((err) => {
  console.error('Download failed:', err);
  process.exit(1);
});
