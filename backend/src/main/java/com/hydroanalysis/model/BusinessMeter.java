package com.hydroanalysis.model;

import java.time.Instant;

/** A small business property (INHERITANCE: reuses PropertyMeter, overrides the role-specific parts). */
public class BusinessMeter extends PropertyMeter {

    public BusinessMeter(String id, Instant createdAt, String propertyName,
              String addressOrUnit, String meterSerial, double initialReading) {
        super(id, createdAt, propertyName, addressOrUnit, meterSerial, initialReading);
    }

    @Override
    public BeneficiaryRole getRole() {
        return BeneficiaryRole.SMALL_BUSINESS_OWNER;
    }

    @Override
    public String getUsageProfile() {
        return "Commercial use: equipment leaks (dishwashers, coolers) show up as sudden increases.";
    }

    @Override
    public String describe() {
        return "Business " + getPropertyName() + " (meter " + getMeterSerial() + ")";
    }
}
