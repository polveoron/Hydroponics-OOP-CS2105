package com.hydroanalysis.model;

import com.hydroanalysis.analysis.AnomalyResult;

import java.util.LinkedHashMap;
import java.util.Map;

/** A reading together with its consumption, estimated bill and anomaly result. */
public class ComputedReadingReport {

    private final MeterReading reading;
    private final PropertyMeter property;
    private final BillBreakdown bill;
    private final AnomalyResult anomaly;

    public ComputedReadingReport(MeterReading reading, PropertyMeter property,
                                 BillBreakdown bill, AnomalyResult anomaly) {
        this.reading = reading;
        this.property = property;
        this.bill = bill;
        this.anomaly = anomaly;
    }

    public MeterReading getReading() {
        return reading;
    }

    public PropertyMeter getProperty() {
        return property;
    }

    public double getConsumption() {
        return reading.getConsumption();
    }

    public BillBreakdown getBill() {
        return bill;
    }

    public AnomalyResult getAnomaly() {
        return anomaly;
    }

    public Map<String, Object> toMap() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("reading", reading.toMap());
        map.put("property", property.toMap());
        map.put("consumption", getConsumption());
        map.put("baseCharge", bill.baseCharge());
        map.put("tierTwoCharge", bill.tierTwoCharge());
        map.put("serviceFee", bill.serviceFee());
        map.put("estimatedBill", bill.estimatedBill());
        map.put("historicalAverage", anomaly.historicalAverage());
        map.put("percentDeviation", anomaly.percentDeviation());
        map.put("isUnusualHigh", anomaly.unusualHigh());
        return map;
    }
}
