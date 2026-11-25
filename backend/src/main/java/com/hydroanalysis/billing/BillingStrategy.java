package com.hydroanalysis.billing;

import com.hydroanalysis.model.BillBreakdown;

/**
 * ABSTRACTION + POLYMORPHISM: the rest of the program only knows "a billing
 * strategy computes a bill from consumption". Which pricing rule runs is decided
 * by the concrete class that is plugged in (Strategy pattern).
 */
public interface BillingStrategy {

    /** Calculates the bill for the given monthly consumption in cubic meters. */
    BillBreakdown calculate(double consumption);

    /** Name shown in logs and documentation. */
    String getName();
}
