package com.hydroanalysis.model;

import java.time.Instant;

/** A managed commercial or mixed-use property (INHERITANCE: reuses PropertyMeter, overrides the role-specific parts). */
public class PropertyManagerMeter extends PropertyMeter {

    public PropertyManagerMeter(String id, Instant createdAt, String propertyName,
              String addressOrUnit, String meterSerial, double initialReading) {
        super(id, createdAt, propertyName, addressOrUnit, meterSerial, initialReading);
    }

    @Override
    public BeneficiaryRole getRole() {
        return BeneficiaryRole.PROPERTY_MANAGER;
    }

    @Override
    public String getUsageProfile() {
        return "Managed property use: shared facilities, consumption depends on occupancy.";
    }
}
