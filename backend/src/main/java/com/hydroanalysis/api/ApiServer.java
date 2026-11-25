package com.hydroanalysis.api;

import com.hydroanalysis.repository.PropertyRepository;
import com.hydroanalysis.repository.RateConfigStore;
import com.hydroanalysis.repository.ReadingRepository;
import com.hydroanalysis.service.PropertyService;
import com.hydroanalysis.service.RateService;
import com.hydroanalysis.service.ReadingService;
import com.hydroanalysis.service.ReportService;
import com.hydroanalysis.util.SeedData;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.file.Path;
import java.util.concurrent.Executors;

/** Creates all objects, connects them together and starts the HTTP server. */
public class ApiServer {

    private final HttpServer server;

    public ApiServer(int port, Path dataDir) throws IOException {
        // storage
        PropertyRepository propertyRepo = new PropertyRepository(dataDir.resolve("properties.json"));
        ReadingRepository readingRepo = new ReadingRepository(dataDir.resolve("readings.json"));
        RateConfigStore rateStore = new RateConfigStore(dataDir.resolve("rates.json"));
        propertyRepo.load(SeedData.properties());
        readingRepo.load(SeedData.readings());
        rateStore.load();

        // business logic
        PropertyService propertyService = new PropertyService(propertyRepo, readingRepo);
        ReadingService readingService = new ReadingService(readingRepo, propertyService);
        RateService rateService = new RateService(rateStore);
        ReportService reportService = new ReportService(propertyService, readingService, rateService);

        Runnable resetDemoData = () -> {
            propertyRepo.replaceAll(SeedData.properties());
            readingRepo.replaceAll(SeedData.readings());
            rateService.resetToDefaults();
        };

        // HTTP endpoints (every handler is a BaseHandler)
        server = HttpServer.create(new InetSocketAddress(port), 0);
        SystemHandler system = new SystemHandler(resetDemoData);
        server.createContext("/api/health", system);
        server.createContext("/api/reset", system);
        server.createContext("/api/properties", new PropertyHandler(propertyService));
        server.createContext("/api/readings", new ReadingHandler(readingService));
        server.createContext("/api/rates", new RateHandler(rateService));
        server.createContext("/api/reports", new ReportHandler(reportService, rateService));
        server.setExecutor(Executors.newFixedThreadPool(4));
    }

    public void start() {
        server.start();
    }

    public void stop() {
        server.stop(0);
    }

    public int getPort() {
        return server.getAddress().getPort();
    }
}
