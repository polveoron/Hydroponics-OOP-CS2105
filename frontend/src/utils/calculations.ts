import { ComputedReadingReport, MeterReading, PropertyMeter, RateConfig } from '../types/hydro';

/**
 * calculates estimated water bill using tiered volume pricing + fixed service fee
 */
export function calculateEstimatedBill(
  consumption: number,
  rateConfig: RateConfig
): {
  baseCharge: number;
  tierTwoCharge: number;
  serviceFee: number;
  estimatedBill: number;
} {
  const safeUsage = Math.max(0, consumption);
  const tier1Volume = Math.min(safeUsage, rateConfig.tierThresholdCubicMeters);
  const tier2Volume = Math.max(0, safeUsage - rateConfig.tierThresholdCubicMeters);

  const baseCharge = tier1Volume * rateConfig.baseRatePerCubicMeter;
  const tierTwoCharge = tier2Volume * rateConfig.tierTwoRatePerCubicMeter;
  const serviceFee = rateConfig.monthlyServiceFee;
  const estimatedBill = baseCharge + tierTwoCharge + serviceFee;

  return {
    baseCharge,
    tierTwoCharge,
    serviceFee,
    estimatedBill,
  };
}

/**
 * computes full consumption, estimated bills, and unusual high-usage detection
 * across all recorded readings by comparing each reading against prior readings
 * for the same water meter
 */
export function buildComputedReports(
  properties: PropertyMeter[],
  readings: MeterReading[],
  rateConfig: RateConfig
): ComputedReadingReport[] {
  const propertyMap = new Map<string, PropertyMeter>(properties.map((p) => [p.id, p]));

  // sort chronollogically per property so historical average uses prior months accurately
  const sorted = [...readings].sort((a, b) => a.billingMonth.localeCompare(b.billingMonth));
  const priorConsumptionByProperty = new Map<string, number[]>();
  const reports: ComputedReadingReport[] = [];

  for (const reading of sorted) {
    const property = propertyMap.get(reading.propertyId);
    if (!property) continue;

    const consumption = Math.max(0, Number((reading.currentReading - reading.previousReading).toFixed(2)));
    const bill = calculateEstimatedBill(consumption, rateConfig);

    const history = priorConsumptionByProperty.get(property.id) ?? [];
    let historicalAverage = consumption;
    let percentDeviation = 0;
    let isUnusualHigh = false;

    if (history.length > 0) {
      const sum = history.reduce((acc, val) => acc + val, 0);
      historicalAverage = sum / history.length;
      if (historicalAverage > 0) {
        percentDeviation = ((consumption - historicalAverage) / historicalAverage) * 100;
        isUnusualHigh = percentDeviation >= rateConfig.anomalyThresholdPercent;
      }
    }

    priorConsumptionByProperty.set(property.id, [...history, consumption]);

    reports.push({
      reading,
      property,
      consumption,
      baseCharge: bill.baseCharge,
      tierTwoCharge: bill.tierTwoCharge,
      serviceFee: bill.serviceFee,
      estimatedBill: bill.estimatedBill,
      historicalAverage,
      percentDeviation,
      isUnusualHigh,
    });
  }

  // return newest first for tables and recent lists
  return reports.sort((a, b) => {
    const monthCmp = b.reading.billingMonth.localeCompare(a.reading.billingMonth);
    if (monthCmp !== 0) return monthCmp;
    return b.reading.recordedAt.localeCompare(a.reading.recordedAt);
  });
}

/**
 * get the latest meter reading valuee for a given property
 */
export function getLatestMeterValue(property: PropertyMeter, readings: MeterReading[]): number {
  const propReadings = readings
    .filter((r) => r.propertyId === property.id)
    .sort((a, b) => b.billingMonth.localeCompare(a.billingMonth));

  if (propReadings.length === 0) {
    return property.initialReading;
  }
  return propReadings[0].currentReading;
}

/**
 * format YYYY-MM into readable month label (e.g. "Oct 2026")
 */
export function formatBillingMonth(billingMonth: string): string {
  const [yearStr, monthStr] = billingMonth.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return billingMonth;
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

/**
 * formats currency with 2 decimal places
 */
export function formatCurrency(amount: number, symbol: string): string {
  return `${symbol}${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * exports filtered monthly reports as a downloadable CSV file
**/
export function exportReportsToCsv(reports: ComputedReadingReport[], currencySymbol: string): void {
  const headers = [
    'Billing Month',
    'Property Name',
    'Meter Serial',
    'User Category',
    'Previous Reading (m3)',
    'Current Reading (m3)',
    'Consumption (m3)',
    `Estimated Bill (${currencySymbol})`,
    'Baseline Avg (m3)',
    'Variance (%)',
    'Usage Status',
  ];

  const rows = reports.map((r) => [
    r.reading.billingMonth,
    `"${r.property.propertyName.replace(/"/g, '""')}"`,
    r.property.meterSerial,
    `"${r.property.roleCategory}"`,
    r.reading.previousReading.toFixed(2),
    r.reading.currentReading.toFixed(2),
    r.consumption.toFixed(2),
    r.estimatedBill.toFixed(2),
    r.historicalAverage.toFixed(2),
    `${r.percentDeviation >= 0 ? '+' : ''}${r.percentDeviation.toFixed(1)}%`,
    r.isUnusualHigh ? 'Unusual High Consumption' : 'Normal',
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `hydro-analysis-report-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
