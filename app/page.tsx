'use client';

import React, { useCallback, useState } from 'react';
import { motion } from 'motion/react';
import AlertCenter, { AlertCategoryFilter } from '@/components/AlertCenter';
import BrazilMap from '@/components/BrazilMap';
import ExecutiveReportModal from '@/components/ExecutiveReportModal';
import HeaderBar from '@/components/HeaderBar';
import NewsTicker from '@/components/NewsTicker';
import RightDrawer from '@/components/RightDrawer';
import Sidebar from '@/components/Sidebar';
import StatisticalLab, {
  DistFilter,
  StatVarX,
  StatVarY,
} from '@/components/StatisticalLab';
import { MACRO_REGIONS, STATES_BY_CODE } from '@/data/mockData';
import {
  CropYear,
  DrawerTabId,
  GeoSelection,
  MacroRegionCode,
  MunicipalityMetrics,
  ViewId,
} from '@/types/datavision';

const INITIAL_SELECTION: GeoSelection = {
  level: 'country',
  regionCode: null,
  regionName: null,
  stateCode: null,
  stateSigla: null,
  stateName: null,
  municipalityCode: null,
  municipalityName: null,
};

export default function DataVisionPage() {
  const [activeView, setActiveView] = useState<ViewId>('panorama');
  const [activeTab, setActiveTab] = useState<DrawerTabId>('clima');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [cropYear, setCropYear] = useState<CropYear>('2026');

  const [selection, setSelection] = useState<GeoSelection>(INITIAL_SELECTION);
  const [selectedMunicipality, setSelectedMunicipality] =
    useState<MunicipalityMetrics | null>(null);

  // Statistical Lab controls
  const [statVarX, setStatVarX] = useState<StatVarX>('precipitacao');
  const [statVarY, setStatVarY] = useState<StatVarY>('rendimento');
  const [distFilter, setDistFilter] = useState<DistFilter>('todas');

  // Alert Center filter
  const [alertFilter, setAlertFilter] = useState<AlertCategoryFilter>('todos');

  const handleResetToCountry = useCallback(() => {
    setSelection(INITIAL_SELECTION);
    setSelectedMunicipality(null);
  }, []);

  const handleBackToRegion = useCallback(() => {
    setSelectedMunicipality(null);
    setSelection((prev) => ({
      ...prev,
      level: prev.regionCode ? 'region' : 'country',
      stateCode: null,
      stateSigla: null,
      stateName: null,
      municipalityCode: null,
      municipalityName: null,
    }));
  }, []);

  const handleClearMunicipality = useCallback(() => {
    setSelectedMunicipality(null);
    setSelection((prev) => ({
      ...prev,
      municipalityCode: null,
      municipalityName: null,
    }));
  }, []);

  const handleSelectRegion = useCallback(
    (regionCode: MacroRegionCode | null, drillDown = false) => {
      setSelectedMunicipality(null);
      if (!regionCode) {
        handleResetToCountry();
        return;
      }
      const macro = MACRO_REGIONS[regionCode];
      setSelection({
        level: drillDown ? 'region' : 'country',
        regionCode,
        regionName: macro.name,
        stateCode: null,
        stateSigla: null,
        stateName: null,
        municipalityCode: null,
        municipalityName: null,
      });
    },
    [handleResetToCountry]
  );

  const handleSelectState = useCallback((stateCode: string | null, drillDown = false) => {
    setSelectedMunicipality(null);
    if (!stateCode) {
      setSelection((prev) => ({
        ...prev,
        level: prev.level === 'country' ? 'country' : prev.regionCode ? 'region' : 'country',
        regionCode: prev.level === 'country' ? null : prev.regionCode,
        regionName: prev.level === 'country' ? null : prev.regionName,
        stateCode: null,
        stateSigla: null,
        stateName: null,
        municipalityCode: null,
        municipalityName: null,
      }));
      return;
    }
    const uf = STATES_BY_CODE[stateCode];
    if (!uf) return;
    const macro = MACRO_REGIONS[uf.regionCode];
    setSelection((prev) => ({
      level: drillDown ? 'state' : prev.level === 'country' ? 'country' : 'region',
      regionCode: uf.regionCode,
      regionName: macro.name,
      stateCode: uf.code,
      stateSigla: uf.sigla,
      stateName: uf.name,
      municipalityCode: null,
      municipalityName: null,
    }));
  }, []);

  const handleSelectMunicipality = useCallback((muni: MunicipalityMetrics | null) => {
    setSelectedMunicipality(muni);
    if (!muni) {
      setSelection((prev) => ({
        ...prev,
        municipalityCode: null,
        municipalityName: null,
      }));
      return;
    }
    setSelection((prev) => ({
      ...prev,
      municipalityCode: muni.codarea,
      municipalityName: muni.name,
    }));
  }, []);

  const handleSelectView = useCallback(
    (view: ViewId) => {
      setActiveView(view);
      if (view === 'panorama' || view === 'drilldown') {
        handleResetToCountry();
      }
    },
    [handleResetToCountry]
  );

  const isMapView = activeView === 'panorama' || activeView === 'drilldown';

  return (
    <div className="min-h-screen flex flex-col bg-canvas-bg">
      <HeaderBar
        activeView={activeView}
        selection={selection}
        onNavigateView={handleSelectView}
        onResetToCountry={handleResetToCountry}
        onBackToRegion={handleBackToRegion}
        onClearMunicipality={handleClearMunicipality}
      />

      <NewsTicker />

      <div className="flex-1 flex min-w-0">
        <Sidebar
          activeView={activeView}
          onSelectView={handleSelectView}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          cropYear={cropYear}
          onCropYearChange={setCropYear}
        />

        {isMapView && (
          <motion.main
            key={activeView}
            initial={{ opacity: 0.92 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="flex-1 p-4 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4 items-stretch min-w-0"
          >
            <BrazilMap
              mapMode={activeView}
              activeTab={activeTab}
              selection={selection}
              cropYear={cropYear}
              onSelectRegion={handleSelectRegion}
              onSelectState={handleSelectState}
              onSelectMunicipality={handleSelectMunicipality}
              onResetToCountry={handleResetToCountry}
              onBackToRegion={handleBackToRegion}
            />

            <RightDrawer
              activeTab={activeTab}
              onTabChange={setActiveTab}
              selection={selection}
              selectedMunicipality={selectedMunicipality}
              cropYear={cropYear}
              onDrillDownRegion={(code) => handleSelectRegion(code, true)}
              onDrillDownState={(code) => handleSelectState(code, true)}
            />
          </motion.main>
        )}

        {activeView === 'laboratorio' && (
          <StatisticalLab
            varX={statVarX}
            varY={statVarY}
            distFilter={distFilter}
            onVarXChange={setStatVarX}
            onVarYChange={setStatVarY}
            onDistFilterChange={setDistFilter}
          />
        )}

        {activeView === 'alertas' && (
          <AlertCenter
            activeFilter={alertFilter}
            onFilterChange={setAlertFilter}
            onOpenReportModal={() => setReportModalOpen(true)}
          />
        )}
      </div>

      <ExecutiveReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        selection={selection}
        selectedMunicipality={selectedMunicipality}
        cropYear={cropYear}
      />
    </div>
  );
}
