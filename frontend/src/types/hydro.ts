export type BeneficiaryRole =
  | 'Household Owner'
  | 'Apartment Administrator'
  | 'Property Manager'
  | 'Small Business Owner'
  | 'Water Service Provider';

export const BENEFICIARY_ROLES: BeneficiaryRole[] = [
  'Household Owner',
  'Apartment Administrator',
  'Property Manager',
  'Small Business Owner',
  'Water Service Provider',
];

export interface PropertyMeter {
  id: string;
  propertyName: string;
  addressOrUnit: string;
  meterSerial: string;
  roleCategory: BeneficiaryRole;
  initialReading: number; // m3 baseline when meter was registered
  createdAt: string;
}

export interface MeterReading {
  id: string;
  propertyId: string;
  billingMonth: string; // Format: YYYY-MM
  previousReading: number; // m3
  currentReading: number; // m3
  recordedAt: string;
  notes?: string;
}

export interface RateConfig {
  currencySymbol: string;
  baseRatePerCubicMeter: number; // Tier 1 rate per m3
  tierThresholdCubicMeters: number; // Monthly m3 after which Tier 2 applies
  tierTwoRatePerCubicMeter: number; // Tier 2 rate per m3
  monthlyServiceFee: number; // Fixed monthly charge
  anomalyThresholdPercent: number; // % above trailing meter average flagged as unusual
}

export interface ComputedReadingReport {
  reading: MeterReading;
  property: PropertyMeter;
  consumption: number; // currentReading - previousReading
  baseCharge: number;
  tierTwoCharge: number;
  serviceFee: number;
  estimatedBill: number;
  historicalAverage: number;
  percentDeviation: number; // e.g. +48.5 means 48.5% above baseline average
  isUnusualHigh: boolean;
}

export type ActiveTab = 'overview' | 'properties' | 'reports' | 'rates';
