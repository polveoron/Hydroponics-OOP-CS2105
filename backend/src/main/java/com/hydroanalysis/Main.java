package com.hydroanalysis;

import com.hydroanalysis.api.ApiServer;

import java.io.IOException;
import java.nio.file.Path;

/**
 * Hydro-Analysis backend.
 * Usage: java -cp out com.hydroanalysis.Main [port]
 * Environment: PORT (default 8080), DATA_DIR (default ./data)
 */
public class Main {

    public static void main(String[] args) throws IOException {
        int port = args.length > 0
                ? Integer.parseInt(args[0])
                : Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));
        Path dataDir = Path.of(System.getenv().getOrDefault("DATA_DIR", "data"));

        ApiServer server = new ApiServer(port, dataDir);
        server.start();
        System.out.println("Hydro-Analysis backend running on http://localhost:" + server.getPort());
        System.out.println("Data folder: " + dataDir.toAbsolutePath());
        System.out.println("Try: http://localhost:" + server.getPort() + "/api/reports");
    }
}
