package com.hydroanalysis.model;

import com.hydroanalysis.exception.ValidationException;
import com.hydroanalysis.util.Fields;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Tariff and alert settings. Immutable (ENCAPSULATION): to change a setting you
 * build a new RateConfig with {@link #merge(Map)}, and the constructor rejects bad values.
 */
public class RateConfig {

    private final String currencySymbol;
    private final double baseRatePerCubicMeter;     // Tier 1 rate per m3
    private final double tierThresholdCubicMeters;  // monthly m3 after which Tier 2 applies
    private final double tierTwoRatePerCubicMeter;  // Tier 2 rate per m3
    private final double monthlyServiceFee;         // fixed monthly charge
    private final double anomalyThresholdPercent;   // % above historical average flagged as unusual

    public RateConfig(String currencySymbol, double baseRatePerCubicMeter, double tierThresholdCubicMeters,
                      double tierTwoRatePerCubicMeter, double monthlyServiceFee, double anomalyThresholdPercent) {
        this.currencySymbol = Fields.requireText(currencySymbol, "currencySymbol");
        requireNotNegative(baseRatePerCubicMeter, "baseRatePerCubicMeter");
        requireNotNegative(tierThresholdCubicMeters, "tierThresholdCubicMeters");
        requireNotNegative(tierTwoRatePerCubicMeter, "tierTwoRatePerCubicMeter");
        requireNotNegative(monthlyServiceFee, "monthlyServiceFee");
        requireNotNegative(anomalyThresholdPercent, "anomalyThresholdPercent");
        this.baseRatePerCubicMeter = baseRatePerCubicMeter;
        this.tierThresholdCubicMeters = tierThresholdCubicMeters;
        this.tierTwoRatePerCubicMeter = tierTwoRatePerCubicMeter;
        this.monthlyServiceFee = monthlyServiceFee;
        this.anomalyThresholdPercent = anomalyThresholdPercent;
    }

    private static void requireNotNegative(double value, String field) {
        if (value < 0) throw new ValidationException(field + " cannot be negative");
    }

    /** Default tariff (same values as the frontend). */
    public static RateConfig defaults() {
        return new RateConfig("\u20B1", 23.82, 20, 26.31, 150, 30);
    }

    /** Returns a new config where every field present in the map replaces the current value. */
    public RateConfig merge(Map<String, Object> changes) {
        String symbol = Fields.optString(changes, "currencySymbol");
        Double base = Fields.optNumber(changes, "baseRatePerCubicMeter");
        Double threshold = Fields.optNumber(changes, "tierThresholdCubicMeters");
        Double tierTwo = Fields.optNumber(changes, "tierTwoRatePerCubicMeter");
        Double fee = Fields.optNumber(changes, "monthlyServiceFee");
        Double anomaly = Fields.optNumber(changes, "anomalyThresholdPercent");
        return new RateConfig(
                symbol != null ? symbol : currencySymbol,
                base != null ? base : baseRatePerCubicMeter,
                threshold != null ? threshold : tierThresholdCubicMeters,
                tierTwo != null ? tierTwo : tierTwoRatePerCubicMeter,
                fee != null ? fee : monthlyServiceFee,
                anomaly != null ? anomaly : anomalyThresholdPercent);
    }

    public static RateConfig fromStored(Map<String, Object> map) {
        return defaults().merge(map);
    }

    public String getCurrencySymbol() {
        return currencySymbol;
    }

    public double getBaseRatePerCubicMeter() {
        return baseRatePerCubicMeter;
    }

    public double getTierThresholdCubicMeters() {
        return tierThresholdCubicMeters;
    }

    public double getTierTwoRatePerCubicMeter() {
        return tierTwoRatePerCubicMeter;
    }

    public double getMonthlyServiceFee() {
        return monthlyServiceFee;
    }

    public double getAnomalyThresholdPercent() {
        return anomalyThresholdPercent;
    }

    public Map<String, Object> toMap() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("currencySymbol", currencySymbol);
        map.put("baseRatePerCubicMeter", baseRatePerCubicMeter);
        map.put("tierThresholdCubicMeters", tierThresholdCubicMeters);
        map.put("tierTwoRatePerCubicMeter", tierTwoRatePerCubicMeter);
        map.put("monthlyServiceFee", monthlyServiceFee);
        map.put("anomalyThresholdPercent", anomalyThresholdPercent);
        return map;
    }
}
