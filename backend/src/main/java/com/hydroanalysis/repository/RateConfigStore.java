package com.hydroanalysis.repository;

import com.hydroanalysis.model.RateConfig;
import com.hydroanalysis.util.Fields;
import com.hydroanalysis.util.Json;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

/** Keeps the single RateConfig in rates.json. */
public class RateConfigStore {

    private final Path file;
    private RateConfig current = RateConfig.defaults();

    public RateConfigStore(Path file) {
        this.file = file;
    }

    public synchronized void load() {
        if (Files.exists(file)) {
            try {
                current = RateConfig.fromStored(Fields.asMap(Json.parse(Files.readString(file, StandardCharsets.UTF_8))));
            } catch (IOException e) {
                throw new UncheckedIOException("Could not read " + file, e);
            }
        } else {
            current = RateConfig.defaults();
            persist();
        }
    }

    public synchronized RateConfig get() {
        return current;
    }

    public synchronized RateConfig save(RateConfig config) {
        current = config;
        persist();
        return current;
    }

    private void persist() {
        try {
            if (file.getParent() != null) Files.createDirectories(file.getParent());
            Files.writeString(file, Json.stringify(current.toMap()), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Could not write " + file, e);
        }
    }
}
