import { Building2, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { HYDRO_THEME } from '../themeConfig';
import {
  BENEFICIARY_ROLES,
  BeneficiaryRole,
  ComputedReadingReport,
  MeterReading,
  PropertyMeter,
  RateConfig,
} from '../types/hydro';
import { formatCurrency, getLatestMeterValue } from '../utils/calculations';

interface PropertiesViewProps {
  properties: PropertyMeter[];
  readings: MeterReading[];
  reports: ComputedReadingReport[];
  rateConfig: RateConfig;
  onAddProperty: (property: Omit<PropertyMeter, 'id' | 'createdAt'>) => void;
  onDeleteProperty: (propertyId: string) => void;
  onOpenRecordModal: (propertyId: string) => void;
}

export function PropertiesView({
  properties,
  readings,
  reports,
  rateConfig,
  onAddProperty,
  onDeleteProperty,
  onOpenRecordModal,
}: PropertiesViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [roleFilter, setRoleFilter] = useState<BeneficiaryRole | 'All'>('All');

  const [propertyName, setPropertyName] = useState('');
  const [addressOrUnit, setAddressOrUnit] = useState('');
  const [meterSerial, setMeterSerial] = useState('');
  const [roleCategory, setRoleCategory] = useState<BeneficiaryRole>('Household Owner');
  const [initialReading, setInitialReading] = useState('0');
  const [errorMsg, setErrorMsg] = useState('');

  const filteredProperties = useMemo(() => {
    if (roleFilter === 'All') return properties;
    return properties.filter((p) => p.roleCategory === roleFilter);
  }, [properties, roleFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = propertyName.trim();
    const trimmedSerial = meterSerial.trim();
    const parsedInitial = Number(initialReading);

    if (!trimmedName || !trimmedSerial) {
      setErrorMsg('Property name and water meter serial number are required.');
      return;
    }
    if (Number.isNaN(parsedInitial) || parsedInitial < 0) {
      setErrorMsg('Initial meter reading must be 0 or greater.');
      return;
    }

    onAddProperty({
      propertyName: trimmedName,
      addressOrUnit: addressOrUnit.trim() || 'Standard service address',
      meterSerial: trimmedSerial.toUpperCase(),
      roleCategory,
      initialReading: parsedInitial,
    });

    setPropertyName('');
    setAddressOrUnit('');
    setMeterSerial('');
    setInitialReading('0');
    setErrorMsg('');
    setShowAddForm(false);
  };

  return (
    <div className={HYDRO_THEME.layout.sectionGap}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className={HYDRO_THEME.typography.sectionTitle}>Properties &amp; Water Meters</h1>
          <p className={`${HYDRO_THEME.typography.subtitle} mt-1`}>
            Register properties, assign water meter serials, and track consumption across user
            groups.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className={HYDRO_THEME.buttons.primary}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showAddForm ? 'Close Form' : 'Register Property'}</span>
        </button>
      </div>

      {/* Add Property / Meter Registration Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className={`${HYDRO_THEME.surfaces.panelElevated} p-6 space-y-4`}
        >
          <h2 className={HYDRO_THEME.typography.cardTitle}>Register New Property &amp; Meter</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="prop-name" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Property Name
              </label>
              <input
                id="prop-name"
                type="text"
                required
                placeholder="e.g. Elm Street Townhouse"
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                className={HYDRO_THEME.surfaces.input}
              />
            </div>

            <div>
              <label htmlFor="prop-address" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Address or Unit
              </label>
              <input
                id="prop-address"
                type="text"
                placeholder="e.g. 214 Elm St, Unit 2A"
                value={addressOrUnit}
                onChange={(e) => setAddressOrUnit(e.target.value)}
                className={HYDRO_THEME.surfaces.input}
              />
            </div>

            <div>
              <label htmlFor="prop-serial" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Water Meter Serial
              </label>
              <input
                id="prop-serial"
                type="text"
                required
                placeholder="e.g. WM-5102-E"
                value={meterSerial}
                onChange={(e) => setMeterSerial(e.target.value)}
                className={`${HYDRO_THEME.surfaces.input} hydro-tabular`}
              />
            </div>

            <div>
              <label htmlFor="prop-role" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Beneficiary Category
              </label>
              <select
                id="prop-role"
                value={roleCategory}
                onChange={(e) => setRoleCategory(e.target.value as BeneficiaryRole)}
                className={HYDRO_THEME.surfaces.input}
              >
                {BENEFICIARY_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prop-initial" className="block text-xs font-medium text-[#b8d4f5] mb-1.5">
                Initial Meter Reading (m³)
              </label>
              <input
                id="prop-initial"
                type="number"
                step="0.01"
                min="0"
                required
                value={initialReading}
                onChange={(e) => setInitialReading(e.target.value)}
                className={`${HYDRO_THEME.surfaces.input} hydro-tabular`}
              />
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-rose-500/15 border border-rose-400/30 px-3 py-2 text-xs text-rose-200">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className={HYDRO_THEME.buttons.secondary}
            >
              Cancel
            </button>
            <button type="submit" className={HYDRO_THEME.buttons.primary}>
              Save Property &amp; Meter
            </button>
          </div>
        </form>
      )}

      {/* Role Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setRoleFilter('All')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            roleFilter === 'All'
              ? 'bg-sky-500/25 text-sky-100 border border-sky-300/40'
              : 'text-[#9ec2eb] hover:text-white hover:bg-sky-400/10 border border-sky-400/15'
          }`}
        >
          All ({properties.length})
        </button>
        {BENEFICIARY_ROLES.map((role) => {
          const count = properties.filter((p) => p.roleCategory === role).length;
          return (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                roleFilter === role
                  ? 'bg-sky-500/25 text-sky-100 border border-sky-300/40'
                  : 'text-[#9ec2eb] hover:text-white hover:bg-sky-400/10 border border-sky-400/15'
              }`}
            >
              {role} ({count})
            </button>
          );
        })}
      </div>

      {/* Registered Property Cards */}
      {filteredProperties.length === 0 ? (
        <div className={`${HYDRO_THEME.surfaces.panel} p-10 text-center space-y-3`}>
          <Building2 className="h-8 w-8 text-sky-400 mx-auto" aria-hidden="true" />
          <p className="text-base font-semibold text-[#eaf3ff]">No properties in this category</p>
          <p className="text-sm text-[#7fa4d1]">
            Register a property and water meter to begin tracking monthly readings.
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className={HYDRO_THEME.buttons.primary}
          >
            Register First Property
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProperties.map((prop) => {
            const propReports = reports.filter((r) => r.property.id === prop.id);
            const latestValue = getLatestMeterValue(prop, readings);
            const totalUsage = propReports.reduce((sum, r) => sum + r.consumption, 0);
            const latestBill = propReports[0]?.estimatedBill ?? 0;

            return (
              <article
                key={prop.id}
                className={`${HYDRO_THEME.surfaces.panel} p-6 flex flex-col justify-between gap-5`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className={HYDRO_THEME.typography.cardTitle}>{prop.propertyName}</h3>
                    <p className="text-xs text-[#9ec2eb] mt-1">
                      {prop.roleCategory} · {prop.addressOrUnit}
                    </p>
                  </div>
                  <span className="hydro-tabular text-xs font-semibold text-sky-300 shrink-0">
                    {prop.meterSerial}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 border-y border-sky-400/15 py-3.5">
                  <div>
                    <p className="text-xs text-[#7fa4d1]">Latest Meter</p>
                    <p className="hydro-tabular text-base font-semibold text-[#eaf3ff] mt-0.5">
                      {latestValue.toFixed(0)} m³
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7fa4d1]">Total Tracked</p>
                    <p className="hydro-tabular text-base font-semibold text-sky-300 mt-0.5">
                      {totalUsage.toFixed(1)} m³
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7fa4d1]">Latest Est. Bill</p>
                    <p className="hydro-tabular text-base font-semibold text-[#eaf3ff] mt-0.5">
                      {propReports.length > 0
                        ? formatCurrency(latestBill, rateConfig.currencySymbol)
                        : '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenRecordModal(prop.id)}
                    className={HYDRO_THEME.buttons.secondary}
                  >
                    Record Reading
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteProperty(prop.id)}
                    aria-label={`Remove ${prop.propertyName}`}
                    className={HYDRO_THEME.buttons.danger}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
