package com.hydroanalysis.api;

import com.hydroanalysis.exception.MethodNotAllowedException;
import com.hydroanalysis.model.PropertyMeter;
import com.hydroanalysis.service.PropertyService;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** /api/properties: list, view, register and delete properties. */
public class PropertyHandler extends BaseHandler {

    private final PropertyService service;

    public PropertyHandler(PropertyService service) {
        super("/api/properties");
        this.service = service;
    }

    @Override
    protected void route(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String id = idFromPath(exchange);

        switch (method) {
            case "GET" -> {
                if (id == null) {
                    List<Map<String, Object>> rows = new ArrayList<>();
                    for (PropertyMeter p : service.findAll()) rows.add(p.toMap());
                    sendJson(exchange, 200, rows);
                } else {
                    sendJson(exchange, 200, service.requireById(id).toMap());
                }
            }
            case "POST" -> {
                if (id != null) throw new MethodNotAllowedException(method);
                PropertyMeter created = service.register(readJsonBody(exchange));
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
