package com.hydroanalysis;

import com.hydroanalysis.analysis.AnomalyResult;
import com.hydroanalysis.analysis.HistoricalAverageDetector;
import com.hydroanalysis.billing.BillingStrategy;
import com.hydroanalysis.billing.FlatRateBillingStrategy;
import com.hydroanalysis.billing.TieredBillingStrategy;
import com.hydroanalysis.exception.HydroException;
import com.hydroanalysis.exception.NotFoundException;
import com.hydroanalysis.exception.ValidationException;
import com.hydroanalysis.model.*;

import java.util.List;

/**
 * Plain-Java test runner (no libraries needed).
 * Run: java -cp out com.hydroanalysis.SelfTest
 */
public class SelfTest {

    private static int passed = 0;
    private static int failed = 0;

    public static void main(String[] args) {
        RateConfig rates = RateConfig.defaults();

        check("Tiered bill, 10 m3 (all Tier 1)", close(new TieredBillingStrategy(rates).calculate(10).estimatedBill(), 10 * 23.82 + 150));
        check("Tiered bill, 29 m3 (20 Tier 1 + 9 Tier 2)", close(new TieredBillingStrategy(rates).calculate(29).estimatedBill(), 863.19));
        check("Tiered bill, 0 m3 is just the service fee", close(new TieredBillingStrategy(rates).calculate(0).estimatedBill(), 150));
        check("Negative consumption is treated as 0", close(new TieredBillingStrategy(rates).calculate(-5).estimatedBill(), 150));

        BillingStrategy flat = new FlatRateBillingStrategy(20, 100);
        check("Flat strategy, 10 m3", close(flat.calculate(10).estimatedBill(), 300));

        HistoricalAverageDetector detector = new HistoricalAverageDetector(30);
        AnomalyResult first = detector.evaluate(16, List.of());
        check("First reading is never flagged", !first.unusualHigh() && first.percentDeviation() == 0);
        AnomalyResult spike = detector.evaluate(29, List.of(16.0, 17.0, 16.0, 15.0));
        check("29 vs average 16 is flagged (+81.25%)", spike.unusualHigh() && close(spike.percentDeviation(), 81.25));
        AnomalyResult normal = detector.evaluate(18, List.of(16.0, 17.0, 16.0, 15.0));
        check("18 vs average 16 is NOT flagged (+12.5%)", !normal.unusualHigh());
        AnomalyResult exact = detector.evaluate(20.8, List.of(16.0));
        check("Exactly at the threshold (+30%) is flagged", exact.unusualHigh());

        MeterReading ok = new MeterReading("r1", null, "p1", "2026-10", 100, 129, null);
        check("Consumption = current - previous", close(ok.getConsumption(), 29));
        check("Current lower than previous is rejected", throwsValidation(() -> new MeterReading("r2", null, "p1", "2026-10", 100, 90, null)));
        check("Bad month format is rejected", throwsValidation(() -> new MeterReading("r3", null, "p1", "10/2026", 100, 110, null)));
        check("Negative reading is rejected", throwsValidation(() -> new MeterReading("r4", null, "p1", "2026-10", -1, 5, null)));

        check("RateConfig rejects negative rate", throwsValidation(() -> new RateConfig("P", -1, 20, 26, 150, 30)));
        check("RateConfig.merge keeps untouched fields", close(rates.merge(java.util.Map.of("monthlyServiceFee", 200.0)).getBaseRatePerCubicMeter(), 23.82));

        // Polymorphism: same call on the abstract type, different behaviour per subclass
        PropertyMeter house = PropertyMeterFactory.create(BeneficiaryRole.HOUSEHOLD_OWNER, "p1", null, "Home", "A St", "S-1", 0);
        PropertyMeter apartment = PropertyMeterFactory.create(BeneficiaryRole.APARTMENT_ADMINISTRATOR, "p2", null, "Tower", "B St", "S-2", 0);
        PropertyMeter shop = PropertyMeterFactory.create(BeneficiaryRole.SMALL_BUSINESS_OWNER, "p3", null, "Shop", "C St", "S-3", 0);
        check("Factory builds HouseholdMeter", house instanceof HouseholdMeter);
        check("Factory builds ApartmentMeter", apartment instanceof ApartmentMeter);
        check("Factory builds BusinessMeter", shop instanceof BusinessMeter);
        check("describe() is overridden per subclass", house.describe().startsWith("Home") && apartment.describe().startsWith("Apartment") && shop.describe().startsWith("Business"));
        check("Each subclass has its own usage profile", !house.getUsageProfile().equals(shop.getUsageProfile()));
        check("Blank property name is rejected", throwsValidation(() -> PropertyMeterFactory.create(BeneficiaryRole.HOUSEHOLD_OWNER, "p9", null, " ", "A", "S", 0)));
        check("Unknown role label is rejected", throwsValidation(() -> BeneficiaryRole.fromLabel("Wizard")));

        // Polymorphic exceptions
        HydroException[] errors = {new ValidationException("x"), new NotFoundException("Thing", "1")};
        check("Exceptions report their own HTTP status", errors[0].getStatus() == 400 && errors[1].getStatus() == 404);

        System.out.println();
        System.out.println(passed + " passed, " + failed + " failed");
        if (failed > 0) System.exit(1);
    }

    private static boolean close(double a, double b) {
        return Math.abs(a - b) < 0.005;
    }

    private static boolean throwsValidation(Runnable action) {
        try {
            action.run();
            return false;
        } catch (ValidationException e) {
            return true;
        }
    }

    private static void check(String name, boolean condition) {
        if (condition) passed++; else failed++;
        System.out.println((condition ? "PASS  " : "FAIL  ") + name);
    }
}
