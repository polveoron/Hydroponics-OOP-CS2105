package com.hydroanalysis.util;

import com.hydroanalysis.exception.ValidationException;

import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.Map;

/** Helpers that read and validate values coming from a JSON map. */
public final class Fields {

    private Fields() {
    }

    public static double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    @SuppressWarnings("unchecked")
    public static Map<String, Object> asMap(Object value) {
        if (value instanceof Map<?, ?> m) return (Map<String, Object>) m;
        throw new ValidationException("Expected a JSON object");
    }

    public static String requireText(String value, String field) {
        if (value == null || value.isBlank()) {
            throw new ValidationException(field + " is required");
        }
        return value.trim();
    }

    public static String requireString(Map<String, Object> map, String key) {
        Object v = map.get(key);
        if (!(v instanceof String s) || s.isBlank()) {
            throw new ValidationException(key + " is required");
        }
        return s.trim();
    }

    public static String optString(Map<String, Object> map, String key) {
        Object v = map.get(key);
        if (v instanceof String s && !s.isBlank()) return s.trim();
        return null;
    }

    public static double requireNumber(Map<String, Object> map, String key) {
        Double v = optNumber(map, key);
        if (v == null) throw new ValidationException(key + " is required and must be a number");
        return v;
    }

    public static Double optNumber(Map<String, Object> map, String key) {
        Object v = map.get(key);
        if (v == null) return null;
        if (v instanceof Number n) {
            double d = n.doubleValue();
            if (Double.isNaN(d) || Double.isInfinite(d)) throw new ValidationException(key + " must be a finite number");
            return d;
        }
        if (v instanceof String s && !s.isBlank()) {
            try {
                return Double.valueOf(s.trim());
            } catch (NumberFormatException e) {
                throw new ValidationException(key + " must be a number");
            }
        }
        throw new ValidationException(key + " must be a number");
    }

    public static Instant optInstant(Map<String, Object> map, String key) {
        String text = optString(map, key);
        if (text == null) return null;
        try {
            return Instant.parse(text);
        } catch (DateTimeParseException e) {
            throw new ValidationException(key + " must be an ISO-8601 timestamp");
        }
    }
}
