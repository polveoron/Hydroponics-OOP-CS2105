package com.hydroanalysis.model;

import java.time.Instant;

/** A water-service-provider zone property (INHERITANCE: reuses PropertyMeter, overrides the role-specific parts). */
public class WaterProviderMeter extends PropertyMeter {

    public WaterProviderMeter(String id, Instant createdAt, String propertyName,
              String addressOrUnit, String meterSerial, double initialReading) {
        super(id, createdAt, propertyName, addressOrUnit, meterSerial, initialReading);
    }

    @Override
    public BeneficiaryRole getRole() {
        return BeneficiaryRole.WATER_SERVICE_PROVIDER;
    }

    @Override
    public String getUsageProfile() {
        return "Utility zone meter: large volumes used to review trends across a service area.";
    }
}
