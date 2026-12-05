import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { HYDRO_THEME } from '../themeConfig';
import { MeterReading, PropertyMeter, RateConfig } from '../types/hydro';
import {
  calculateEstimatedBill,
  formatCurrency,
  getLatestMeterValue,
} from '../utils/calculations';

interface RecordReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  properties: PropertyMeter[];
  readings: MeterReading[];
  rateConfig: RateConfig;
  onSaveReading: (reading: Omit<MeterReading, 'id' | 'recordedAt'>) => void;
  preselectedPropertyId?: string;
}

export function RecordReadingModal({
  isOpen,
  onClose,
  properties,
  readings,
  rateConfig,
  onSaveReading,
  preselectedPropertyId,
}: RecordReadingModalProps) {
  const [propertyId, setPropertyId] = useState<string>(
    preselectedPropertyId ?? properties[0]?.id ?? ''
  );
  const [billingMonth, setBillingMonth] = useState<string>('2026-11');
  const [currentReadingStr, setCurrentReadingStr] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      const targetId = preselectedPropertyId ?? properties[0]?.id ?? '';
      setPropertyId(targetId);
      setErrorMsg('');
      setNotes('');
      const targetProp = properties.find((p) => p.id === targetId);
      if (targetProp) {
        const latest = getLatestMeterValue(targetProp, readings);
        setCurrentReadingStr(String(latest + 18));
      } else {
        setCurrentReadingStr('');
      }
    }
  }, [isOpen, preselectedPropertyId, properties, readings]);

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === propertyId),
    [properties, propertyId]
  );

  const previousReading = useMemo(() => {
    if (!selectedProperty) return 0;
    return getLatestMeterValue(selectedProperty, readings);
  }, [selectedProperty, readings]);

  const historicalAverage = useMemo(() => {
    if (!selectedProperty) return 0;
    const propReadings = readings.filter((r) => r.propertyId === selectedProperty.id);
    if (propReadings.length === 0) return 0;
    const total = propReadings.reduce(
      (sum, r) => sum + Math.max(0, r.currentReading - r.previousReading),
      0
    );
    return total / propReadings.length;
  }, [selectedProperty, readings]);

  const parsedCurrent = Number(currentReadingStr);
  const isValidNumber = currentReadingStr.trim() !== '' && !Number.isNaN(parsedCurrent);
  const consumption = isValidNumber ? parsedCurrent - previousReading : 0;

  const billPreview = useMemo(
    () => calculateEstimatedBill(Math.max(0, consumption), rateConfig),
    [consumption, rateConfig]
  );

  const percentDeviation =
    historicalAverage > 0 && consumption >= 0
      ? ((consumption - historicalAverage) / historicalAverage) * 100
      : 0;

  const isPredictedAnomaly =
    historicalAverage > 0 &&
    consumption > 0 &&
    percentDeviation >= rateConfig.anomalyThresholdPercent;

  if (!isOpen) return null;

  const handlePropertyChange = (nextId: string) => {
    setPropertyId(nextId);
    setErrorMsg('');
    const prop = properties.find((p) => p.id === nextId);
    if (prop) {
      const latest = getLatestMeterValue(prop, readings);
      setCurrentReadingStr(String(latest + 18));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProperty) {
      setErrorMsg('Please register a property and water meter first.');
      return;
    }
    if (!isValidNumber) {
      setErrorMsg('Please enter a valid numeric current meter reading.');
      return;
    }
    if (parsedCurrent < previousReading) {
      setErrorMsg(
        `Current reading (${parsedCurrent} m³) cannot be lower than previous reading (${previousReading} m³).`
      );
      return;
    }

    onSaveReading({
      propertyId: selectedProperty.id,
      billingMonth,
      previousReading,
      currentReading: parsedCurrent,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020917]/80 backdrop-blur-sm p-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-reading-title"
    >
      <div className={`${HYDRO_THEME.surfaces.panelElevated} w-full max-w-md max-h-[92vh] overflow-y-auto p-5 shadow-2xl`}>
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h2 id="record-reading-title" className="hydro-title-gradient text-xl font-bold">
              Record Monthly Reading
            </h2>
            <p className={HYDRO_THEME.typography.metaText}>
              Consumption is calculated automatically as Current Reading minus Previous Reading.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#9ec2eb] hover:bg-sky-400/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="reading-property" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
              Property &amp; Water Meter
            </label>
            <select
              id="reading-property"
              value={propertyId}
              onChange={(e) => handlePropertyChange(e.target.value)}
              className={HYDRO_THEME.surfaces.input}
            >
              {properties.map((prop) => (
                <option key={prop.id} value={prop.id}>
                  {prop.propertyName} ({prop.meterSerial})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reading-month" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Billing Month
              </label>
              <input
                id="reading-month"
                type="month"
                required
                value={billingMonth}
                onChange={(e) => setBillingMonth(e.target.value)}
                className={HYDRO_THEME.surfaces.input}
              />
            </div>

            <div>
              <label htmlFor="reading-current" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Current Meter Reading (m³)
              </label>
              <input
                id="reading-current"
                type="number"
                step="0.01"
                required
                value={currentReadingStr}
                onChange={(e) => {
                  setCurrentReadingStr(e.target.value);
                  setErrorMsg('');
                }}
                className={`${HYDRO_THEME.surfaces.input} hydro-tabular`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="reading-notes" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
              Inspection Notes (Optional)
            </label>
            <input
              id="reading-notes"
              type="text"
              placeholder="e.g. Checked garden valve or routine monthly read"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={HYDRO_THEME.surfaces.input}
            />
          </div>

          {/* calculation preview */}
          <div className="rounded-xl bg-[#05132b] border border-sky-400/20 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#9ec2eb]">
              <span>Calculation Preview</span>
              <span className="hydro-tabular">
                {isValidNumber ? `${parsedCurrent} − ${previousReading}` : `— − ${previousReading}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1 border-t border-sky-400/15">
              <div>
                <p className="text-xs text-[#7fa4d1]">Calculated Consumption</p>
                <p className="hydro-tabular text-lg font-semibold text-sky-300 mt-0.5">
                  {isValidNumber && consumption >= 0 ? `${consumption.toFixed(2)} m³` : '—'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#7fa4d1]">Estimated Water Bill</p>
                <p className="hydro-tabular text-lg font-semibold text-[#eaf3ff] mt-0.5">
                  {isValidNumber && consumption >= 0
                    ? formatCurrency(billPreview.estimatedBill, rateConfig.currencySymbol)
                    : '—'}
                </p>
              </div>
            </div>

            {isValidNumber && consumption >= 0 && historicalAverage > 0 && (
              <div
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${
                  isPredictedAnomaly
                    ? 'bg-amber-500/15 text-amber-200 border border-amber-400/30'
                    : 'bg-sky-500/10 text-sky-200 border border-sky-400/20'
                }`}
              >
                {isPredictedAnomaly ? (
                  <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
                )}
                <span>
                  {isPredictedAnomaly
                    ? `Unusually high usage detected: +${percentDeviation.toFixed(1)}% above ${historicalAverage.toFixed(1)} m³ meter average.`
                    : `Within normal range (${percentDeviation >= 0 ? '+' : ''}${percentDeviation.toFixed(1)}% vs ${historicalAverage.toFixed(1)} m³ average).`}
                </span>
              </div>
            )}
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-rose-500/15 border border-rose-400/30 px-3 py-2 text-xs text-rose-200">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button type="button" onClick={onClose} className={HYDRO_THEME.buttons.secondary}>
              Cancel
            </button>
            <button type="submit" className={HYDRO_THEME.buttons.primary}>
              Save Reading
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
