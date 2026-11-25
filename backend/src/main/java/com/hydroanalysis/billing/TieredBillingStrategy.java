package com.hydroanalysis.billing;

import com.hydroanalysis.model.BillBreakdown;
import com.hydroanalysis.model.RateConfig;
import com.hydroanalysis.util.Fields;

/** Tier 1 rate up to the threshold, Tier 2 rate above it, plus a fixed service fee. */
public class TieredBillingStrategy implements BillingStrategy {

    private final double baseRate;
    private final double threshold;
    private final double tierTwoRate;
    private final double serviceFee;

    public TieredBillingStrategy(RateConfig config) {
        this.baseRate = config.getBaseRatePerCubicMeter();
        this.threshold = config.getTierThresholdCubicMeters();
        this.tierTwoRate = config.getTierTwoRatePerCubicMeter();
        this.serviceFee = config.getMonthlyServiceFee();
    }

    @Override
    public BillBreakdown calculate(double consumption) {
        double usage = Math.max(0, consumption);
        double tierOneVolume = Math.min(usage, threshold);
        double tierTwoVolume = Math.max(0, usage - threshold);

        double baseCharge = Fields.round2(tierOneVolume * baseRate);
        double tierTwoCharge = Fields.round2(tierTwoVolume * tierTwoRate);
        double total = Fields.round2(baseCharge + tierTwoCharge + serviceFee);
        return new BillBreakdown(baseCharge, tierTwoCharge, serviceFee, total);
    }

    @Override
    public String getName() {
        return "Tiered";
    }
}
