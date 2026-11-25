package com.hydroanalysis.service;

import com.hydroanalysis.exception.NotFoundException;
import com.hydroanalysis.model.MeterReading;
import com.hydroanalysis.model.PropertyMeter;
import com.hydroanalysis.repository.ReadingRepository;
import com.hydroanalysis.util.Fields;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Business rules for recording monthly meter readings. */
public class ReadingService {

    private final ReadingRepository readings;
    private final PropertyService propertyService;

    public ReadingService(ReadingRepository readings, PropertyService propertyService) {
        this.readings = readings;
        this.propertyService = propertyService;
    }

    public List<MeterReading> findAll() {
        return readings.findAll();
    }

    /**
     * Records a reading. If the request has no previousReading, the meter's latest
     * known value is used. MeterReading itself rejects current < previous.
     */
    public MeterReading record(Map<String, Object> body) {
        PropertyMeter property = propertyService.requireById(Fields.requireString(body, "propertyId"));
        Double previous = Fields.optNumber(body, "previousReading");
        double previousReading = previous != null ? previous : latestMeterValue(property);

        MeterReading reading = new MeterReading(
                "rd-" + UUID.randomUUID().toString().substring(0, 8),
                Instant.now(),
                property.getId(),
                Fields.requireString(body, "billingMonth"),
                previousReading,
                Fields.requireNumber(body, "currentReading"),
                Fields.optString(body, "notes"));
        return readings.save(reading);
    }

    public void delete(String id) {
        if (!readings.deleteById(id)) {
            throw new NotFoundException("Reading", id);
        }
    }

    /** Latest current reading of a meter, or its initial reading if nothing was recorded yet. */
    public double latestMeterValue(PropertyMeter property) {
        return readings.findAll().stream()
                .filter(r -> r.getPropertyId().equals(property.getId()))
                .max(Comparator.comparing(MeterReading::getBillingMonth)
                        .thenComparing(MeterReading::getCreatedAt))
                .map(MeterReading::getCurrentReading)
                .orElse(property.getInitialReading());
    }
}
