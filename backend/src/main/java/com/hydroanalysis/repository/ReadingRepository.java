package com.hydroanalysis.repository;

import com.hydroanalysis.model.MeterReading;

import java.nio.file.Path;
import java.util.Map;

/** Stores monthly meter readings in readings.json. */
public class ReadingRepository extends JsonFileRepository<MeterReading> {

    public ReadingRepository(Path file) {
        super(file);
    }

    @Override
    protected MeterReading fromStored(Map<String, Object> map) {
        return MeterReading.fromStored(map);
    }
}
