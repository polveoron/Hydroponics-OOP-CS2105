package com.hydroanalysis.billing;

import com.hydroanalysis.model.BillBreakdown;
import com.hydroanalysis.util.Fields;

/**
 * Alternative pricing rule: one rate for every cubic meter. It is not used by default,
 * but because it implements the same interface it can replace TieredBillingStrategy
 * without changing any other code (shows POLYMORPHISM and the Open/Closed principle).
 */
public class FlatRateBillingStrategy implements BillingStrategy {

    private final double ratePerCubicMeter;
    private final double serviceFee;

    public FlatRateBillingStrategy(double ratePerCubicMeter, double serviceFee) {
        this.ratePerCubicMeter = ratePerCubicMeter;
        this.serviceFee = serviceFee;
    }

    @Override
    public BillBreakdown calculate(double consumption) {
        double usage = Math.max(0, consumption);
        double baseCharge = Fields.round2(usage * ratePerCubicMeter);
        return new BillBreakdown(baseCharge, 0, serviceFee, Fields.round2(baseCharge + serviceFee));
    }

    @Override
    public String getName() {
        return "Flat rate";
    }
}
