package com.hydroanalysis.service;

import com.hydroanalysis.analysis.AnomalyDetector;
import com.hydroanalysis.analysis.AnomalyResult;
import com.hydroanalysis.analysis.HistoricalAverageDetector;
import com.hydroanalysis.billing.BillingStrategy;
import com.hydroanalysis.billing.TieredBillingStrategy;
import com.hydroanalysis.model.BeneficiaryRole;
import com.hydroanalysis.model.BillBreakdown;
import com.hydroanalysis.model.ComputedReadingReport;
import com.hydroanalysis.model.MeterReading;
import com.hydroanalysis.model.PropertyMeter;
import com.hydroanalysis.model.RateConfig;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;

/**
 * Builds the monthly reports: consumption, estimated bill and spike detection.
 *
 * The billing rule and the anomaly rule are passed in as factories of the
 * interfaces BillingStrategy and AnomalyDetector, so this class works with any
 * implementation (POLYMORPHISM / dependency injection).
 */
public class ReportService {

    private final PropertyService propertyService;
    private final ReadingService readingService;
    private final RateService rateService;
    private final Function<RateConfig, BillingStrategy> billingFactory;
    private final Function<RateConfig, AnomalyDetector> detectorFactory;

    public ReportService(PropertyService propertyService, ReadingService readingService, RateService rateService) {
        this(propertyService, readingService, rateService,
                TieredBillingStrategy::new,
                config -> new HistoricalAverageDetector(config.getAnomalyThresholdPercent()));
    }

    public ReportService(PropertyService propertyService, ReadingService readingService, RateService rateService,
                         Function<RateConfig, BillingStrategy> billingFactory,
                         Function<RateConfig, AnomalyDetector> detectorFactory) {
        this.propertyService = propertyService;
        this.readingService = readingService;
        this.rateService = rateService;
        this.billingFactory = billingFactory;
        this.detectorFactory = detectorFactory;
    }

    /** All reports, newest month first. */
    public List<ComputedReadingReport> buildAll() {
        return build(propertyService.findAll(), readingService.findAll(), rateService.get());
    }

    public List<ComputedReadingReport> build(List<PropertyMeter> properties, List<MeterReading> readings,
                                             RateConfig rates) {
        Map<String, PropertyMeter> propertyById = new HashMap<>();
        for (PropertyMeter p : properties) {
            propertyById.put(p.getId(), p);
        }
        BillingStrategy billing = billingFactory.apply(rates);
        AnomalyDetector detector = detectorFactory.apply(rates);

        // Oldest first, so each reading is compared only with EARLIER months of the same meter.
        List<MeterReading> chronological = new ArrayList<>(readings);
        chronological.sort(Comparator.comparing(MeterReading::getBillingMonth)
                .thenComparing(MeterReading::getCreatedAt));

        Map<String, List<Double>> priorByProperty = new HashMap<>();
        List<ComputedReadingReport> reports = new ArrayList<>();

        for (MeterReading reading : chronological) {
            PropertyMeter property = propertyById.get(reading.getPropertyId());
            if (property == null) continue;

            double consumption = reading.getConsumption();
            BillBreakdown bill = billing.calculate(consumption);
            List<Double> history = priorByProperty.computeIfAbsent(property.getId(), k -> new ArrayList<>());
            AnomalyResult anomaly = detector.evaluate(consumption, history);
            history.add(consumption);

            reports.add(new ComputedReadingReport(reading, property, bill, anomaly));
        }

        reports.sort(Comparator
                .comparing((ComputedReadingReport r) -> r.getReading().getBillingMonth()).reversed()
                .thenComparing(Comparator.comparing((ComputedReadingReport r) -> r.getReading().getCreatedAt()).reversed()));
        return reports;
    }

    /** Applies the optional filters of the reports screen. Any filter may be null. */
    public List<ComputedReadingReport> filter(List<ComputedReadingReport> reports, String role,
                                              String propertyId, String search, boolean unusualOnly) {
        BeneficiaryRole roleFilter = (role == null || role.isBlank() || role.equalsIgnoreCase("all"))
                ? null : BeneficiaryRole.fromLabel(role);
        String needle = (search == null || search.isBlank()) ? null : search.trim().toLowerCase(Locale.ROOT);

        List<ComputedReadingReport> result = new ArrayList<>();
        for (ComputedReadingReport r : reports) {
            if (roleFilter != null && r.getProperty().getRole() != roleFilter) continue;
            if (propertyId != null && !propertyId.isBlank() && !r.getProperty().getId().equals(propertyId)) continue;
            if (unusualOnly && !r.getAnomaly().unusualHigh()) continue;
            if (needle != null && !matches(r, needle)) continue;
            result.add(r);
        }
        return result;
    }

    private static boolean matches(ComputedReadingReport r, String needle) {
        return r.getProperty().getPropertyName().toLowerCase(Locale.ROOT).contains(needle)
                || r.getProperty().getMeterSerial().toLowerCase(Locale.ROOT).contains(needle)
                || r.getProperty().getAddressOrUnit().toLowerCase(Locale.ROOT).contains(needle)
                || r.getReading().getBillingMonth().contains(needle);
    }
}
