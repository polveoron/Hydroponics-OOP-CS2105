package com.hydroanalysis.model;

import java.time.Instant;

/** A household property (INHERITANCE: reuses PropertyMeter, overrides the role-specific parts). */
public class HouseholdMeter extends PropertyMeter {

    public HouseholdMeter(String id, Instant createdAt, String propertyName,
              String addressOrUnit, String meterSerial, double initialReading) {
        super(id, createdAt, propertyName, addressOrUnit, meterSerial, initialReading);
    }

    @Override
    public BeneficiaryRole getRole() {
        return BeneficiaryRole.HOUSEHOLD_OWNER;
    }

    @Override
    public String getUsageProfile() {
        return "Residential use: steady daily consumption, spikes often point to leaks or irrigation.";
    }
}
