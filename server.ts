import express from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import { marketData } from './src/services/marketData';
import { dbService } from './src/services/db';
import { StrategyEngine } from './src/services/engine';
import { COIN_LIST } from './src/types';

const PORT = 3000;

async function startServer() {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server });

  // Init Engine
  const engine = new StrategyEngine(marketData, dbService);
  marketData.setSymbol('BTCUSDT'); // Default

  // Middleware
  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get('/api/state', (req, res) => {
    res.json({
      market: marketData.state,
      activeSignals: dbService.getOpenSignals(marketData.state.symbol),
      stats: dbService.getStats(marketData.state.symbol)
    });
  });

  app.get('/api/history', (req, res) => {
    res.json(dbService.getRecentSignals(marketData.state.symbol));
  });

  app.post('/api/switch', (req, res) => {
    const { symbol } = req.body;
    if (COIN_LIST.includes(symbol)) {
      marketData.setSymbol(symbol);
      res.json({ status: 'ok', symbol });
    } else {
      res.status(400).json({ error: 'Invalid symbol' });
    }
  });

  app.get('/api/coins', (req, res) => {
    res.json(COIN_LIST);
  });

  // WebSocket Broadcast
  setInterval(() => {
    const payload = JSON.stringify({
      type: 'UPDATE',
      data: {
        market: marketData.state,
        activeSignals: dbService.getOpenSignals(marketData.state.symbol)
      }
    });
    
    wss.clients.forEach(client => {
      if (client.readyState === 1) {
        client.send(payload);
      }
    });
  }, 1000); // 1s update rate

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ Whale Hunter X running on http://localhost:${PORT}`);
  });
}

startServer();
