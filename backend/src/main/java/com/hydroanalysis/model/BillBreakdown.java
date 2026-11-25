package com.hydroanalysis.model;

/** The parts of one estimated water bill. */
public record BillBreakdown(double baseCharge, double tierTwoCharge, double serviceFee, double estimatedBill) {
}
