import { CheckCircle2, RotateCcw } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { DEFAULT_RATE_CONFIG } from '../data/initialData';
import { HYDRO_THEME } from '../themeConfig';
import { RateConfig } from '../types/hydro';
import { calculateEstimatedBill, formatCurrency } from '../utils/calculations';

interface RatesViewProps {
  rateConfig: RateConfig;
  onUpdateRates: (nextConfig: RateConfig) => void;
  onResetAllData: () => void;
}

export function RatesView({ rateConfig, onUpdateRates, onResetAllData }: RatesViewProps) {
  const [formState, setFormState] = useState<RateConfig>(rateConfig);
  const [sampleUsage, setSampleUsage] = useState<number>(32);
  const [savedNotice, setSavedNotice] = useState(false);
  useEffect(() => {
  setFormState(rateConfig);
  }, [rateConfig]);

  const preview = calculateEstimatedBill(sampleUsage, formState);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onUpdateRates(formState);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleRestoreDefaults = () => {
    setFormState(DEFAULT_RATE_CONFIG);
    onUpdateRates(DEFAULT_RATE_CONFIG);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className={HYDRO_THEME.layout.sectionGap}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className={HYDRO_THEME.typography.sectionTitle}>
            Water Rate &amp; Anomaly Settings
          </h1>
          <p className={`${HYDRO_THEME.typography.subtitle} mt-1`}>
            Configure unit water tariffs, tiered usage thresholds, service charges, and unusual
            spike sensitivity.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className={`${HYDRO_THEME.surfaces.panel} p-6 lg:col-span-7 space-y-5`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rate-currency" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Currency Symbol
              </label>
              <input
                id="rate-currency"
                type="text"
                maxLength={4}
                required
                value={formState.currencySymbol}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, currencySymbol: e.target.value || '₱' }))
                }
                className={HYDRO_THEME.surfaces.input}
              />
            </div>

            <div>
              <label htmlFor="rate-service" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Fixed Monthly Service Fee
              </label>
              <input
                id="rate-service"
                type="number"
                step="0.01"
                min="0"
                required
                value={formState.monthlyServiceFee}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    monthlyServiceFee: Math.max(0, Number(e.target.value)),
                  }))
                }
                className={`${HYDRO_THEME.surfaces.input} hydro-tabular`}
              />
            </div>

            <div>
              <label htmlFor="rate-base" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Tier 1 Base Rate (per m³)
              </label>
              <input
                id="rate-base"
                type="number"
                step="0.01"
                min="0"
                required
                value={formState.baseRatePerCubicMeter}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    baseRatePerCubicMeter: Math.max(0, Number(e.target.value)),
                  }))
                }
                className={`${HYDRO_THEME.surfaces.input} hydro-tabular`}
              />
            </div>

            <div>
              <label htmlFor="rate-threshold" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Tier 2 Volume Threshold (m³)
              </label>
              <input
                id="rate-threshold"
                type="number"
                step="1"
                min="1"
                required
                value={formState.tierThresholdCubicMeters}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    tierThresholdCubicMeters: Math.max(1, Number(e.target.value)),
                  }))
                }
                className={`${HYDRO_THEME.surfaces.input} hydro-tabular`}
              />
            </div>

            <div>
              <label htmlFor="rate-tier2" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Tier 2 High-Usage Rate (per m³)
              </label>
              <input
                id="rate-tier2"
                type="number"
                step="0.01"
                min="0"
                required
                value={formState.tierTwoRatePerCubicMeter}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    tierTwoRatePerCubicMeter: Math.max(0, Number(e.target.value)),
                  }))
                }
                className={`${HYDRO_THEME.surfaces.input} hydro-tabular`}
              />
            </div>

            <div>
              <label htmlFor="rate-anomaly" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Anomaly Spike Alert (% above avg)
              </label>
              <input
                id="rate-anomaly"
                type="number"
                step="1"
                min="5"
                max="300"
                required
                value={formState.anomalyThresholdPercent}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    anomalyThresholdPercent: Math.max(5, Number(e.target.value)),
                  }))
                }
                className={`${HYDRO_THEME.surfaces.input} hydro-tabular`}
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/15">
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className={HYDRO_THEME.buttons.ghost}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restore Default Rates</span>
            </button>

            <div className="flex items-center gap-3">
              {savedNotice && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Saved
                </span>
              )}
              <button type="submit" className={HYDRO_THEME.buttons.primary}>
                Apply Rate Configuration
              </button>
            </div>
          </div>
        </form>

        {/* Live Bill Simulator & Sample Data Reset */}
        <div className="lg:col-span-5 space-y-6">
          <section className={`${HYDRO_THEME.surfaces.panelElevated} p-6 space-y-4`}>
            <h2 className={HYDRO_THEME.typography.cardTitle}>Bill Calculation Simulator</h2>
            <div>
              <div className="flex items-center justify-between text-xs text-[#a5c4e8] mb-2">
                <label htmlFor="sim-usage">Test Monthly Consumption</label>
                <span className="hydro-tabular font-semibold text-sky-300">{sampleUsage} m³</span>
              </div>
              <input
                id="sim-usage"
                type="range"
                min="0"
                max="120"
                value={sampleUsage}
                onChange={(e) => setSampleUsage(Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div className="space-y-2 border-t border-sky-400/15 pt-3 text-sm">
              <div className="flex justify-between text-[#a5c4e8]">
                <span>Tier 1 Charge (up to {formState.tierThresholdCubicMeters} m³)</span>
                <span className="hydro-tabular">
                  {formatCurrency(preview.baseCharge, formState.currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between text-[#a5c4e8]">
                <span>Tier 2 Overage Charge</span>
                <span className="hydro-tabular">
                  {formatCurrency(preview.tierTwoCharge, formState.currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between text-[#a5c4e8]">
                <span>Monthly Service Fee</span>
                <span className="hydro-tabular">
                  {formatCurrency(preview.serviceFee, formState.currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-sky-400/15 font-semibold text-[#eaf3ff]">
                <span>Estimated Total Bill</span>
                <span className="hydro-tabular text-sky-300 text-lg">
                  {formatCurrency(preview.estimatedBill, formState.currencySymbol)}
                </span>
              </div>
            </div>
          </section>

          <section className={`${HYDRO_THEME.surfaces.panel} p-6 space-y-3`}>
            <h2 className={HYDRO_THEME.typography.cardTitle}>Demo Workspace Data</h2>
            <p className="text-xs text-[#9ec2eb] leading-relaxed">
              Your registered properties, meter readings, and rate configuration are automatically
              saved in your browser. Reset anytime to restore the original sample dataset.
            </p>
            <button
              type="button"
              onClick={onResetAllData}
              className={HYDRO_THEME.buttons.secondary}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Sample Dataset</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
