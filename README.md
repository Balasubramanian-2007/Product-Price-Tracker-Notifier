# Product Price Tracker Notifier

A full-stack web application that helps users track Amazon product prices and receive automated email notifications when prices drop.

## Live Demo
- **Frontend:** [https://productpricetrackernotifier.vercel.app](https://productpricetrackernotifier.vercel.app)
- **Backend API:** [https://product-price-tracker-notifier-api.onrender.com](https://product-price-tracker-notifier-api.onrender.com)

## Features
- **Product Search & Details:** Paste an Amazon product URL to fetch live title, pricing, description, and availability via ZenRows.
- **Trending Products:** Displays curated trending products on the homepage.
- **User Authentication:** Sign up and log in with accounts stored in PostgreSQL.
- **Price Drop Alerts:** Register email notifications for specific products and automatically check prices using a scheduled cron job (`node-cron` set to run daily at 00:00 UTC).

## Tech Stack
- **Frontend:** React, Vite (hosted on **Vercel**)
- **Backend:** Node.js, Express, `node-cron` (hosted on **Render**)
- **Database:** PostgreSQL (**Neon**)
- **Scraping / Data Fetching:** ZenRows API

## Project Structure
```text
Product-Price-Tracker-Notifier/
├── Frontend_files/
│   └── Frontend_files/   # React + Vite frontend
├── PPN.mjs               # Express backend & cron scheduler
└── ...
