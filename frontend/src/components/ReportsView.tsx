import { AlertTriangle, CheckCircle2, Download, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HYDRO_THEME } from '../themeConfig';
import { ComputedReadingReport, PropertyMeter, RateConfig } from '../types/hydro';
import {
  exportReportsToCsv,
  formatBillingMonth,
  formatCurrency,
} from '../utils/calculations';

interface ReportsViewProps {
  reports: ComputedReadingReport[];
  properties: PropertyMeter[];
  rateConfig: RateConfig;
  onDeleteReading: (readingId: string) => void;
}

export function ReportsView({
  reports,
  properties,
  rateConfig,
  onDeleteReading,
}: ReportsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [propertyFilter, setPropertyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unusual' | 'normal'>('all');

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (propertyFilter !== 'all' && r.property.id !== propertyFilter) return false;
      if (statusFilter === 'unusual' && !r.isUnusualHigh) return false;
      if (statusFilter === 'normal' && r.isUnusualHigh) return false;
      if (q) {
        const hay = `${r.property.propertyName} ${r.property.meterSerial} ${r.reading.billingMonth} ${r.reading.notes ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, searchQuery, propertyFilter, statusFilter]);

  const totals = useMemo(() => {
    return filteredReports.reduce(
      (acc, r) => {
        acc.consumption += r.consumption;
        acc.bill += r.estimatedBill;
        if (r.isUnusualHigh) acc.anomalies += 1;
        return acc;
      },
      { consumption: 0, bill: 0, anomalies: 0 }
    );
  }, [filteredReports]);

  return (
    <div className={HYDRO_THEME.layout.sectionGap}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className={HYDRO_THEME.typography.sectionTitle}>
            Consumption History &amp; Monthly Reports
          </h1>
          <p className={`${HYDRO_THEME.typography.subtitle} mt-1`}>
            Review meter reading subtractions, itemized bill estimates, and flagged consumption
            spikes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportReportsToCsv(filteredReports, rateConfig.currencySymbol)}
          disabled={filteredReports.length === 0}
          className={`${HYDRO_THEME.buttons.primary} disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* filter and seaerch bar */}
      <section className={`${HYDRO_THEME.surfaces.panel} p-4`}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7fa4d1]"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search property, meter serial, or month..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`${HYDRO_THEME.surfaces.input} pl-9`}
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Filter by property"
              value={propertyFilter}
              onChange={(e) => setPropertyFilter(e.target.value)}
              className={HYDRO_THEME.surfaces.input}
            >
              <option value="all">All Properties ({properties.length})</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.propertyName}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-1 rounded-lg bg-[#05132b] p-1 border border-sky-400/20">
            {(['all', 'unusual', 'normal'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-sky-500/25 text-sky-100'
                    : 'text-[#8db0db] hover:text-white'
                }`}
              >
                {status === 'unusual' ? 'Spikes' : status}
              </button>
            ))}
          </div>
        </div>

        {/* summary */}
        <div className="mt-4 pt-3 border-t border-sky-400/15 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9ec2eb]">
          <span>Showing {filteredReports.length} monthly records</span>
          <div className="flex flex-wrap items-center gap-6 hydro-tabular">
            <span>
              Filtered Volume:{' '}
              <strong className="text-sky-300">{totals.consumption.toFixed(1)} m³</strong>
            </span>
            <span>
              Total Estimated:{' '}
              <strong className="text-[#eaf3ff]">
                {formatCurrency(totals.bill, rateConfig.currencySymbol)}
              </strong>
            </span>
            <span>
              Flagged Spikes:{' '}
              <strong className={totals.anomalies > 0 ? 'text-amber-300' : 'text-sky-300'}>
                {totals.anomalies}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* ledger table full */}
      <section className={`${HYDRO_THEME.surfaces.panel} overflow-hidden`}>
        {filteredReports.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#7fa4d1]">
            No consumption records match your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sky-400/15 bg-[#061530]/70 text-xs font-medium text-[#7fa4d1]">
                  <th className="py-3 px-5">Month</th>
                  <th className="py-3 px-4">Property &amp; Meter</th>
                  <th className="py-3 px-4 text-right">Prev (m³)</th>
                  <th className="py-3 px-4 text-right">Curr (m³)</th>
                  <th className="py-3 px-4 text-right">Usage (m³)</th>
                  <th className="py-3 px-4 text-right">Baseline Avg</th>
                  <th className="py-3 px-4 text-right">Est. Bill</th>
                  <th className="py-3 px-4">Usage Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-400/10 text-sm">
                {filteredReports.map((row) => (
                  <tr
                    key={row.reading.id}
                    className="hover:bg-[#0e254a]/60 transition-colors duration-100"
                  >
                    <td className="py-3.5 px-5 font-medium text-[#eaf3ff] whitespace-nowrap">
                      {formatBillingMonth(row.reading.billingMonth)}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#eaf3ff]">{row.property.propertyName}</p>
                      <p className="text-xs text-[#7fa4d1]">
                        {row.property.meterSerial}
                        {row.reading.notes ? ` · ${row.reading.notes}` : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right hydro-tabular text-[#9ec2eb]">
                      {row.reading.previousReading.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-4 text-right hydro-tabular text-[#eaf3ff]">
                      {row.reading.currentReading.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-4 text-right hydro-tabular font-semibold text-sky-300">
                      {row.consumption.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-4 text-right hydro-tabular text-xs text-[#7fa4d1]">
                      {row.historicalAverage.toFixed(1)} m³
                    </td>
                    <td className="py-3.5 px-4 text-right hydro-tabular font-medium text-[#eaf3ff]">
                      {formatCurrency(row.estimatedBill, rateConfig.currencySymbol)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {row.isUnusualHigh ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          High (+{row.percentDeviation.toFixed(0)}%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          Normal
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteReading(row.reading.id)}
                        aria-label={`Delete reading for ${row.property.propertyName} ${row.reading.billingMonth}`}
                        className="rounded p-1.5 text-[#7fa4d1] hover:text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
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
