# Hamaad Logistics

Hamaad is a **Full Stack** delivery management platform for a local courier company, built with **React** on the frontend and **Firebase** (Cloud Firestore & Firebase Authentication) on the backend. It includes an operations dashboard for staff and a dedicated portal for partner merchants. The interface is in Arabic and runs right to left.

**Live demo:** https://hamaad-logistics.vercel.app

## What you can do

**Operations (`/admin`)**

- Create, search, update and delete shipments, and assign a courier to each one
- Manage couriers and partner companies
- Follow the fleet on an interactive map
- Review delivery and revenue analytics charts
- Configure zone pricing and extra fees

**Merchant portal (`/portal`)**

- Request shipments with automatic pricing calculated from zone, package size and delivery speed
- Track shipment statuses and manage the merchant profile

Anyone can look up a waybill at `/track`.

## About This Repository (Public Demo)

> **Note:** This repository hosts the **public interactive frontend demo** (sandboxed with `localStorage`) built to showcase the UI and workflows. The **production full-stack codebase** with the **Firebase backend** (Cloud Firestore & Firebase Authentication) is **private under client ownership**.

- **Production Backend:** Firebase (Cloud Firestore for real-time shipment statuses, couriers, zones, and merchant accounts, plus Firebase Authentication for role-based access between operations staff and merchants).
- **Live Demo Sandbox:** Uses isolated sample data stored locally in your browser with a quick switcher between the operations dashboard and merchant portal so visitors can explore both sides without signing in. Use **إعادة ضبط التجربة** in the top bar to reset the demo data.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Leaflet (OpenStreetMap), Recharts
- **Backend:** Firebase (Cloud Firestore, Firebase Authentication)

## Run locally

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

`npm run build` compiles the production bundle to `dist`.

## Deploy

Configured for Vercel with the Vite preset. `vercel.json` rewrites all routes to `index.html` for client-side routing.
