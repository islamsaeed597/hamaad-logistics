# Hamaad Logistics

Hamaad is a delivery management app for a local courier company. It has an operations dashboard for staff and a portal for the merchants who ship with them. The interface is in Arabic and runs right to left.

**Live demo:** https://hamaad-logistics.vercel.app

## What you can do

**Operations (`/admin`)**

- Create, search, update and delete shipments, and assign a courier to each one
- Manage couriers and partner companies
- See the fleet on a map
- Read delivery and revenue charts
- Set zone prices and extra fees

**Merchant portal (`/portal`)**

- Request a shipment with the price worked out from zone, size and speed
- Follow your shipments and edit the merchant profile

Anyone can look up a waybill at `/track`. A button in the menu switches between the two sides, so no login is needed.

## Demo data

Every name, number and order is made up. Your changes are saved in your own browser with `localStorage`, so other visitors never see them. **إعادة ضبط التجربة** in the bar at the top restores the original data.

Courier positions on the map are sample points, not live tracking.

## Built with

React 19, Vite, Tailwind CSS, React Router, Leaflet with OpenStreetMap tiles, and Recharts.

## Run it

Needs Node.js 20.19 or newer. There is nothing to configure: no server, database or environment variables.

```bash
npm install
npm run dev
```

`npm run build` writes the production files to `dist`.

## Deploy

The site is static. On Vercel, import the repository and keep the Vite preset. `vercel.json` sends every path to `index.html`, so refreshing an inner page works.
