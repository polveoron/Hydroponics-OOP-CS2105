package com.hydroanalysis.api;

import com.hydroanalysis.exception.HydroException;
import com.hydroanalysis.exception.ValidationException;
import com.hydroanalysis.util.Fields;
import com.hydroanalysis.util.Json;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.io.OutputStream;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * ABSTRACTION + INHERITANCE (Template Method pattern): this class does the work
 * every endpoint needs (CORS, error-to-status mapping, JSON in and out). A
 * subclass only implements {@link #route(HttpExchange)} for its own URL.
 */
public abstract class BaseHandler implements HttpHandler {

    private final String basePath;

    protected BaseHandler(String basePath) {
        this.basePath = basePath;
    }

    /** Handles one request for the subclass's endpoint. */
    protected abstract void route(HttpExchange exchange) throws IOException;

    @Override
    public final void handle(HttpExchange exchange) throws IOException {
        try {
            addCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            route(exchange);
        } catch (HydroException e) {
            // POLYMORPHISM: each exception type reports its own status code
            sendJson(exchange, e.getStatus(), Map.of("error", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            sendJson(exchange, 500, Map.of("error", "Internal server error"));
        } finally {
            exchange.close();
        }
    }

    // ---------------------------------------------------------------- request helpers

    /** The part of the URL after the base path (e.g. the id in /api/properties/{id}), or null. */
    protected String idFromPath(HttpExchange exchange) {
        String path = exchange.getRequestURI().getPath();
        String rest = path.length() > basePath.length() ? path.substring(basePath.length()) : "";
        rest = rest.replaceAll("^/+", "").replaceAll("/+$", "");
        return rest.isEmpty() ? null : URLDecoder.decode(rest, StandardCharsets.UTF_8);
    }

    protected Map<String, String> queryParams(HttpExchange exchange) {
        Map<String, String> params = new LinkedHashMap<>();
        String query = exchange.getRequestURI().getRawQuery();
        if (query == null || query.isBlank()) return params;
        for (String pair : query.split("&")) {
            int eq = pair.indexOf('=');
            String key = eq < 0 ? pair : pair.substring(0, eq);
            String value = eq < 0 ? "" : pair.substring(eq + 1);
            params.put(URLDecoder.decode(key, StandardCharsets.UTF_8), URLDecoder.decode(value, StandardCharsets.UTF_8));
        }
        return params;
    }

    protected Map<String, Object> readJsonBody(HttpExchange exchange) throws IOException {
        String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        if (body.isBlank()) {
            throw new ValidationException("Request body is required");
        }
        try {
            return Fields.asMap(Json.parse(body));
        } catch (IllegalArgumentException e) {
            throw new ValidationException("Invalid JSON: " + e.getMessage());
        }
    }

    // ---------------------------------------------------------------- response helpers

    protected void sendJson(HttpExchange exchange, int status, Object body) throws IOException {
        sendText(exchange, status, "application/json; charset=utf-8", Json.stringify(body));
    }

    protected void sendText(HttpExchange exchange, int status, String contentType, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(bytes);
        }
    }

    protected void sendNoContent(HttpExchange exchange) throws IOException {
        exchange.sendResponseHeaders(204, -1);
    }

    private void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
    }
}
