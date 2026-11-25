package com.hydroanalysis.model;

import com.hydroanalysis.util.Fields;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * A registered property together with its water meter.
 *
 * ABSTRACTION: the class is abstract because a property always belongs to one
 * specific kind of user. Subclasses must say which role they represent
 * ({@link #getRole()}) and how their usage should be understood
 * ({@link #getUsageProfile()}).
 */
public abstract class PropertyMeter extends BaseEntity {

    private final String propertyName;
    private final String addressOrUnit;
    private final String meterSerial;
    private final double initialReading; // m3 baseline when the meter was registered

    protected PropertyMeter(String id, Instant createdAt, String propertyName,
                            String addressOrUnit, String meterSerial, double initialReading) {
        super(id, createdAt);
        this.propertyName = Fields.requireText(propertyName, "propertyName");
        this.addressOrUnit = Fields.requireText(addressOrUnit, "addressOrUnit");
        this.meterSerial = Fields.requireText(meterSerial, "meterSerial");
        if (initialReading < 0) {
            throw new com.hydroanalysis.exception.ValidationException("initialReading cannot be negative");
        }
        this.initialReading = initialReading;
    }

    public String getPropertyName() {
        return propertyName;
    }

    public String getAddressOrUnit() {
        return addressOrUnit;
    }

    public String getMeterSerial() {
        return meterSerial;
    }

    public double getInitialReading() {
        return initialReading;
    }

    /** The kind of user that owns this property. */
    public abstract BeneficiaryRole getRole();

    /** Short description of the expected water-use pattern of this kind of property. */
    public abstract String getUsageProfile();

    @Override
    public String getEntityType() {
        return "PropertyMeter";
    }

    /** Subclasses may override this to customise the display text (POLYMORPHISM). */
    public String describe() {
        return propertyName + " (" + getRole().getLabel() + ", meter " + meterSerial + ")";
    }

    @Override
    public Map<String, Object> toMap() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", getId());
        map.put("propertyName", propertyName);
        map.put("addressOrUnit", addressOrUnit);
        map.put("meterSerial", meterSerial);
        map.put("roleCategory", getRole().getLabel());
        map.put("initialReading", initialReading);
        map.put("createdAt", getCreatedAt().toString());
        return map;
    }
}
