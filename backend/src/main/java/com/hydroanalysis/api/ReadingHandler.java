package com.hydroanalysis.api;

import com.hydroanalysis.exception.MethodNotAllowedException;
import com.hydroanalysis.model.MeterReading;
import com.hydroanalysis.service.ReadingService;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** /api/readings: list, record and delete monthly meter readings. */
public class ReadingHandler extends BaseHandler {

    private final ReadingService service;

    public ReadingHandler(ReadingService service) {
        super("/api/readings");
        this.service = service;
    }

    @Override
    protected void route(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String id = idFromPath(exchange);

        switch (method) {
            case "GET" -> {
                if (id != null) throw new MethodNotAllowedException(method);
                String propertyId = queryParams(exchange).get("propertyId");
                List<Map<String, Object>> rows = new ArrayList<>();
                for (MeterReading r : service.findAll()) {
                    if (propertyId == null || r.getPropertyId().equals(propertyId)) rows.add(r.toMap());
                }
                sendJson(exchange, 200, rows);
            }
            case "POST" -> {
                if (id != null) throw new MethodNotAllowedException(method);
                MeterReading created = service.record(readJsonBody(exchange));
                sendJson(exchange, 201, created.toMap());
            }
            case "DELETE" -> {
                if (id == null) throw new MethodNotAllowedException(method);
                service.delete(id);
                sendNoContent(exchange);
            }
            default -> throw new MethodNotAllowedException(method);
        }
    }
}
