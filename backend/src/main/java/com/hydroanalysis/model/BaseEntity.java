package com.hydroanalysis.model;

import com.hydroanalysis.exception.ValidationException;

import java.time.Instant;
import java.util.Map;
import java.util.Objects;

/**
 * ABSTRACTION + INHERITANCE: everything stored by the system has an id and a
 * creation time. PropertyMeter and MeterReading extend this class and only
 * add what is specific to them.
 *
 * ENCAPSULATION: fields are private and final, so an entity can never be
 * changed into an invalid state after it is constructed.
 */
public abstract class BaseEntity {

    private final String id;
    private final Instant createdAt;

    protected BaseEntity(String id, Instant createdAt) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("id is required");
        }
        this.id = id;
        this.createdAt = createdAt == null ? Instant.now() : createdAt;
    }

    public String getId() {
        return id;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    /** Human-readable type name, e.g. "PropertyMeter". Each subclass supplies its own. */
    public abstract String getEntityType();

    /** JSON-friendly view of the entity (same field names the React frontend uses). */
    public abstract Map<String, Object> toMap();

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        return id.equals(((BaseEntity) o).id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(getClass(), id);
    }

    @Override
    public String toString() {
        return getEntityType() + "[" + id + "]";
    }
}
