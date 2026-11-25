package com.hydroanalysis.model;

import java.time.Instant;

/** A multi-unit apartment building property (INHERITANCE: reuses PropertyMeter, overrides the role-specific parts). */
public class ApartmentMeter extends PropertyMeter {

    public ApartmentMeter(String id, Instant createdAt, String propertyName,
              String addressOrUnit, String meterSerial, double initialReading) {
        super(id, createdAt, propertyName, addressOrUnit, meterSerial, initialReading);
    }

    @Override
    public BeneficiaryRole getRole() {
        return BeneficiaryRole.APARTMENT_ADMINISTRATOR;
    }

    @Override
    public String getUsageProfile() {
        return "Multi-unit residential use: high but very consistent consumption across all units.";
    }

    @Override
    public String describe() {
        return "Apartment building " + getPropertyName() + " (meter " + getMeterSerial() + ")";
    }
}
