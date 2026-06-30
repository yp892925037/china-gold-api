import express from "express"; import { createX402 } from "./x402.js"; import { fetchGold } from "./scraper.js"; import cron from "node-cron"; import { readFileSync, writeFileSync, existsSync } from "fs"; import { resolve, dirname } from "path"; import { fileURLToPath } from "url";
const D = resolve(dirname(fileURLToPath(import.meta.url)), "data.json");
const PORT = process.env.PORT || 3000; const WALLET = process.env.WALLET_ADDRESS; if (!WALLET) process.exit(1);
const x402 = createX402({ walletAddress: WALLET, price: 0.01, network: "eip155:8453" }); const paywall = x402.middleware();
function gc() { try { return JSON.parse(readFileSync(D,"utf-8")); } catch { return null; } }
function sc(d) { writeFileSync(D, JSON.stringify(d)); }
async function r() { sc(await fetchGold()); }
cron.schedule("0 */1 * * *", r); setTimeout(r, 3000);
const app = express();
app.get("/", (_,s) => s.json({ service:"China Gold & Precious Metals Price API", endpoints:{ free:["GET /","GET /api/health","GET /api/preview"], paid:["GET /api/gold/all — $0.01"] }, payment:{ protocol:"x402", network:"eip155:8453", payTo:WALLET } }));
app.get("/.well-known/x402.json", (_,s) => s.json({ name:"China Gold Price", payment:{ protocol:"x402", network:"eip155:8453", payTo:WALLET } }));
app.get("/api/health", (_,s) => { const c = gc(); s.json({ status:"ok",cached:!!c,updatedAt:c?.updatedAt }); });
app.get("/api/preview", (_,s) => { const c = gc(); if(!c) return s.status(503).json({error:"no data"}); s.json({ updatedAt:c.updatedAt, goldUsd:c.gold?.usdPerOz, goldCny:c.gold?.cnyPerGram, hint:"Full data $0.01 USDC" }); });
app.get("/api/gold/all", paywall, (_,s) => { const c = gc(); if(!c) return s.status(503).json({error:"no data"}); s.json(c); });
app.listen(PORT,"0.0.0.0",()=>console.log("Gold API on "+PORT));