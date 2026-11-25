package com.hydroanalysis.repository;

import com.hydroanalysis.model.PropertyMeter;
import com.hydroanalysis.model.PropertyMeterFactory;

import java.nio.file.Path;
import java.util.Map;

/** Stores registered properties in properties.json. */
public class PropertyRepository extends JsonFileRepository<PropertyMeter> {

    public PropertyRepository(Path file) {
        super(file);
    }

    @Override
    protected PropertyMeter fromStored(Map<String, Object> map) {
        return PropertyMeterFactory.fromStored(map);
    }
}
