# 🏏 IPL Auction Simulator

A full-stack IPL-style player auction simulator built with the MERN stack. Conduct realistic auctions across 10 IPL franchises, manage team budgets, place competitive bids, and track live auction stats — all from your browser.

![Tech Stack](https://img.shields.io/badge/React-19-blue?logo=react) ![Tech Stack](https://img.shields.io/badge/Node.js-Express-green?logo=node.js) ![Tech Stack](https://img.shields.io/badge/MongoDB-Mongoose-darkgreen?logo=mongodb) ![Tech Stack](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup Instructions](#setup-instructions)
- [Usage Guide](#usage-guide)
- [API Endpoints](#api-endpoints)
- [Screenshots](#screenshots)
- [License](#license)

---

## Overview

This simulator lets you run a complete IPL mega auction session locally. Pick a player, let franchises compete with ascending bids, finalize sales, and watch team rosters and budgets update in real time. The system enforces realistic rules — budget caps, bid increments that scale with price, and franchise-level purse management.

---

## Features

- **10 IPL Franchises** — MI, CSK, RCB, KKR, RR, SRH, DC, PBKS, LSG, GT with accurate team colors
- **53 Real Players** — Batsmen, Bowlers, All-Rounders, and Wicketkeepers with role-based base prices
- **Live Bidding Engine** — Ascending auction with automatic bid increments:
  - Below ₹1 Cr → ₹5 Lakh increments
  - ₹1–2 Cr → ₹10 Lakh increments
  - ₹2–5 Cr → ₹20 Lakh increments
  - Above ₹5 Cr → ₹50 Lakh increments
- **Budget Enforcement** — Teams with insufficient purse are auto-disabled from bidding
- **Sold / Unsold Actions** — Hammer down to finalize a sale or pass to mark unsold
- **Live Auction Feed** — Sidebar showing all completed sales in real time
- **Team Squads** — View full roster, spending breakdown, and budget progress per franchise
- **Stats Dashboard** — Total capital flow, average price, record buy, top 5 acquisitions, and spending comparison chart
- **Unsold Register** — Catalogue of players who received no bids
- **Full Reset** — Clear all data and restart the auction from scratch
- **Responsive Design** — Works on desktop, tablet, and mobile with a proper mobile navigation menu

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 19, Vite 8, Tailwind CSS 4 |
| Backend    | Node.js, Express.js              |
| Database   | MongoDB with Mongoose ODM         |
| HTTP Client| Axios                             |
| Icons      | Lucide React                      |
| Dev Tools  | Nodemon, ESLint, PostCSS          |

---

## Project Structure

```
ipl-auction-simulator/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection setup
│   ├── controllers/
│   │   ├── auctionController.js  # Bid, sold, unsold, reset logic
│   │   ├── playerController.js   # Player queries (current, unsold, all)
│   │   └── teamController.js     # Team & squad queries
│   ├── models/
│   │   ├── AuctionHistory.js     # Finalized sale records
│   │   ├── Bid.js                # Active bid session tracking
│   │   ├── Player.js             # Player schema (name, role, price, status)
│   │   └── Team.js               # Team schema (purse, squad count, colors)
│   ├── routes/
│   │   ├── auctionRoutes.js      # /api/auction/*
│   │   ├── playerRoutes.js       # /api/players/*
│   │   └── teamRoutes.js         # /api/teams/*
│   ├── scripts/
│   │   └── seed.js               # Database seeder (10 teams + 53 players)
│   ├── .env                      # Environment variables
│   ├── server.js                 # Express app entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuctionEngine.jsx # Main bidding interface
│   │   │   ├── Dashboard.jsx     # Analytics & spending charts
│   │   │   ├── Navbar.jsx        # Navigation bar with tabs
│   │   │   ├── Squads.jsx        # Team rosters & budgets
│   │   │   └── UnsoldPlayers.jsx # Unsold player registry
│   │   ├── api.js                # Axios API client
│   │   ├── App.jsx               # Root component with tab routing
│   │   ├── index.css             # Design system & animations
│   │   └── main.jsx              # React entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

---

## Prerequisites

Make sure you have the following installed on your machine:

- **Node.js** (v18 or later) — [Download](https://nodejs.org/)
- **MongoDB** (v6 or later) — [Download](https://www.mongodb.com/try/download/community)
  - MongoDB must be running locally on the default port `27017`
  - Alternatively, you can use [MongoDB Atlas](https://www.mongodb.com/atlas) and update the connection string in `.env`

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/krushna1406/ipl-auction-simulator.git
cd ipl-auction-simulator
```

### 2. Setup the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory (one is already provided):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ipl_auction
```

### 3. Seed the Database

This populates MongoDB with 10 IPL teams and 53 players:

```bash
npm run seed
```

You should see:

```
Connecting to database for seeding...
Connected to MongoDB.
Clearing existing collections...
Collections cleared.
Seeding 10 teams...
Teams seeded successfully.
Seeding 53 players...
Players seeded successfully.
Database Seeding Completed Successfully!
```

### 4. Start the Backend Server

```bash
npm run dev
```

The API server will start on **http://localhost:5000**. You should see:

```
Server running in development mode on port 5000
MongoDB Connected: 127.0.0.1
```

### 5. Setup the Frontend

Open a **new terminal** and run:

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on **http://localhost:5173**.

### 6. Open in Browser

Navigate to **http://localhost:5173** and start auctioning!

---

## Usage Guide

### Running an Auction

1. **Open the Auction tab** — The first available player is displayed with their base price, role, and nationality.
2. **Place bids** — Click any franchise card to place a bid. The bid auto-increments based on the current price tier. Teams that can't afford the next bid are greyed out.
3. **Finalize the sale** — Once a leading bidder is established, click **Sold!** to finalize. The player is assigned to the winning team and their purse is deducted.
4. **Mark unsold** — Click **Unsold** to skip a player. They move to the unsold register.
5. **Continue** — The next player automatically loads.

### Viewing Squads

Switch to the **Squads** tab to see all 10 franchises with their spending progress bars. Click any team card to expand their full roster.

### Checking Stats

The **Stats** tab shows:
- Players sold/unsold counts
- Total capital spent across all teams
- Record buy (highest single purchase)
- Top 5 premium acquisitions ranked by price
- Franchise-by-franchise spending comparison

### Resetting

Click the **Reset** button in the navbar to wipe all data and re-seed the database. All 53 players return to available, and all purses reset to ₹120 Cr.

---

## API Endpoints

### Teams

| Method | Endpoint                 | Description                |
|--------|--------------------------|----------------------------|
| GET    | `/api/teams`             | Get all 10 teams           |
| GET    | `/api/teams/:id/squad`   | Get a team's purchased players |

### Players

| Method | Endpoint                 | Description                     |
|--------|--------------------------|----------------------------------|
| GET    | `/api/players`           | Get all players                  |
| GET    | `/api/players/current`   | Get current player up for auction |
| GET    | `/api/players/unsold`    | Get all unsold players           |

### Auction

| Method | Endpoint                 | Description                       |
|--------|--------------------------|-----------------------------------|
| POST   | `/api/auction/bid`       | Place a bid `{ playerId, teamId }` |
| POST   | `/api/auction/sold`      | Finalize sale `{ playerId }`       |
| POST   | `/api/auction/unsold`    | Mark as unsold `{ playerId }`      |
| GET    | `/api/auction/history`   | Get all completed sale records     |
| POST   | `/api/auction/reset`     | Reset entire simulation            |

---

## Scripts Reference

### Backend (`/backend`)

| Command          | Description                              |
|------------------|------------------------------------------|
| `npm run dev`    | Start server with nodemon (auto-reload)  |
| `npm start`      | Start server in production mode          |
| `npm run seed`   | Seed database with teams & players       |

### Frontend (`/frontend`)

| Command          | Description                              |
|------------------|------------------------------------------|
| `npm run dev`    | Start Vite dev server with HMR           |
| `npm run build`  | Build production bundle to `dist/`       |
| `npm run preview`| Preview production build locally         |
| `npm run lint`   | Run ESLint                               |

---

## License

This project is for educational and personal use. IPL team names and player names are used for simulation purposes only and are trademarks of their respective owners.
