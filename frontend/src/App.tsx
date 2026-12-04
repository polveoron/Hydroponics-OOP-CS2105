import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { PropertiesView } from './components/PropertiesView';
import { RatesView } from './components/RatesView';
import { RecordReadingModal } from './components/RecordReadingModal';
import { ReportsView } from './components/ReportsView';
import { DEFAULT_RATE_CONFIG } from './data/initialData';
import { HYDRO_THEME } from './themeConfig';
import {
  ActiveTab,
  ComputedReadingReport,
  MeterReading,
  PropertyMeter,
  RateConfig,
} from './types/hydro';

async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as { error?: string };
      if (errBody.error) message = errBody.error;
    } catch {
      // Keep generic HTTP status message
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [properties, setProperties] = useState<PropertyMeter[]>([]);
  const [readings, setReadings] = useState<MeterReading[]>([]);
  const [rateConfig, setRateConfig] = useState<RateConfig>(DEFAULT_RATE_CONFIG);
  const [computedReports, setComputedReports] = useState<ComputedReadingReport[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [modalPropertyId, setModalPropertyId] = useState<string | undefined>(undefined);

  const loadAllFromBackend = useCallback(async () => {
    try {
      setApiError(null);
      const [propsData, readingsData, ratesData, reportsData] = await Promise.all([
        apiRequest<PropertyMeter[]>('/api/properties'),
        apiRequest<MeterReading[]>('/api/readings'),
        apiRequest<RateConfig>('/api/rates'),
        apiRequest<ComputedReadingReport[]>('/api/reports'),
      ]);

      setProperties(propsData);
      setReadings(readingsData);
      setRateConfig(ratesData);
      setComputedReports(reportsData);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to Java backend.';
      setApiError(
        `Backend connection error: ${msg}. Make sure the Java backend is running on port 8080 (backend\\run.bat).`
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllFromBackend();
  }, [loadAllFromBackend]);

  const handleOpenRecordModal = (propertyId?: string) => {
    setModalPropertyId(propertyId);
    setIsRecordModalOpen(true);
  };

  const handleSaveReading = async (newReading: Omit<MeterReading, 'id' | 'recordedAt'>) => {
    try {
      setApiError(null);
      await apiRequest<MeterReading>('/api/readings', {
        method: 'POST',
        body: JSON.stringify(newReading),
      });
      await loadAllFromBackend();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to save reading.');
    }
  };

  const handleAddProperty = async (newProperty: Omit<PropertyMeter, 'id' | 'createdAt'>) => {
    try {
      setApiError(null);
      await apiRequest<PropertyMeter>('/api/properties', {
        method: 'POST',
        body: JSON.stringify(newProperty),
      });
      await loadAllFromBackend();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to register property.');
    }
  };

  const handleDeleteProperty = async (propertyId: string) => {
    try {
      setApiError(null);
      await apiRequest<void>(`/api/properties/${encodeURIComponent(propertyId)}`, {
        method: 'DELETE',
      });
      await loadAllFromBackend();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to delete property.');
    }
  };

  const handleDeleteReading = async (readingId: string) => {
    try {
      setApiError(null);
      await apiRequest<void>(`/api/readings/${encodeURIComponent(readingId)}`, {
        method: 'DELETE',
      });
      await loadAllFromBackend();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to delete reading.');
    }
  };

  const handleUpdateRates = async (nextConfig: RateConfig) => {
    try {
      setApiError(null);
      await apiRequest<RateConfig>('/api/rates', {
        method: 'PUT',
        body: JSON.stringify(nextConfig),
      });
      await loadAllFromBackend();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to update rate configuration.');
    }
  };

  const handleResetAllData = async () => {
    try {
      setApiError(null);
      await apiRequest<{ status: string }>('/api/reset', { method: 'POST' });
      await loadAllFromBackend();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to reset demo dataset.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col text-[#eaf3ff]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenRecordModal={() => handleOpenRecordModal()}
      />

      <main className={`${HYDRO_THEME.layout.container} flex-1 py-8`}>
        {apiError && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            <span>{apiError}</span>
            <button
              type="button"
              onClick={() => void loadAllFromBackend()}
              className={HYDRO_THEME.buttons.secondary}
            >
              Retry Connection
            </button>
          </div>
        )}

        {isLoading ? (
          <div className={`${HYDRO_THEME.surfaces.panel} p-10 text-center text-sm text-[#9ec2eb]`}>
            Loading Hydro-Analysis data from Java backend...
          </div>
        ) : (
          <>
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
                onUpdateRates={handleUpdateRates}
                onResetAllData={handleResetAllData}
              />
            )}
          </>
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