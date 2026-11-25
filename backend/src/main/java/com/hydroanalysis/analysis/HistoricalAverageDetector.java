package com.hydroanalysis.analysis;

import java.util.List;

/**
 * Flags a month as unusual when consumption is at least {@code thresholdPercent}
 * above the average of the meter's earlier months.
 * The first reading of a meter has no history, so it is never flagged.
 */
public class HistoricalAverageDetector implements AnomalyDetector {

    private final double thresholdPercent;

    public HistoricalAverageDetector(double thresholdPercent) {
        this.thresholdPercent = thresholdPercent;
    }

    @Override
    public AnomalyResult evaluate(double consumption, List<Double> priorConsumption) {
        if (priorConsumption.isEmpty()) {
            return new AnomalyResult(consumption, 0, false);
        }
        double sum = 0;
        for (double value : priorConsumption) {
            sum += value;
        }
        double average = sum / priorConsumption.size();
        if (average <= 0) {
            return new AnomalyResult(average, 0, false);
        }
        double deviation = ((consumption - average) / average) * 100.0;
        return new AnomalyResult(average, deviation, deviation >= thresholdPercent);
    }
}
