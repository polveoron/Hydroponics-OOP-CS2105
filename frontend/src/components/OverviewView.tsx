import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Gauge,
  Receipt,
  ShieldAlert,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { HYDRO_THEME } from '../themeConfig';
import {
  ActiveTab,
  BENEFICIARY_ROLES,
  BeneficiaryRole,
  ComputedReadingReport,
  PropertyMeter,
  RateConfig,
} from '../types/hydro';
import { formatBillingMonth, formatCurrency } from '../utils/calculations';
import { ConsumptionChart } from './Consumptionchart';

interface OverviewViewProps {
  properties: PropertyMeter[];
  reports: ComputedReadingReport[];
  rateConfig: RateConfig;
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenRecordModal: (propertyId?: string) => void;
}


export function OverviewView({
  properties,
  reports,
  rateConfig,
  onNavigateTab,
  onOpenRecordModal,
}: OverviewViewProps) {
  const [roleFilter, setRoleFilter] = useState<BeneficiaryRole | 'All'>('All');

  const filteredProperties = useMemo(() => {
    if (roleFilter === 'All') return properties;
    return properties.filter((p) => p.roleCategory === roleFilter);
  }, [properties, roleFilter]);

  const filteredReports = useMemo(() => {
    if (roleFilter === 'All') return reports;
    return reports.filter((r) => r.property.roleCategory === roleFilter);
  }, [reports, roleFilter]);

  const kpis = useMemo(() => {
    const totalConsumption = filteredReports.reduce((sum, r) => sum + r.consumption, 0);
    const totalEstimatedBill = filteredReports.reduce((sum, r) => sum + r.estimatedBill, 0);
    const unusualAlerts = filteredReports.filter((r) => r.isUnusualHigh);
    return {
      totalConsumption,
      totalEstimatedBill,
      meterCount: filteredProperties.length,
      alertCount: unusualAlerts.length,
      unusualAlerts,
    };
  }, [filteredReports, filteredProperties]);

  const recentReports = filteredReports.slice(0, 6);

  return (
    <div className={HYDRO_THEME.layout.sectionGap}>
      <section className="relative overflow-hidden rounded-2xl border border-sky-400/20 bg-gradient-to-br from-[#061838] via-[#041129] to-[#082047] px-6 py-8 sm:px-8 sm:py-10">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <h1 className={HYDRO_THEME.typography.heroTitle}>Hydro-Analysis</h1>
            <p className={HYDRO_THEME.typography.subtitle}>
              Monitor water consumption across registered properties, calculate estimated monthly
              bills from meter readings, and identify unusual increases in water usage early.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenRecordModal()}
              className={HYDRO_THEME.buttons.primary}
            >
              <span>Log Monthly Reading</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('properties')}
              className={HYDRO_THEME.buttons.secondary}
            >
              Manage Properties
            </button>
          </div>
        </div>

        {/* beneficiary role filter */}
        <div className="relative mt-7 pt-5 border-t border-sky-400/15 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#7fa4d1] mr-2">View by user group:</span>
          <button
            type="button"
            onClick={() => setRoleFilter('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              roleFilter === 'All'
                ? 'bg-sky-500/25 text-sky-100 border border-sky-300/40'
                : 'text-[#9ec2eb] hover:text-white hover:bg-sky-400/10 border border-transparent'
            }`}
          >
            All Users
          </button>
          {BENEFICIARY_ROLES.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                roleFilter === role
                  ? 'bg-sky-500/25 text-sky-100 border border-sky-300/40'
                  : 'text-[#9ec2eb] hover:text-white hover:bg-sky-400/10 border border-transparent'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </section>

      {/* summary strip */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`${HYDRO_THEME.surfaces.panel} p-5`}>
          <div className="flex items-center justify-between text-[#7fa4d1]">
            <span className="text-xs font-medium">Total Consumption</span>
            <Droplets className="h-4 w-4 text-sky-400" aria-hidden="true" />
          </div>
          <p className="hydro-tabular mt-2.5 text-2xl font-bold text-[#eaf3ff]">
            {kpis.totalConsumption.toFixed(1)} <span className="text-sm font-medium text-sky-300">m³</span>
          </p>
          <p className="mt-1 text-xs text-[#7fa4d1]">
            Across {filteredReports.length} recorded billing cycles
          </p>
        </div>

        <div className={`${HYDRO_THEME.surfaces.panel} p-5`}>
          <div className="flex items-center justify-between text-[#7fa4d1]">
            <span className="text-xs font-medium">Estimated Water Bills</span>
            <Receipt className="h-4 w-4 text-sky-400" aria-hidden="true" />
          </div>
          <p className="hydro-tabular mt-2.5 text-2xl font-bold text-[#eaf3ff]">
            {formatCurrency(kpis.totalEstimatedBill, rateConfig.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-[#7fa4d1]">
            Base {formatCurrency(rateConfig.baseRatePerCubicMeter, rateConfig.currencySymbol)}/m³ + tier rates
          </p>
        </div>

        <div className={`${HYDRO_THEME.surfaces.panel} p-5`}>
          <div className="flex items-center justify-between text-[#7fa4d1]">
            <span className="text-xs font-medium">Active Water Meters</span>
            <Gauge className="h-4 w-4 text-sky-400" aria-hidden="true" />
          </div>
          <p className="hydro-tabular mt-2.5 text-2xl font-bold text-[#eaf3ff]">
            {kpis.meterCount}
          </p>
          <p className="mt-1 text-xs text-[#7fa4d1]">
            Registered properties &amp; meters
          </p>
        </div>

        <div
          className={`rounded-xl p-5 border ${
            kpis.alertCount > 0
              ? 'bg-amber-500/10 border-amber-400/35'
              : 'bg-[#091b38]/95 border-sky-400/18'
          }`}
        >
          <div className="flex items-center justify-between text-[#7fa4d1]">
            <span className="text-xs font-medium text-[#d7e8ff]">Unusual Usage Alerts</span>
            <ShieldAlert
              className={`h-4 w-4 ${kpis.alertCount > 0 ? 'text-amber-300' : 'text-sky-400'}`}
              aria-hidden="true"
            />
          </div>
          <p
            className={`hydro-tabular mt-2.5 text-2xl font-bold ${
              kpis.alertCount > 0 ? 'text-amber-300' : 'text-[#eaf3ff]'
            }`}
          >
            {kpis.alertCount}
          </p>
          <p className="mt-1 text-xs text-[#a5c4e8]">
            Readings &ge; {rateConfig.anomalyThresholdPercent}% above meter average
          </p>
        </div>
      </section>

      {/* main analytical grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          <ConsumptionChart
            reports={filteredReports}
            properties={filteredProperties}
            currencySymbol={rateConfig.currencySymbol}
          />
        </div>

        {/* unusual usage watchlist */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <section className={`${HYDRO_THEME.surfaces.panel} p-6 flex-1`}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className={HYDRO_THEME.typography.cardTitle}>Usage Spike Alerts</h2>
              <button
                type="button"
                onClick={() => onNavigateTab('reports')}
                className="text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                View all reports
              </button>
            </div>

            {kpis.unusualAlerts.length === 0 ? (
              <div className="rounded-lg bg-[#05132b]/70 border border-sky-400/15 p-4 text-sm text-[#a5c4e8] flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#eaf3ff]">All meters nominal</p>
                  <p className="text-xs text-[#7fa4d1] mt-1">
                    No properties currently exceed +{rateConfig.anomalyThresholdPercent}% of their
                    trailing average.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="space-y-3">
                {kpis.unusualAlerts.slice(0, 4).map((alert) => (
                  <li
                    key={alert.reading.id}
                    className="rounded-lg bg-amber-500/10 border border-amber-400/25 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#eaf3ff]">
                          {alert.property.propertyName}
                        </p>
                        <p className="text-xs text-[#a5c4e8] mt-0.5">
                          {formatBillingMonth(alert.reading.billingMonth)} · {alert.property.meterSerial}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hydro-tabular shrink-0">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        +{alert.percentDeviation.toFixed(0)}%
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs text-[#cfe3fc] hydro-tabular">
                      <span>
                        Used {alert.consumption.toFixed(1)} m³ (avg {alert.historicalAverage.toFixed(1)} m³)
                      </span>
                      <span className="font-semibold">
                        {formatCurrency(alert.estimatedBill, rateConfig.currencySymbol)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`${HYDRO_THEME.surfaces.panel} p-6`}>
            <h2 className={HYDRO_THEME.typography.cardTitle}>How Hydro-Analysis Works</h2>
            <ol className="mt-3 space-y-2.5 text-xs text-[#a5c4e8]">
              <li>
                <span className="font-semibold text-sky-300">01. Register</span> — Add properties and
                water meter serials with starting readings.
              </li>
              <li>
                <span className="font-semibold text-sky-300">02. Record</span> — Enter monthly meter
                readings; usage is computed as Current minus Previous.
              </li>
              <li>
                <span className="font-semibold text-sky-300">03. Estimate</span> — Tiered rate rules
                calculate projected water expenses automatically.
              </li>
              <li>
                <span className="font-semibold text-sky-300">04. Detect</span> — Spikes above your
                configured threshold are flagged for leak checks.
              </li>
            </ol>
          </section>
        </div>
      </div>

      {/* recent monthly readings table */}
      <section className={`${HYDRO_THEME.surfaces.panel} overflow-hidden`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-sky-400/15">
          <div>
            <h2 className={HYDRO_THEME.typography.cardTitle}>Recent Monthly Readings</h2>
            <p className={HYDRO_THEME.typography.metaText}>
              Consumption calculated by subtracting previous reading from current reading
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('reports')}
            className={HYDRO_THEME.buttons.ghost}
          >
            <span>Open Full History</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {recentReports.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#7fa4d1]">
            No readings found for this user category. Click &ldquo;Record Reading&rdquo; to log one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sky-400/15 bg-[#061530]/70 text-xs font-medium text-[#7fa4d1]">
                  <th className="py-3 px-6">Property &amp; Meter</th>
                  <th className="py-3 px-4">Billing Month</th>
                  <th className="py-3 px-4 text-right">Previous &rarr; Current (m³)</th>
                  <th className="py-3 px-4 text-right">Consumption</th>
                  <th className="py-3 px-4 text-right">Est. Bill</th>
                  <th className="py-3 px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-400/10 text-sm">
                {recentReports.map((row) => (
                  <tr
                    key={row.reading.id}
                    className="hover:bg-[#0e254a]/60 transition-colors duration-100"
                  >
                    <td className="py-3.5 px-6">
                      <p className="font-medium text-[#eaf3ff]">{row.property.propertyName}</p>
                      <p className="text-xs text-[#7fa4d1]">
                        {row.property.meterSerial} · {row.property.roleCategory}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-[#cfe3fc] whitespace-nowrap">
                      {formatBillingMonth(row.reading.billingMonth)}
                    </td>
                    <td className="py-3.5 px-4 text-right hydro-tabular text-xs text-[#9ec2eb] whitespace-nowrap">
                      {row.reading.previousReading.toFixed(0)} &rarr;{' '}
                      {row.reading.currentReading.toFixed(0)}
                    </td>
                    <td className="py-3.5 px-4 text-right hydro-tabular font-semibold text-sky-300 whitespace-nowrap">
                      {row.consumption.toFixed(1)} m³
                    </td>
                    <td className="py-3.5 px-4 text-right hydro-tabular font-medium text-[#eaf3ff] whitespace-nowrap">
                      {formatCurrency(row.estimatedBill, rateConfig.currencySymbol)}
                    </td>
                    <td className="py-3.5 px-6 whitespace-nowrap">
                      {row.isUnusualHigh ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          Unusual High (+{row.percentDeviation.toFixed(0)}%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          Normal
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
