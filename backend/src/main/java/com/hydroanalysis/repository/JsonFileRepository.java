package com.hydroanalysis.repository;

import com.hydroanalysis.model.BaseEntity;
import com.hydroanalysis.util.Fields;
import com.hydroanalysis.util.Json;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Predicate;

/**
 * Keeps entities in memory and writes them to a JSON file after every change.
 *
 * INHERITANCE + ABSTRACTION: all storage logic lives here once. A subclass only
 * has to say how to turn a stored JSON map back into its entity type ({@link #fromStored}).
 */
public abstract class JsonFileRepository<T extends BaseEntity> implements Repository<T> {

    private final Path file;
    private final Map<String, T> items = new LinkedHashMap<>();

    protected JsonFileRepository(Path file) {
        this.file = file;
    }

    /** Converts one stored JSON object back into an entity. */
    protected abstract T fromStored(Map<String, Object> map);

    /** Loads the file, or writes the seed data if the file does not exist yet. */
    public synchronized void load(List<T> seed) {
        items.clear();
        if (Files.exists(file)) {
            try {
                Object parsed = Json.parse(Files.readString(file, StandardCharsets.UTF_8));
                if (!(parsed instanceof List<?> list)) {
                    throw new IllegalStateException("Expected a JSON array in " + file);
                }
                for (Object element : list) {
                    T entity = fromStored(Fields.asMap(element));
                    items.put(entity.getId(), entity);
                }
            } catch (IOException e) {
                throw new UncheckedIOException("Could not read " + file, e);
            }
        } else {
            for (T entity : seed) {
                items.put(entity.getId(), entity);
            }
            persist();
        }
    }

    @Override
    public synchronized List<T> findAll() {
        return new ArrayList<>(items.values());
    }

    @Override
    public synchronized Optional<T> findById(String id) {
        return Optional.ofNullable(items.get(id));
    }

    @Override
    public synchronized T save(T entity) {
        items.put(entity.getId(), entity);
        persist();
        return entity;
    }

    @Override
    public synchronized boolean deleteById(String id) {
        boolean removed = items.remove(id) != null;
        if (removed) persist();
        return removed;
    }

    @Override
    public synchronized int deleteIf(Predicate<T> condition) {
        int before = items.size();
        items.values().removeIf(condition);
        int removed = before - items.size();
        if (removed > 0) persist();
        return removed;
    }

    @Override
    public synchronized void replaceAll(List<T> entities) {
        items.clear();
        for (T entity : entities) {
            items.put(entity.getId(), entity);
        }
        persist();
    }

    private void persist() {
        try {
            if (file.getParent() != null) Files.createDirectories(file.getParent());
            List<Map<String, Object>> rows = new ArrayList<>();
            for (T entity : items.values()) {
                rows.add(entity.toMap());
            }
            Files.writeString(file, Json.stringify(rows), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Could not write " + file, e);
        }
    }
}
