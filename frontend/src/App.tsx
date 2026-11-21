import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { PropertiesView } from './components/PropertiesView';
import { RatesView } from './components/RatesView';
import { RecordReadingModal } from './components/RecordReadingModal';
import { ReportsView } from './components/ReportsView';
import {
  DEFAULT_RATE_CONFIG,
  INITIAL_PROPERTIES,
  INITIAL_READINGS,
} from './data/initialData';
import { HYDRO_THEME } from './themeConfig';
import { ActiveTab, MeterReading, PropertyMeter, RateConfig } from './types/hydro';
import { buildComputedReports } from './utils/calculations';

const STORAGE_KEYS = {
  properties: 'hydro_analysis_properties_v1',
  readings: 'hydro_analysis_readings_v1',
  rates: 'hydro_analysis_rates_v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [properties, setProperties] = useState<PropertyMeter[]>(() =>
    loadStored(STORAGE_KEYS.properties, INITIAL_PROPERTIES)
  );
  const [readings, setReadings] = useState<MeterReading[]>(() =>
    loadStored(STORAGE_KEYS.readings, INITIAL_READINGS)
  );
  const [rateConfig, setRateConfig] = useState<RateConfig>(() =>
    loadStored(STORAGE_KEYS.rates, DEFAULT_RATE_CONFIG)
  );

  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [modalPropertyId, setModalPropertyId] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.properties, JSON.stringify(properties));
    } catch {
  
    }
  }, [properties]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.readings, JSON.stringify(readings));
    } catch {
  
    }
  }, [readings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.rates, JSON.stringify(rateConfig));
    } catch {
  
    }
  }, [rateConfig]);

  const computedReports = useMemo(
    () => buildComputedReports(properties, readings, rateConfig),
    [properties, readings, rateConfig]
  );

  const handleOpenRecordModal = (propertyId?: string) => {
    setModalPropertyId(propertyId);
    setIsRecordModalOpen(true);
  };

  const handleSaveReading = (newReading: Omit<MeterReading, 'id' | 'recordedAt'>) => {
    const entry: MeterReading = {
      ...newReading,
      id: `rd-${Date.now()}`,
      recordedAt: new Date().toISOString(),
    };
    setReadings((prev) => [entry, ...prev]);
  };

  const handleAddProperty = (newProperty: Omit<PropertyMeter, 'id' | 'createdAt'>) => {
    const entry: PropertyMeter = {
      ...newProperty,
      id: `prop-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setProperties((prev) => [entry, ...prev]);
  };

  const handleDeleteProperty = (propertyId: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== propertyId));
    setReadings((prev) => prev.filter((r) => r.propertyId !== propertyId));
  };

  const handleDeleteReading = (readingId: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== readingId));
  };

  const handleResetAllData = () => {
    setProperties(INITIAL_PROPERTIES);
    setReadings(INITIAL_READINGS);
    setRateConfig(DEFAULT_RATE_CONFIG);
  };

  return (
    <div className="min-h-screen flex flex-col text-[#eaf3ff]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenRecordModal={() => handleOpenRecordModal()}
      />

      <main className={`${HYDRO_THEME.layout.container} flex-1 py-8`}>
        {activeTab === 'overview' && (
          <OverviewView
            properties={properties}
            reports={computedReports}
            rateConfig={rateConfig}
            onNavigateTab={setActiveTab}
            onOpenRecordModal={handleOpenRecordModal}
          />
        )}

        {activeTab === 'properties' && (
          <PropertiesView
            properties={properties}
            readings={readings}
            reports={computedReports}
            rateConfig={rateConfig}
            onAddProperty={handleAddProperty}
            onDeleteProperty={handleDeleteProperty}
            onOpenRecordModal={handleOpenRecordModal}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            reports={computedReports}
            properties={properties}
            rateConfig={rateConfig}
            onDeleteReading={handleDeleteReading}
          />
        )}

        {activeTab === 'rates' && (
          <RatesView
            rateConfig={rateConfig}
            onUpdateRates={setRateConfig}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>

      <footer className="border-t border-sky-400/15 py-6 mt-8">
        <div
          className={`${HYDRO_THEME.layout.container} flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7fa4d1]`}
        >
          <span>Hydro-Analysis · Water Consumption &amp; Billing Monitor</span>
          <span>
            Built for Household Owners · Apartment Administrators · Property Managers · Small
            Businesses · Water Providers
          </span>
        </div>
      </footer>

      <RecordReadingModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        properties={properties}
        readings={readings}
        rateConfig={rateConfig}
        onSaveReading={handleSaveReading}
        preselectedPropertyId={modalPropertyId}
      />
    </div>
  );
}
