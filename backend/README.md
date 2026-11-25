# Hydro-Analysis Backend (Java)

REST API for the Hydro-Analysis frontend. Pure Java 17+ with **no external libraries**
(uses the JDK's built-in `com.sun.net.httpserver`), so there is nothing to download.
Data is saved as JSON files in the `data/` folder and survives restarts.

## Run it

Requires **Java JDK 17 or newer** (`java -version` and `javac -version` must both work).

| System | Start the server | Run the tests |
|---|---|---|
| Windows | `run.bat` | `test.bat` |
| macOS / Linux | `./run.sh` | `./test.sh` |

The server starts on **http://localhost:8080** (change with `run.bat 9000` or the `PORT` variable).
On the first start it creates `data/` and fills it with the demo properties and readings.
Open http://localhost:8080/api/reports to check that it works.

In VS Code: open the `backend` folder, then run `Main.java` (the included
`.vscode/settings.json` already tells VS Code where the source folders are).

## Endpoints

| Method | URL | What it does |
|---|---|---|
| GET | `/api/health` | Server status |
| GET | `/api/properties` | List properties |
| POST | `/api/properties` | Register a property and meter |
| DELETE | `/api/properties/{id}` | Delete a property and all its readings |
| GET | `/api/readings?propertyId=` | List readings |
| POST | `/api/readings` | Record a monthly reading |
| DELETE | `/api/readings/{id}` | Delete a reading |
| GET | `/api/rates` | Read tariffs and anomaly sensitivity |
| PUT | `/api/rates` | Update any of the rate fields |
| GET | `/api/reports` | Consumption, bill and spike flag per reading |
| GET | `/api/reports/summary` | Dashboard totals and monthly chart data |
| GET | `/api/reports/csv` | CSV download |
| POST | `/api/reset` | Restore the demo data |

`/api/reports*` accept the filters `role`, `propertyId`, `search` and `unusualOnly=true`.

Example bodies (field names match the React types):

```json
POST /api/properties
{ "propertyName": "Cafe Uno", "addressOrUnit": "1 Main St", "meterSerial": "WM-9000-Z",
  "roleCategory": "Small Business Owner", "initialReading": 100 }

POST /api/readings      (previousReading is optional; the meter's latest value is used if missing)
{ "propertyId": "prop-teyvat", "billingMonth": "2026-11", "currentReading": 1320, "notes": "optional" }

PUT /api/rates          (send only the fields you want to change)
{ "anomalyThresholdPercent": 40 }
```

Errors come back as `{ "error": "message" }` with status 400 (invalid input), 404 (not found) or 405.

## Business rules

- Consumption = current reading - previous reading (never below 0).
- Current reading cannot be lower than the previous reading; billing month must be `YYYY-MM`.
- Bill = Tier 1 volume x base rate + Tier 2 volume x Tier 2 rate + monthly service fee.
- A reading is flagged when its consumption is at least `anomalyThresholdPercent` above the
  average of the **earlier** months of the same meter. A meter's first reading is never flagged.
- Meter serial numbers must be unique (case-insensitive).

## Project structure

```
src/main/java/com/hydroanalysis/
  Main.java                      starts the server
  model/                         BaseEntity, PropertyMeter (+5 subclasses), MeterReading, RateConfig, ...
  billing/                       BillingStrategy, TieredBillingStrategy, FlatRateBillingStrategy
  analysis/                      AnomalyDetector, HistoricalAverageDetector
  repository/                    Repository, JsonFileRepository, PropertyRepository, ReadingRepository
  service/                       PropertyService, ReadingService, RateService, ReportService
  api/                           BaseHandler + one handler per endpoint, ApiServer
  exception/                     HydroException, ValidationException, NotFoundException, ...
  util/                          Json, Fields, CsvExporter, SeedData
src/test/java/.../SelfTest.java  23 checks, plain Java
```

## OOP concepts demonstrated (ready to paste into the main README, section 9)

- **Abstraction**
  - `BaseEntity` and `PropertyMeter` are abstract classes: they define what every entity or property has, and leave role-specific parts (`getRole()`, `getUsageProfile()`) to subclasses.
  - `BillingStrategy`, `AnomalyDetector` and `Repository` are interfaces: the services only know *what* is done, not *how*.
- **Encapsulation**
  - All fields are `private final`; objects are validated in their constructors, so an invalid `MeterReading` (current lower than previous) or `RateConfig` (negative rate) can never exist.
  - `RateConfig` is immutable: settings change through `merge()`, which builds a new validated object.
  - Consumption is calculated by `MeterReading.getConsumption()` instead of being stored where it could go out of sync.
- **Inheritance**
  - `PropertyMeter` and `MeterReading` extend `BaseEntity` (shared `id`, `createdAt`, `equals`, `hashCode`).
  - `HouseholdMeter`, `ApartmentMeter`, `PropertyManagerMeter`, `BusinessMeter` and `WaterProviderMeter` extend `PropertyMeter`.
  - `PropertyRepository` and `ReadingRepository` extend `JsonFileRepository`; every handler extends `BaseHandler`; every error extends `HydroException`.
- **Polymorphism**
  - `ReportService` calls `BillingStrategy.calculate()` and `AnomalyDetector.evaluate()` on the interface; `TieredBillingStrategy` or `FlatRateBillingStrategy` can be swapped in with no other change.
  - `property.describe()` and `getUsageProfile()` behave differently for each `PropertyMeter` subclass.
  - `BaseHandler` catches any `HydroException` and calls `getStatus()`; each exception type returns its own HTTP code.

## Connecting the React frontend

The frontend (`../frontend`) is already wired to this API: it calls `/api/...` through the Vite
dev server, which forwards those requests to `http://localhost:8080` (see `frontend/vite.config.ts`).
Start this backend first, then run `npm run dev` in the frontend folder. The JSON field names are
identical to the TypeScript types, so no data conversion is needed.
