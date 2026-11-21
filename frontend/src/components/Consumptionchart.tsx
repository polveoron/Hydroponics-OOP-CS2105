import { useMemo, useState } from 'react';
import { HYDRO_THEME } from '../themeConfig';
import { ComputedReadingReport, PropertyMeter } from '../types/hydro';
import { formatBillingMonth, formatCurrency } from '../utils/calculations';

interface ConsumptionChartProps {
  reports: ComputedReadingReport[];
  properties: PropertyMeter[];
  currencySymbol: string;
}

interface MonthlyPoint {
  month: string;
  label: string;
  consumption: number;
  estimatedBill: number;
  hasAnomaly: boolean;
}

export function ConsumptionChart({
  reports,
  properties,
  currencySymbol,
}: ConsumptionChartProps) {
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('all');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const monthlyData = useMemo<MonthlyPoint[]>(() => {
    const filtered =
      selectedPropertyId === 'all'
        ? reports
        : reports.filter((r) => r.property.id === selectedPropertyId);

    const grouped = new Map<string, MonthlyPoint>();

    for (const item of filtered) {
      const m = item.reading.billingMonth;
      const existing = grouped.get(m);
      if (existing) {
        existing.consumption += item.consumption;
        existing.estimatedBill += item.estimatedBill;
        if (item.isUnusualHigh) existing.hasAnomaly = true;
      } else {
        grouped.set(m, {
          month: m,
          label: formatBillingMonth(m),
          consumption: item.consumption,
          estimatedBill: item.estimatedBill,
          hasAnomaly: item.isUnusualHigh,
        });
      }
    }

    return Array.from(grouped.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [reports, selectedPropertyId]);

  const maxConsumption = useMemo(() => {
    const maxVal = Math.max(...monthlyData.map((d) => d.consumption), 10);
    return Math.ceil((maxVal * 1.15) / 10) * 10;
  }, [monthlyData]);

  const activePoint =
    monthlyData.find((d) => d.month === hoveredMonth) ??
    monthlyData[monthlyData.length - 1] ??
    null;

  return (
    <section className={`${HYDRO_THEME.surfaces.panel} p-6 flex flex-col justify-between`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className={HYDRO_THEME.typography.cardTitle}>Monthly Water Consumption</h2>
          <p className={HYDRO_THEME.typography.metaText}>
            Volume measured in cubic meters (m³) · Amber bars indicate unusual usage spikes
          </p>
        </div>

        <div className="w-full sm:w-56 shrink-0">
          <label htmlFor="chart-property-filter" className="sr-only">
            Filter chart by property
          </label>
          <select
            id="chart-property-filter"
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className={HYDRO_THEME.surfaces.input}
          >
            <option value="all">All Properties ({properties.length})</option>
            {properties.map((prop) => (
              <option key={prop.id} value={prop.id}>
                {prop.propertyName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {monthlyData.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-sky-400/20 bg-[#05132b]/50 text-sm text-[#7fa4d1]">
          No meter readings recorded yet for this selection.
        </div>
      ) : (
        <div>
          {/* Live hovered/selected month readout */}
          {activePoint && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#05132b]/80 border border-sky-400/15 px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-[#eaf3ff] font-medium">
                <span>{activePoint.label}</span>
                <span aria-hidden="true" className="text-sky-400/40">
                  ·
                </span>
                <span className={activePoint.hasAnomaly ? 'text-amber-300' : 'text-sky-300'}>
                  {activePoint.hasAnomaly ? 'High Consumption Alert' : 'Normal Usage'}
                </span>
              </div>
              <div className="flex items-center gap-4 hydro-tabular">
                <span className="text-sky-200">{activePoint.consumption.toFixed(1)} m³</span>
                <span className="text-[#a5c4e8]">
                  Est. {formatCurrency(activePoint.estimatedBill, currencySymbol)}
                </span>
              </div>
            </div>
          )}

          {/* svg bar chart */}
          <div className="relative w-full h-60">
            <svg
              viewBox="0 0 640 220"
              className="w-full h-full overflow-visible"
              role="img"
              aria-label="Monthly water consumption bar chart"
            >
              <defs>
                <linearGradient id="hydroBarNormal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={HYDRO_THEME.chart.barStart} />
                  <stop offset="100%" stopColor={HYDRO_THEME.chart.barEnd} />
                </linearGradient>
                <linearGradient id="hydroBarAnomaly" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={HYDRO_THEME.chart.anomalyStart} />
                  <stop offset="100%" stopColor={HYDRO_THEME.chart.anomalyEnd} />
                </linearGradient>
              </defs>

              {/* grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = 180 - ratio * 156;
                const value = Math.round(maxConsumption * ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1="46"
                      y1={y}
                      x2="628"
                      y2={y}
                      stroke={HYDRO_THEME.chart.gridLine}
                      strokeDasharray="3 3"
                    />
                    <text
                      x="38"
                      y={y + 4}
                      textAnchor="end"
                      fill={HYDRO_THEME.chart.axisLabel}
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                    >
                      {value}
                    </text>
                  </g>
                );
              })}

              {/* bars */}
              {monthlyData.map((point, index) => {
                const plotWidth = 570;
                const slotWidth = plotWidth / monthlyData.length;
                const barWidth = Math.min(48, Math.max(18, slotWidth * 0.52));
                const x = 52 + index * slotWidth + (slotWidth - barWidth) / 2;
                const barHeight = Math.max(4, (point.consumption / maxConsumption) * 156);
                const y = 180 - barHeight;
                const isHovered = hoveredMonth === point.month;

                return (
                  <g
                    key={point.month}
                    onMouseEnter={() => setHoveredMonth(point.month)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx={6}
                      fill={
                        point.hasAnomaly
                          ? 'url(#hydroBarAnomaly)'
                          : 'url(#hydroBarNormal)'
                      }
                      opacity={hoveredMonth && !isHovered ? 0.65 : 1}
                      className="transition-opacity duration-150"
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fill={point.hasAnomaly ? '#fde68a' : '#bae6fd'}
                      fontSize="10.5"
                      fontFamily="var(--font-mono)"
                    >
                      {point.consumption.toFixed(0)}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y="202"
                      textAnchor="middle"
                      fill={isHovered ? '#eaf3ff' : HYDRO_THEME.chart.axisLabel}
                      fontSize="11"
                    >
                      {point.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}
    </section>
  );
}
