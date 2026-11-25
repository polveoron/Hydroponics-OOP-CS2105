package com.hydroanalysis.util;

import com.hydroanalysis.model.BeneficiaryRole;
import com.hydroanalysis.model.MeterReading;
import com.hydroanalysis.model.PropertyMeter;
import com.hydroanalysis.model.PropertyMeterFactory;

import java.time.Instant;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

/** Demo data used the first time the server starts (same data as the frontend). */
public final class SeedData {

    private SeedData() {
    }

    public static List<PropertyMeter> properties() {
        return List.of(
                PropertyMeterFactory.create(BeneficiaryRole.HOUSEHOLD_OWNER, "prop-teyvat",
                        Instant.parse("2026-09-01T08:00:00Z"), "Teyvat", "67 Liyue Harbor", "WM-1048-A", 1210),
                PropertyMeterFactory.create(BeneficiaryRole.APARTMENT_ADMINISTRATOR, "prop-harborview",
                        Instant.parse("2026-05-01T08:05:00Z"), "Spina Di Rosula", "128 Poisson, Fontaine", "WM-2290-B", 8420),
                PropertyMeterFactory.create(BeneficiaryRole.SMALL_BUSINESS_OWNER, "prop-bluefin",
                        Instant.parse("2026-05-01T08:10:00Z"), "Bluefin Artisanal Bakery", "310 Pier St, Suite 2", "WM-3315-C", 3150),
                PropertyMeterFactory.create(BeneficiaryRole.PROPERTY_MANAGER, "prop-westside",
                        Instant.parse("2026-05-01T08:15:00Z"), "Westside Commercial Plaza", "500 Harbor Ave", "WM-4472-D", 14800));
    }

    public static List<MeterReading> readings() {
        List<MeterReading> list = new ArrayList<>();
        // Teyvat: ~15-17 m3, spike to 29 m3 in October
        add(list, "prop-teyvat", "rd-oak", YearMonth.of(2026, 6), 1210, 10, new double[]{16, 17, 16, 15, 29},
                new String[]{"Regular monthly read", null, null, null, "Irrigation valve check recommended"});
        // Spina Di Rosula: consistent ~94-98 m3
        add(list, "prop-harborview", "rd-har", YearMonth.of(2026, 6), 8420, 11, new double[]{94, 98, 94, 95, 95}, null);
        // Bluefin bakery: ~34-37 m3, spike to 56 m3 in October
        add(list, "prop-bluefin", "rd-blu", YearMonth.of(2026, 7), 3150, 14, new double[]{35, 37, 34, 56},
                new String[]{null, null, null, "Dishwasher intake line inspected"});
        // Westside plaza: ~64-68 m3
        add(list, "prop-westside", "rd-wes", YearMonth.of(2026, 7), 14800, 16, new double[]{66, 64, 68, 65}, null);
        return list;
    }

    private static void add(List<MeterReading> out, String propertyId, String idPrefix, YearMonth start,
                            double startReading, int hour, double[] monthlyUsage, String[] notes) {
        double previous = startReading;
        YearMonth month = start;
        for (int i = 0; i < monthlyUsage.length; i++) {
            double current = previous + monthlyUsage[i];
            Instant recordedAt = Instant.parse(String.format("%s-%02dT%02d:00:00Z",
                    month, month.atEndOfMonth().getDayOfMonth(), hour));
            String id = String.format("%s-%02d", idPrefix, month.getMonthValue());
            String note = notes == null ? null : notes[i];
            out.add(new MeterReading(id, recordedAt, propertyId, month.toString(), previous, current, note));
            previous = current;
            month = month.plusMonths(1);
        }
    }
}
