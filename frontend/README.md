# Hydro-Analysis

## 1. Project Title
**Hydro-Analysis** — Water Consumption Monitoring, Billing Estimation, and Anomaly Detection System

---

## 2. Project Description
Hydro-Analysis is a web application that allows households and property administrators to monitor water consumption, calculate expenses, and identify unusual increases in water usage.

---

## 3. Problem Being Addressed
Many households and multi-unit properties only discover excessive water usage or hidden leaks when an unexpectedly high utility bill arrives at the end of a billing cycle. Manual meter tracking in spreadsheets is error-prone and makes it difficult to compare current usage against historical baselines or apply tiered pricing rules consistently.

---

## 4. Project Objectives
- Provide a centralized system for registering properties and their corresponding water meters.
- Automate monthly water consumption calculations by subtracting the previous meter reading from the current reading.
- Estimate monthly water bills accurately using configurable tiered rates and service fees.
- Detect unusually high water consumption spikes by comparing current usage against historical averages.
- Present clear monthly consumption history, visual charts, and exportable reports.

---

## 5. Target Users
- **Household Owners** — Track residential water usage and avoid unexpected utility costs.
- **Apartment Administrators** — Monitor consumption across multi-unit residential buildings.
- **Property Managers** — Oversee water meters and expenses across managed properties.
- **Small Business Owners** — Keep commercial water usage predictable and detect equipment leaks early.
- **Water Service Providers** — Review consumption trends and meter readings across service zones.

---

## 6. Main Features
- **Property & Water Meter Registration**: Add and manage properties with meter serial numbers, beneficiary categories, and initial meter readings.
- **Monthly Meter Reading Entry**: Record monthly readings with input validation (prevents current readings lower than previous readings) and automatic consumption calculation (`Current Reading - Previous Reading`).
- **Automated Bill Estimation**: Calculates projected water bills using Tier 1 base rates, Tier 2 overage thresholds, and fixed monthly service charges.
- **Unusual Usage Spike Detection**: Flags readings that exceed a configurable percentage threshold above a meter's historical average.
- **Interactive Dashboard & Consumption Chart**: Displays KPI totals, user-group filtering, and a monthly consumption bar chart highlighting usage spikes.
- **Consumption History & CSV Reports**: Searchable and filterable billing history table with one-click CSV report export.
- **Configurable Rate & Alert Settings**: Adjust unit tariffs, currency symbol, service fees, and anomaly sensitivity with a live bill simulator.

---

## 7. Technologies Used
### Frontend
- **React 19** & **TypeScript**
- **Vite** (Build tool and development server)
- **Tailwind CSS v4** (Styling and responsive layout)
- **Lucide React** (UI icons)
- **Browser `localStorage`** (Client-side state persistence for standalone frontend mode)

### Backend 
- Java	Main backend programming language
Java HTTP Server (HttpServer)	Handles HTTP requests and API endpoints
JSON	Stores and exchanges application data
Java File I/O	Reads and writes stored JSON data
Java OOP	Organizes backend functionality into classes and interfaces

---

## 8. Team Members and Roles
- **Capul, Reen Earl Paolo** — Frontend Developer, Documentation
- **Endaya, Cedrick M.** — Backend Developer
- **Gabaldon, Lance Gencedrick B.** — Team Leader, Backend Developer, Testing

---

## 9. OOP Concepts Demonstrated


- **Abstraction**:
  - BaseEntity and PropertyMeter are abstract classes: they define what every entity or property has, and leave role-specific parts (getRole(), getUsageProfile()) to subclasses. BillingStrategy, AnomalyDetector and Repository are interfaces: the services only know what is done, not how
- **Encapsulation**:
  - All fields are private final; objects are validated in their constructors, so an invalid MeterReading (current lower than previous) or RateConfig (negative rate) can never exist. RateConfig is immutable: settings change through merge(), which builds a new validated object. Consumption is calculated by MeterReading.getConsumption() instead of being stored where it could go out of sync.

- **Inheritance**:
  - PropertyMeter and MeterReading extend BaseEntity (shared id, createdAt, equals, hashCode). HouseholdMeter, ApartmentMeter, PropertyManagerMeter, BusinessMeter and WaterProviderMeter extend PropertyMeter. PropertyRepository and ReadingRepository extend JsonFileRepository; every handler extends BaseHandler; every error extends HydroException.

- **Polymorphism**:
  - 
ReportService calls BillingStrategy.calculate() and AnomalyDetector.evaluate() on the interface; TieredBillingStrategy or FlatRateBillingStrategy can be swapped in with no other change. property.describe() and getUsageProfile() behave differently for each PropertyMeter subclass. BaseHandler catches any HydroException and calls getStatus(); each exception type returns its own HTTP code.
---

## 10. Instructions for Running the Program

### Prerequisites
- **Node.js (LTS)** installed (`node -v` to verify)
- **Java JDK 17+** installed (`java -version` to verify) *(for the Java backend)*

### Running the Frontend (VS Code / Terminal)
1. Clone or download the repository and open the project folder in VS Code.
2. Open a terminal in the project root folder and install dependencies:
   ```bash
   npm install
