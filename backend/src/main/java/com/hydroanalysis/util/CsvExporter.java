package com.hydroanalysis.util;

import com.hydroanalysis.model.ComputedReadingReport;

import java.util.List;
import java.util.Locale;
import java.util.StringJoiner;

/** Turns reports into CSV text (same columns as the frontend export). */
public final class CsvExporter {

    private CsvExporter() {
    }

    public static String toCsv(List<ComputedReadingReport> reports, String currencySymbol) {
        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF'); // byte-order mark so Excel shows the currency symbol correctly
        sb.append(row(
                "Billing Month", "Property Name", "Meter Serial", "User Category",
                "Previous Reading (m3)", "Current Reading (m3)", "Consumption (m3)",
                "Estimated Bill (" + currencySymbol + ")", "Baseline Avg (m3)", "Variance (%)", "Usage Status"));

        for (ComputedReadingReport r : reports) {
            double deviation = r.getAnomaly().percentDeviation();
            sb.append(row(
                    r.getReading().getBillingMonth(),
                    r.getProperty().getPropertyName(),
                    r.getProperty().getMeterSerial(),
                    r.getProperty().getRole().getLabel(),
                    two(r.getReading().getPreviousReading()),
                    two(r.getReading().getCurrentReading()),
                    two(r.getConsumption()),
                    two(r.getBill().estimatedBill()),
                    two(r.getAnomaly().historicalAverage()),
                    (deviation >= 0 ? "+" : "") + String.format(Locale.US, "%.1f", deviation) + "%",
                    r.getAnomaly().unusualHigh() ? "Unusual High Consumption" : "Normal"));
        }
        return sb.toString();
    }

    private static String two(double value) {
        return String.format(Locale.US, "%.2f", value);
    }

    private static String row(String... cells) {
        StringJoiner joiner = new StringJoiner(",", "", "\n");
        for (String cell : cells) {
            joiner.add(escape(cell));
        }
        return joiner.toString();
    }

    private static String escape(String cell) {
        if (cell.contains(",") || cell.contains("\"") || cell.contains("\n")) {
            return "\"" + cell.replace("\"", "\"\"") + "\"";
        }
        return cell;
    }
}
