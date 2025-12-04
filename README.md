## Healthcare Wellness & Preventive Care Portal (MVP)

Monorepo for a Healthcare Wellness & Preventive Care Portal, containing:

- `frontend-patient`: Patient-facing web app (React + Vite)
- `frontend-providerpublic`: Provider-facing/public web app (React + Vite)
- `backend-patientauth`: Patient authentication and patient APIs (Node.js + Express + MongoDB)
- `backend-providerpublic`: Provider-facing APIs (Node.js + Express + MongoDB)

This repository is structured for a hackathon-style MVP with a focus on:

- Basic HIPAA-aware practices (least data exposure, JWT-based auth, CORS, env-based secrets)
- Separation of concerns between Patient and Provider
- Production-ready layout for future CI/CD and deployment

---

## Quick start

Prerequisites:

- Node.js 18+ and npm
- MongoDB instance (local or cloud)

Clone and install:

```bash
git clone <repo-url>
cd TechTitans

# Patient frontend
cd frontend-patient
npm install

# Provider/public frontend
cd ../frontend-providerpublic
npm install

# Patient backend
cd ../backend-patientauth
npm install

# Provider backend
cd ../backend-providerpublic
npm install
```

Environment variables (create `.env` in each backend, and `.env.local` in each frontend; never commit real secrets):

- `backend-patientauth/.env`:

```bash
MONGO_URI=mongodb://localhost:27017/healthcare_portal
JWT_SECRET=change_me_in_production
CORS_ORIGIN=http://localhost:5173
PORT=5000
```

- `backend-providerpublic/.env`:

```bash
MONGO_URI=mongodb://localhost:27017/healthcare_portal
JWT_SECRET=change_me_in_production
CORS_ORIGIN_PROVIDER=http://localhost:5174
PROVIDER_PORT=5001
```

- `frontend-patient/.env.local`:

```bash
VITE_PATIENT_API_BASE=http://localhost:5000
```

- `frontend-providerpublic/.env.local`:

```bash
VITE_PROVIDER_API_BASE=http://localhost:5001
```

Run locally (separate terminals):

```bash
# backend-patientauth
cd backend-patientauth
npm run dev

# backend-providerpublic
cd backend-providerpublic
npm run dev

# frontend-patient
cd frontend-patient
npm run dev

# frontend-providerpublic
cd frontend-providerpublic
npm run dev
```

# Linear Flow & Approach to the Project

### Understanding the Problem Statement
We analyzed the PS and identified three key user groups: Patients, Healthcare Providers, and General Public. This conclusion led to building separate portals and a public module.

### Extracting Needs and Concluding the Solution Direction
The PS required patient tracking, provider feedback, and public advisory content. We finalized a dual-portal architecture addressing preventive healthcare end-to-end.

### Breaking the System into Functional Modules
We separated the solution into: Authentication, Patient vitals tracking, Goals & reminders, Provider monitoring, Feedback module, and Public advisory information.

### Selecting the Technology Stack
Chosen stack:  
- React (Frontend)  
- Node/Express or FastAPI (Backend)  
- MongoDB/SQL (Database)  
- JWT (Authentication)  
- Cloud Deployment (Netlify/Render)  

### Designing APIs Before UI Development
API contracts were drafted early so UI team and backend team could develop in parallel, using mock data first and binding live responses later.

### Wireframing UI & Structuring Pages
We defined page flows for Patients (Dashboard, Vitals, Goals), Providers (Monitoring, Feedback), and Public (Health Info, Facilities).

### Integration & Data Binding
Frontend integrated with backend services via REST APIs, replacing mock JSON with live data and validating role-based access.

### Deployment, Documentation & Deliverable Preparation
Services are CI-ready via GitHub Actions workflow (`.github/workflows/main.yml`), environment variables are injected at deploy-time, and this README documents architecture and endpoints for the final demonstration.

# Task & Execution Flow

---

## Patient Portal — Frontend

- Develop Patient Login Screen — `/patient/login`
- Build Patient Dashboard with KPIs, alerts, progress — `/patient/dashboard`
- Vitals Module — add, edit, graphs, history — `/patient/vitals`
- Goal Setup Page and Progress Visualization — `/patient/goals`
- Reminder Scheduling Interface — `/patient/reminders`
- Patient Profile Update Page — `/patient/profile`
- Emergency Contact Form — `/patient/emergency-contact`

---

## Provider Portal & Public Info — Frontend

- Provider Login Page — `/provider/login`
- Provider Dashboard — `/provider/dashboard`
- Patient List view with search and filters — `/provider/patients`
- Patient Detail view with vitals history — `/provider/patients/:id`
- Provider Notes submission screen — `/provider/patients/:id/notes`
- Public health information page — `/info/health`
- Hospitals and Vaccination Facilities page — `/info/facilities`

---

## Backend — Authentication + Patient APIs

- Register, Login, Fetch current user — `/auth/register`, `/auth/login`, `/auth/me`
- Manage Patient Profile — `/patient/profile`
- Vitals submission and historical fetch — `/patient/vitals`, `/patient/vitals/history`
- Track goals — `/patient/goals`
- Manage reminders — `/patient/reminders`
- Store emergency contact details — `/patient/emergency-contact`

---

## Backend — Provider APIs + Public APIs + DevOps

- Fetch patients and their vitals — `/provider/patients`, `/provider/patients/:id/vitals`
- Submit provider feedback notes — `/provider/patients/:id/notes`
- Public data for health info and facilities — `/public/info`, `/public/facilities`

---

## CI/CD & production considerations

- **CI**: GitHub Actions workflow (`.github/workflows/main.yml`) runs on every push/PR to `main`:
  - Installs dependencies for each package.
  - Builds both frontends to ensure production bundles compile.
  - Installs backend dependencies to catch install-time issues.
- **Secrets**: In production, configure:
  - `MONGO_URI`, `JWT_SECRET`, CORS origins, and backend ports as platform-specific environment variables.
  - `VITE_PATIENT_API_BASE` / `VITE_PROVIDER_API_BASE` in frontend hosting (e.g., Vercel/Netlify) pointing to deployed backends.
- **HIPAA-aware basics**:
  - JWTs are signed with a secret and never store raw PHI beyond identifiers required for auth.
  - APIs are scoped so providers receive **read-only** views of patient vitals and notes; all writes are auditable.
  - Public endpoints (`/public/*`) never expose patient-specific data.

For a full production rollout, recommended next steps include: enabling HTTPS-only deployments, structured audit logging, stricter provider–patient linkage enforcement, rate limiting, and a dedicated secrets manager.


---

