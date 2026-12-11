import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMapHeaderInfo,
  getMapLegendInfo,
  getTabChoroplethColor,
  getTerritoryMetrics,
} from './geoMetrics';

test('getMapHeaderInfo generates correct dynamic title, badge, and scope suffix across contexts and tabs', () => {
  const pClima = getMapHeaderInfo('panorama', 'country', null, 'clima');
  assert.equal(pClima.title, 'Panorama Climático Nacional');
  assert.equal(pClima.badge, 'INMET / INPE / CEMADEN');

  const dSeca = getMapHeaderInfo('drilldown', 'country', null, 'seca');
  assert.equal(dSeca.title, 'Monitoramento Hídrico & Seca por Macrorregiões');
  assert.equal(dSeca.badge, 'ANA SAR / MONITOR DE SECAS');

  const rSafra = getMapHeaderInfo('drilldown', 'region', 'Nordeste', 'safra');
  assert.equal(rSafra.title, 'Zoneamento ZARC & Safra — Região Nordeste');
  assert.equal(rSafra.badge, 'IBGE PAM / MAPA ZARC');

  const sPrev = getMapHeaderInfo('panorama', 'state', 'Paraíba', 'previsoes', 223);
  assert.equal(sPrev.title, 'Projeção Climática (90 Dias) — Paraíba (Municípios)');
  assert.equal(sPrev.badge, 'INPE / MODELOS ENSO');
  assert.match(sPrev.subtitle, /Paraíba/);
});

test('getTerritoryMetrics is deterministic and geographically coherent', () => {
  const sousaA = getTerritoryMetrics('2516201', 'Sousa', '2', '2026');
  const sousaB = getTerritoryMetrics('2516201', 'Sousa', '2', '2026');
  assert.deepEqual(sousaA, sousaB);

  const patos = getTerritoryMetrics('2510808', 'Patos', '2', '2026');
  assert.notEqual(sousaA.precipMm, patos.precipMm);

  // Nordeste Semiárido constraints: lower rainfall, 25-55% reservoir, drought risk, NE crops
  assert.ok(sousaA.reservoirPct >= 25 && sousaA.reservoirPct <= 55, `Expected NE reservoir in 25-55%, got ${sousaA.reservoirPct}`);
  assert.ok(sousaA.spiIndex < 0, `Expected negative SPI in Semiárido, got ${sousaA.spiIndex}`);
  assert.match(sousaA.mainCultures, /Milho/);
  assert.match(sousaA.mainCultures, /Feijão/);

  // Sul constraints: higher rainfall, flood alerts / excess moisture (blue scale in Seca & Alagamento)
  const lajeado = getTerritoryMetrics('4311403', 'Lajeado', '4', '2026');
  assert.ok(lajeado.precipMm >= 140, `Expected high rainfall in Sul, got ${lajeado.precipMm}`);
  assert.ok(lajeado.floodRiskPct >= 45, `Expected high flood risk in Sul, got ${lajeado.floodRiskPct}`);
  assert.match(lajeado.mainCultures, /Soja/);
  assert.match(lajeado.mainCultures, /Arroz/);

  const sulHydricColor = getTabChoroplethColor(lajeado, 'seca');
  assert.ok(sulHydricColor === '#1D4ED8' || sulHydricColor === '#0284C7', `Expected blue flood scale in Sul, got ${sulHydricColor}`);

  const neHydricColor = getTabChoroplethColor(sousaA, 'seca');
  assert.ok(neHydricColor === '#991B1B' || neHydricColor === '#EF4444', `Expected red drought scale in NE, got ${neHydricColor}`);
});

test('getTabChoroplethColor and getMapLegendInfo align across all 4 right-hand tabs', () => {
  const mt = getTerritoryMetrics('51', 'Mato Grosso', '5', '2026');
  assert.ok([20, 30, 40].includes(mt.zarcRiskTier));

  const zarcColor = getTabChoroplethColor(mt, 'safra');
  assert.ok(['#22C55E', '#F59E0B', '#EF4444'].includes(zarcColor));

  const legendClima = getMapLegendInfo('clima', '2026');
  const legendSeca = getMapLegendInfo('seca', '2026');
  const legendSafra = getMapLegendInfo('safra', '2026');
  const legendPrev = getMapLegendInfo('previsoes', '2026');

  assert.equal(legendSafra.items.length, 3);
  assert.ok(legendSeca.items.some((i) => i.color === '#1D4ED8'));
  assert.ok(legendSeca.items.some((i) => i.color === '#991B1B'));
  assert.ok(legendClima.items.length >= 4);
  assert.ok(legendPrev.items.length >= 4);
});
