package com.hydroanalysis.api;

import com.hydroanalysis.exception.MethodNotAllowedException;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.util.Map;

/** /api/health (is the server up?) and /api/reset (restore the demo data). */
public class SystemHandler extends BaseHandler {

    private final Runnable resetAction;

    public SystemHandler(Runnable resetAction) {
        super("/api");
        this.resetAction = resetAction;
    }

    @Override
    protected void route(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();

        if (path.equals("/api/health") && "GET".equals(method)) {
            sendJson(exchange, 200, Map.of("status", "ok"));
        } else if (path.equals("/api/reset") && "POST".equals(method)) {
            resetAction.run();
            sendJson(exchange, 200, Map.of("status", "reset"));
        } else {
            throw new MethodNotAllowedException(method + " " + path);
        }
    }
}
