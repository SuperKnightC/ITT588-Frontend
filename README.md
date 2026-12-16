# Campus Service Queue and Appointment Planner (ITT588)

A responsive front-end classroom simulation built for **ITT588 Front-End Technologies** (Universiti Teknologi MARA) that lets demo student users (`DEMO01`–`DEMO03`) discover campus services, book and manage 20-minute appointments on **7 December 2026**, check in to North/South office queues, and print a user appointment summary.

> **Simulation Notice:** All data stays in browser `localStorage` (`itt588.queue.v1`). No real campus booking, staff account, or live multi-device queue is created.

---

## Runtime & Toolchain Versions

- **Runtime:** Node.js `>= 22.0.0` (tested on `v22.20.0`) and npm `>= 10.0.0`
- **Core Dependencies (`package.json`):**
  - `vue`: `^3.5.44`
  - `vue-router`: `^5.6.0`
  - `tailwindcss`: `^4.3.5`
  - `@tailwindcss/vite`: `^4.3.5`
  - `vite`: `^8.3.6`
  - `@vitejs/plugin-vue`: `^6.0.10`

---

## Setup, Build & Run Commands

Run all commands inside the project directory (`ITT588-Frontend`):

### 1. Install Dependencies
```powershell
npm install
```

### 2. Start Development Server
```powershell
npm run dev
```
Open the URL printed in the terminal (default: `http://localhost:5173`).

### 3. Build Production Bundle
```powershell
npm run build
```
Outputs the production bundle into `dist/`.

### 4. Preview Production Build
```powershell
npm run preview
```

### Optional: Run with Docker Compose
```powershell
docker compose up --build
```

---

## Resetting Demo State

To restore the clean baseline (`0` appointments, North/South ticket sequences at `1`, `DEMO01` selected, and `light` theme):

1. Click **Reset Demo** in the top header bar.
2. Click **Confirm Reset** in the confirmation dialog.

*(Or clear the `itt588.queue.v1` key in browser `localStorage` via Developer Tools.)*
