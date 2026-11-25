package com.hydroanalysis.model;

import com.hydroanalysis.exception.ValidationException;
import com.hydroanalysis.util.Fields;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * One monthly meter reading.
 *
 * ENCAPSULATION: the constructor enforces the rule "current reading must not be
 * lower than previous reading", so an invalid reading can never exist.
 * Consumption is derived from the two readings and is never stored separately.
 */
public class MeterReading extends BaseEntity {

    private static final Pattern MONTH_FORMAT = Pattern.compile("^\\d{4}-(0[1-9]|1[0-2])$");

    private final String propertyId;
    private final String billingMonth; // YYYY-MM
    private final double previousReading;
    private final double currentReading;
    private final String notes; // optional

    public MeterReading(String id, Instant recordedAt, String propertyId, String billingMonth,
                        double previousReading, double currentReading, String notes) {
        super(id, recordedAt);
        this.propertyId = Fields.requireText(propertyId, "propertyId");
        this.billingMonth = Fields.requireText(billingMonth, "billingMonth");
        if (!MONTH_FORMAT.matcher(this.billingMonth).matches()) {
            throw new ValidationException("billingMonth must use the format YYYY-MM");
        }
        if (previousReading < 0 || currentReading < 0) {
            throw new ValidationException("Meter readings cannot be negative");
        }
        if (currentReading < previousReading) {
            throw new ValidationException("Current reading (" + currentReading
                    + ") cannot be lower than the previous reading (" + previousReading + ")");
        }
        this.previousReading = previousReading;
        this.currentReading = currentReading;
        this.notes = (notes == null || notes.isBlank()) ? null : notes.trim();
    }

    public String getPropertyId() {
        return propertyId;
    }

    public String getBillingMonth() {
        return billingMonth;
    }

    public double getPreviousReading() {
        return previousReading;
    }

    public double getCurrentReading() {
        return currentReading;
    }

    public String getNotes() {
        return notes;
    }

    /** Water used this month in cubic meters: current reading minus previous reading. */
    public double getConsumption() {
        return Fields.round2(Math.max(0, currentReading - previousReading));
    }

    @Override
    public String getEntityType() {
        return "MeterReading";
    }

    @Override
    public Map<String, Object> toMap() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", getId());
        map.put("propertyId", propertyId);
        map.put("billingMonth", billingMonth);
        map.put("previousReading", previousReading);
        map.put("currentReading", currentReading);
        map.put("recordedAt", getCreatedAt().toString());
        if (notes != null) map.put("notes", notes);
        return map;
    }

    /** Rebuilds a reading that was saved earlier. */
    public static MeterReading fromStored(Map<String, Object> map) {
        return new MeterReading(
                Fields.requireString(map, "id"),
                Fields.optInstant(map, "recordedAt"),
                Fields.requireString(map, "propertyId"),
                Fields.requireString(map, "billingMonth"),
                Fields.requireNumber(map, "previousReading"),
                Fields.requireNumber(map, "currentReading"),
                Fields.optString(map, "notes"));
    }
}
