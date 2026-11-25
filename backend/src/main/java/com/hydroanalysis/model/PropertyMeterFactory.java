package com.hydroanalysis.model;

import com.hydroanalysis.exception.ValidationException;
import com.hydroanalysis.util.Fields;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

/**
 * Creates the right PropertyMeter subclass for a role (Factory pattern).
 * Callers only see the abstract type PropertyMeter, which is POLYMORPHISM at work.
 */
public final class PropertyMeterFactory {

    private PropertyMeterFactory() {
    }

    public static PropertyMeter create(BeneficiaryRole role, String id, Instant createdAt,
                                       String name, String address, String serial, double initialReading) {
        return switch (role) {
            case HOUSEHOLD_OWNER -> new HouseholdMeter(id, createdAt, name, address, serial, initialReading);
            case APARTMENT_ADMINISTRATOR -> new ApartmentMeter(id, createdAt, name, address, serial, initialReading);
            case PROPERTY_MANAGER -> new PropertyManagerMeter(id, createdAt, name, address, serial, initialReading);
            case SMALL_BUSINESS_OWNER -> new BusinessMeter(id, createdAt, name, address, serial, initialReading);
            case WATER_SERVICE_PROVIDER -> new WaterProviderMeter(id, createdAt, name, address, serial, initialReading);
        };
    }

    /** Builds a NEW property from an API request body (id and createdAt are generated). */
    public static PropertyMeter fromRequest(Map<String, Object> body) {
        return build(body, "prop-" + UUID.randomUUID().toString().substring(0, 8), Instant.now());
    }

    /** Rebuilds a property that was saved earlier (id and createdAt come from the file). */
    public static PropertyMeter fromStored(Map<String, Object> map) {
        String id = Fields.requireString(map, "id");
        Instant createdAt = Fields.optInstant(map, "createdAt");
        return build(map, id, createdAt);
    }

    private static PropertyMeter build(Map<String, Object> map, String id, Instant createdAt) {
        String roleText = Fields.requireString(map, "roleCategory");
        BeneficiaryRole role = BeneficiaryRole.fromLabel(roleText);
        Double initial = Fields.optNumber(map, "initialReading");
        if (initial == null) {
            throw new ValidationException("initialReading is required and must be a number");
        }
        return create(role, id, createdAt,
                Fields.requireString(map, "propertyName"),
                Fields.requireString(map, "addressOrUnit"),
                Fields.requireString(map, "meterSerial"),
                initial);
    }
}
