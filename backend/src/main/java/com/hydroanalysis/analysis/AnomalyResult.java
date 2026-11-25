package com.hydroanalysis.analysis;

/** Outcome of checking one reading against the meter's history. */
public record AnomalyResult(double historicalAverage, double percentDeviation, boolean unusualHigh) {
}
