# SaaS AI Multi-Tenant Platform

A full-stack SaaS platform for managing leads and availability, featuring Retell AI integration.

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v18+)
- npm

### 2. Backend Setup
```bash
cd backend
npm install
# The database is already initialized (dev.db), but you can reset it with:
# npx prisma db push
npm run dev
```
Backend runs on `http://localhost:3001`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:3000`

## 🛠 Features
- **Multi-Tenancy:** Each business has its own isolated data and settings.
- **Retell AI Integration:** Automated lead capture from AI calls via webhooks.
- **Lead Management:** Track call intents, contact info, and booking status.
- **Scheduling:** Manage availability slots for appointments.
- **RBAC:** Role-based access (Admin, Owner, Agent, Viewer).

## 📡 Webhook Integration
To test the Retell AI integration locally, you can use a tool like `ngrok` to expose `http://localhost:3001/api/webhooks/retell` to the internet.
