package com.hydroanalysis.analysis;

import java.util.List;

/** ABSTRACTION: any rule that can judge whether a month's consumption looks unusual. */
public interface AnomalyDetector {

    /**
     * @param consumption      this month's consumption (m3)
     * @param priorConsumption consumption of the same meter in earlier months, oldest first
     */
    AnomalyResult evaluate(double consumption, List<Double> priorConsumption);
}
