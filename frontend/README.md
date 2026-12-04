
# Hydro-Analysis Frontend

The frontend of Hydro-Analysis is a web-based user interface built with React 19 and TypeScript. It provides an interactive dashboard for monitoring water consumption, managing registered properties, recording monthly meter readings, estimating water bills, and identifying unusual consumption patterns.

It communicates with the Java backend through REST API requests. The Vite development server forwards API requests to the backend running on port 8080.

## Technologies Used

- **React 19**: Builds the user interface using reusable components.
- **TypeScript**: Provides static typing for application data, component properties, and functions.
- **Vite**: Development server and frontend build tool.
- **Tailwind CSS v4**: Handles styling, layouts, and responsive design.
- **Lucide React**: Provides interface icons.
- **Motion**: Supports interface animations.
- **Fetch API**: Sends HTTP requests to the Java backend.

## Run it

### Requirements

- Node.js (LTS)
- npm
- Java JDK 17 or newer (for the backend)

### Installation

Open the `frontend` folder in VS Code and run the following commands:

```bash
npm install
npm run dev
```

| **Command** | **Purpose** |
| --- | --- |
| `npm install` | Installs the required dependencies. |
| `npm run dev` | Starts the frontend development server. |
| `npm run build` | Builds the frontend for production. |
| `npm run preview` | Previews the production build. |
| `npm run lint` | Checks the project for linting and TypeScript-related issues. |

The frontend runs at **http://localhost:3000** by default.

## Connecting to the Java Backend

The frontend communicates with the Java backend through the Vite development server.

- Backend address: `http://localhost:8080`
- Frontend address: `http://localhost:3000`
- API requests beginning with `/api` are forwarded to the backend.

Start the Java backend first, then run the frontend development server.

## Main Features

- **Dashboard Overview**: Displays water consumption summaries, estimated billing totals, registered properties, and monthly consumption charts.
- **Property Management**: Allows users to register properties, manage water meter information, and delete existing property records.
- **Monthly Reading Management**: Provides a form for entering monthly meter readings and viewing previous readings.
- **Billing Estimation**: Displays estimated water bills based on consumption, tiered rates, and monthly service fees.
- **Anomaly Detection Display**: Highlights unusually high water consumption based on historical averages.
- **Consumption Reports**: Provides searchable and filterable consumption records, billing breakdowns, and CSV report exports.
- **Rate Configuration**: Allows users to modify water rates, service fees, consumption thresholds, and anomaly detection sensitivity.

## Main Components

The frontend follows a component-based architecture. Each component handles a specific part of the user interface.

- **App.tsx**: Main application component. Manages application state, loads backend data, handles API requests, and connects the different views.
- **Header.tsx**: Displays the application header and navigation controls.
- **OverviewView.tsx**: Displays dashboard summaries, consumption statistics, and overview information.
- **PropertiesView.tsx**: Handles property management and displays registered water meters.
- **RecordReadingModal.tsx**: Provides the form for entering monthly meter readings.
- **ReportsView.tsx**: Displays consumption records, billing information, filters, and report exports.
- **RatesView.tsx**: Handles water rate configuration and bill simulation.
- **ConsumptionChart.tsx**: Displays graphical representations of monthly water consumption.
- **themeConfig.ts**: Contains shared styling configurations for the application.

## Data and State Management

The frontend uses React state management to store and update information displayed in the interface.

- **useState** manages application data, including properties, readings, rate configurations, reports, and active navigation tabs.
- **useEffect** loads information from the backend when the application starts and synchronizes relevant component state.
- **useCallback** manages reusable functions, including backend data loading.
- **TypeScript Interfaces** define the structure of application data, such as PropertyMeter, MeterReading, RateConfig, and ComputedReadingReport.
- **Array Methods** such as map, filter, reduce, and sort organize, filter, calculate, and display application records.
- **Map Collections** associate property IDs with their corresponding property information during consumption report calculations.

## API Communication

The frontend uses the browser's Fetch API to communicate with the Java backend.

The main API communication logic is handled in `App.tsx`. It processes HTTP requests, JSON responses, and unsuccessful request errors.

| **Method** | **Endpoint** | **Purpose** |
| --- | --- | --- |
| GET | `/api/properties` | Retrieves registered properties. |
| POST | `/api/properties` | Registers a new property. |
| DELETE | `/api/properties/{id}` | Deletes a property. |
| GET | `/api/readings` | Retrieves meter readings. |
| POST | `/api/readings` | Records a monthly reading. |
| DELETE | `/api/readings/{id}` | Deletes a meter reading. |
| GET | `/api/rates` | Retrieves water rate configurations. |
| PUT | `/api/rates` | Updates water rate configurations. |
| GET | `/api/reports` | Retrieves computed consumption and billing reports. |
| POST | `/api/reset` | Restores the demonstration dataset. |

The frontend also supports report filtering and CSV exports through the backend API.

## Utility Functions and Calculations

The `utils/calculations.ts` file contains reusable functions for processing water consumption and billing information.

- **calculateEstimatedBill()** calculates the estimated water bill using tiered consumption rates and service fees.
- **buildComputedReports()** combines property and reading information to generate consumption reports, estimated bills, and anomaly detection results.
- **getLatestMeterValue()** retrieves the most recent meter reading for a particular property.
- **formatBillingMonth()** converts billing months into readable month and year labels.
- **formatCurrency()** formats monetary values using the configured currency symbol.

These functions separate calculation logic from the visual components.

## Project Structure

```text
frontend/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
├── tsconfig.json
├── .env.example
│
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── themeConfig.ts
    │
    ├── components/
    │   ├── Header.tsx
    │   ├── OverviewView.tsx
    │   ├── PropertiesView.tsx
    │   ├── ReportsView.tsx
    │   ├── RatesView.tsx
    │   ├── RecordReadingModal.tsx
    │   └── ConsumptionChart.tsx
    │
    ├── data/
    │   └── initialData.ts
    │
    ├── types/
    │   └── hydro.ts
    │
    └── utils/
        └── calculations.ts
```

## Frontend Architecture

The frontend follows a component-based architecture in which the main application component coordinates the different views and their data.

- **App.tsx** acts as the central component that manages shared application state and communicates with the Java backend.
- **View Components** handle specific interface sections, such as the dashboard, properties, reports, and rate settings.
- **Reusable Components** provide shared interface elements, including navigation, charts, and the reading entry modal.
- **Type Definitions** maintain consistent data structures across the application.
- **Utility Functions** handle calculations, formatting, and data processing separately from the interface.
- **Vite Configuration** connects frontend API requests to the Java backend during development.

## Connecting the Frontend and Backend

The frontend and backend operate as separate parts of the Hydro-Analysis application.

1. The user interacts with the React frontend.
2. The frontend sends an HTTP request through the Fetch API.
3. Vite forwards the request to the Java backend.
4. The backend processes the request and accesses the stored JSON data.
5. The backend returns a JSON response.
6. The frontend updates its React state and displays the latest information.

This separation allows the frontend to focus on user interaction and presentation while the Java backend handles data management, validation, billing, and anomaly detection.

