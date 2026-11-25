package com.hydroanalysis.api;

import com.hydroanalysis.exception.MethodNotAllowedException;
import com.hydroanalysis.service.RateService;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;

/** /api/rates: read and update tariffs and the anomaly sensitivity. */
public class RateHandler extends BaseHandler {

    private final RateService service;

    public RateHandler(RateService service) {
        super("/api/rates");
        this.service = service;
    }

    @Override
    protected void route(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        if (idFromPath(exchange) != null) throw new MethodNotAllowedException(method);

        switch (method) {
            case "GET" -> sendJson(exchange, 200, service.get().toMap());
            case "PUT" -> sendJson(exchange, 200, service.update(readJsonBody(exchange)).toMap());
            default -> throw new MethodNotAllowedException(method);
        }
    }
}
