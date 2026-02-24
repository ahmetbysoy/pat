# ⚡ Whale Hunter X

Modernized Cryptocurrency Trading Bot & Dashboard.

## Architecture

- **Backend:** Node.js, Express, WebSocket (Native), Better-SQLite3.
- **Frontend:** React, Vite, Tailwind CSS, Recharts.
- **Engine:** Event-driven strategy execution (EMA, Scalping, Liquidation).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server (Backend + Frontend):
   ```bash
   npm run dev
   ```

## Features

- **Real-time Market Data:** AggTrade, Kline, Liquidation streams from Binance.
- **Strategy Engine:** 
  - EMA Crossover (Trend)
  - Scalping (Micro-momentum)
  - Liquidation Watch (Cascade detection)
- **Database:** SQLite persistence for signals and stats.
- **UI:** Dark mode dashboard with real-time updates.

## Disclaimer

This software is for educational purposes only. Use at your own risk.
