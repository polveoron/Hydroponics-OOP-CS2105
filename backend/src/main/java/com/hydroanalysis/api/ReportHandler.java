package com.hydroanalysis.api;

import com.hydroanalysis.exception.MethodNotAllowedException;
import com.hydroanalysis.exception.NotFoundException;
import com.hydroanalysis.model.ComputedReadingReport;
import com.hydroanalysis.service.RateService;
import com.hydroanalysis.service.ReportService;
import com.hydroanalysis.util.CsvExporter;
import com.hydroanalysis.util.Fields;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/**
 * /api/reports          - consumption, bill and spike flag for every reading
 * /api/reports/summary  - dashboard totals and the monthly chart data
 * /api/reports/csv      - the same rows as a downloadable CSV file
 *
 * Optional query filters: role, propertyId, search, unusualOnly=true
 */
public class ReportHandler extends BaseHandler {

    private final ReportService reports;
    private final RateService rates;

    public ReportHandler(ReportService reports, RateService rates) {
        super("/api/reports");
        this.reports = reports;
        this.rates = rates;
    }

    @Override
    protected void route(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        if (!"GET".equals(method)) throw new MethodNotAllowedException(method);

        String sub = idFromPath(exchange);
        List<ComputedReadingReport> rows = filteredReports(queryParams(exchange));

        if (sub == null) {
            List<Map<String, Object>> json = new ArrayList<>();
            for (ComputedReadingReport r : rows) json.add(r.toMap());
            sendJson(exchange, 200, json);
        } else if (sub.equals("summary")) {
            sendJson(exchange, 200, summarize(rows));
        } else if (sub.equals("csv")) {
            String csv = CsvExporter.toCsv(rows, rates.get().getCurrencySymbol());
            exchange.getResponseHeaders().set("Content-Disposition",
                    "attachment; filename=\"hydro-analysis-report-" + LocalDate.now() + ".csv\"");
            sendText(exchange, 200, "text/csv; charset=utf-8", csv);
        } else {
            throw new NotFoundException("Report endpoint", sub);
        }
    }

    private List<ComputedReadingReport> filteredReports(Map<String, String> query) {
        return reports.filter(reports.buildAll(),
                query.get("role"),
                query.get("propertyId"),
                query.get("search"),
                "true".equalsIgnoreCase(query.get("unusualOnly")));
    }

    private Map<String, Object> summarize(List<ComputedReadingReport> rows) {
        double totalConsumption = 0;
        double totalBill = 0;
        int unusual = 0;
        // month -> {consumption, bill, unusual}; TreeMap keeps months in order for the chart
        Map<String, double[]> byMonth = new TreeMap<>();

        for (ComputedReadingReport r : rows) {
            totalConsumption += r.getConsumption();
            totalBill += r.getBill().estimatedBill();
            if (r.getAnomaly().unusualHigh()) unusual++;
            double[] bucket = byMonth.computeIfAbsent(r.getReading().getBillingMonth(), k -> new double[3]);
            bucket[0] += r.getConsumption();
            bucket[1] += r.getBill().estimatedBill();
            if (r.getAnomaly().unusualHigh()) bucket[2]++;
        }

        List<Map<String, Object>> months = new ArrayList<>();
        for (Map.Entry<String, double[]> e : byMonth.entrySet()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("billingMonth", e.getKey());
            m.put("consumption", Fields.round2(e.getValue()[0]));
            m.put("estimatedBill", Fields.round2(e.getValue()[1]));
            m.put("unusualCount", (int) e.getValue()[2]);
            months.add(m);
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("readingCount", rows.size());
        summary.put("totalConsumption", Fields.round2(totalConsumption));
        summary.put("totalEstimatedBill", Fields.round2(totalBill));
        summary.put("unusualCount", unusual);
        summary.put("monthly", months);
        return summary;
    }
}
