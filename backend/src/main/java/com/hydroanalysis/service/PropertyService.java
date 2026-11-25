package com.hydroanalysis.service;

import com.hydroanalysis.exception.NotFoundException;
import com.hydroanalysis.exception.ValidationException;
import com.hydroanalysis.model.PropertyMeter;
import com.hydroanalysis.model.PropertyMeterFactory;
import com.hydroanalysis.repository.PropertyRepository;
import com.hydroanalysis.repository.ReadingRepository;

import java.util.List;
import java.util.Map;

/** Business rules for registering and removing properties and their meters. */
public class PropertyService {

    private final PropertyRepository properties;
    private final ReadingRepository readings;

    public PropertyService(PropertyRepository properties, ReadingRepository readings) {
        this.properties = properties;
        this.readings = readings;
    }

    public List<PropertyMeter> findAll() {
        return properties.findAll();
    }

    public PropertyMeter requireById(String id) {
        return properties.findById(id).orElseThrow(() -> new NotFoundException("Property", id));
    }

    public PropertyMeter register(Map<String, Object> body) {
        PropertyMeter property = PropertyMeterFactory.fromRequest(body);
        boolean serialTaken = properties.findAll().stream()
                .anyMatch(p -> p.getMeterSerial().equalsIgnoreCase(property.getMeterSerial()));
        if (serialTaken) {
            throw new ValidationException("A meter with serial " + property.getMeterSerial() + " is already registered");
        }
        return properties.save(property);
    }

    /** Deleting a property also deletes all of its readings. */
    public void delete(String id) {
        if (!properties.deleteById(id)) {
            throw new NotFoundException("Property", id);
        }
        readings.deleteIf(r -> r.getPropertyId().equals(id));
    }
}
