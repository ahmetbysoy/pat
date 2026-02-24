import Database from 'better-sqlite3';
import { Signal, Liquidation } from '../types';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'whale_hunter.db');

export class DatabaseService {
  private db: Database.Database;

  constructor() {
    this.db = new Database(DB_PATH);
    this.init();
  }

  private init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS signals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        symbol TEXT,
        side TEXT,
        entry_price REAL,
        sl REAL,
        tp REAL,
        status TEXT,
        result TEXT,
        strategy TEXT,
        score REAL,
        pnl_pct REAL DEFAULT 0,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        close_time DATETIME,
        close_price REAL,
        reason TEXT
      );

      CREATE TABLE IF NOT EXISTS liquidations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        symbol TEXT,
        side TEXT,
        price REAL,
        quantity REAL,
        usd_value REAL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  addSignal(signal: Signal): number {
    const stmt = this.db.prepare(`
      INSERT INTO signals (symbol, side, entry_price, sl, tp, status, result, strategy, score, reason, timestamp)
      VALUES (@symbol, @side, @entryPrice, @sl, @tp, @status, 'PENDING', @strategy, @score, @reason, @timestamp)
    `);
    const info = stmt.run(signal);
    return info.lastInsertRowid as number;
  }

  updateSignal(id: number, result: string, closePrice: number, pnlPct: number) {
    const stmt = this.db.prepare(`
      UPDATE signals 
      SET status = 'CLOSED', result = ?, close_price = ?, pnl_pct = ?, close_time = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    stmt.run(result, closePrice, pnlPct, id);
  }

  getOpenSignals(symbol: string): Signal[] {
    const stmt = this.db.prepare("SELECT * FROM signals WHERE status = 'OPEN' AND symbol = ?");
    const rows = stmt.all(symbol) as any[];
    return rows.map(this.mapRowToSignal);
  }

  getRecentSignals(symbol: string, limit: number = 50): Signal[] {
    const stmt = this.db.prepare("SELECT * FROM signals WHERE symbol = ? ORDER BY id DESC LIMIT ?");
    const rows = stmt.all(symbol, limit) as any[];
    return rows.map(this.mapRowToSignal);
  }

  addLiquidation(liq: Liquidation) {
    const stmt = this.db.prepare(`
      INSERT INTO liquidations (symbol, side, price, quantity, usd_value, timestamp)
      VALUES (@symbol, @side, @price, @quantity, @usdValue, @timestamp)
    `);
    stmt.run(liq);
  }

  getStats(symbol: string) {
    const stmt = this.db.prepare(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN result = 'WIN' THEN 1 ELSE 0 END) as wins,
        SUM(CASE WHEN result = 'LOSS' THEN 1 ELSE 0 END) as losses
      FROM signals 
      WHERE symbol = ? AND status = 'CLOSED'
    `);
    return stmt.get(symbol) as { total: number, wins: number, losses: number };
  }

  private mapRowToSignal(row: any): Signal {
    return {
      id: row.id,
      symbol: row.symbol,
      side: row.side,
      entryPrice: row.entry_price,
      sl: row.sl,
      tp: row.tp,
      status: row.status,
      result: row.result,
      strategy: row.strategy,
      score: row.score,
      pnlPct: row.pnl_pct,
      timestamp: row.timestamp,
      closeTime: row.close_time,
      closePrice: row.close_price,
      reason: row.reason
    };
  }
}

export const dbService = new DatabaseService();
