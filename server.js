import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const INDEX_HTML_PATH = path.join(__dirname, 'index.html');

// Pure helper function that calculates Margin Trading Facility (MTF) metrics.
function calculateMtf(input) {
  const buyPrice = Math.max(0.01, Number(input.buyPrice) || 0);
  const quantity = Math.max(1, Math.floor(Number(input.quantity) || 1));
  const marginPct = Math.min(100, Math.max(10, Number(input.marginPct) || 25));
  const annualInterestPct = Math.min(60, Math.max(0, Number(input.annualInterestPct) || 0));
  const holdingDays = Math.min(3650, Math.max(0, Math.floor(Number(input.holdingDays) || 0)));
  const sellPrice = Math.max(0.01, Number(input.sellPrice) || 0);
  const chargesPct = Math.min(5, Math.max(0, Number(input.chargesPct) || 0));
  const pledgeFee = Math.max(0, Number(input.pledgeFee) || 0);

  const c = chargesPct / 100;
  const totalTradeValue = buyPrice * quantity;
  const userMargin = totalTradeValue * (marginPct / 100);
  const brokerFunded = totalTradeValue - userMargin;
  const leverage = 100 / marginPct;

  const dailyInterest = (brokerFunded * (annualInterestPct / 100)) / 365;
  const totalInterest = dailyInterest * holdingDays;

  const exitValue = sellPrice * quantity;
  const brokerageAndTaxes = (totalTradeValue + exitValue) * c + pledgeFee;
  const grossPnL = exitValue - totalTradeValue;
  const totalCosts = totalInterest + brokerageAndTaxes;
  const netPnL = grossPnL - totalCosts;
  const roiOnMargin = userMargin > 0 ? (netPnL / userMargin) * 100 : 0;

  const cashOnlyCharges = (totalTradeValue + exitValue) * c;
  const cashOnlyNetPnL = grossPnL - cashOnlyCharges;
  const cashOnlyRoi = totalTradeValue > 0 ? (cashOnlyNetPnL / totalTradeValue) * 100 : 0;

  const breakEvenPrice =
    (buyPrice * quantity * (1 + c) + totalInterest + pledgeFee) / (quantity * (1 - c));
  const breakEvenMovePct = ((breakEvenPrice - buyPrice) / buyPrice) * 100;

  return {
    totalTradeValue,
    userMargin,
    brokerFunded,
    leverage,
    dailyInterest,
    totalInterest,
    exitValue,
    brokerageAndTaxes,
    grossPnL,
    totalCosts,
    netPnL,
    roiOnMargin,
    cashOnlyNetPnL,
    cashOnlyRoi,
    breakEvenPrice,
    breakEvenMovePct,
  };
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  // Health check endpoint (useful for Docker & cloud uptime checks)
  if (req.method === 'GET' && url.pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', service: 'mtf-calculator' });
  }

  // Server-side calculation API
  if (req.method === 'POST' && url.pathname === '/api/calculate') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 100_000) {
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body || '{}');
        return sendJson(res, 200, calculateMtf(parsed));
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON request body' });
      }
    });
    return;
  }

  // Serve the main calculator web page
  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    fs.readFile(INDEX_HTML_PATH, 'utf8', (err, html) => {
      if (err) {
        return sendJson(res, 500, { error: 'Failed to load calculator UI' });
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

const port = Number(process.env.PORT) || 8080;
// Bind 0.0.0.0 in containers/Cloud Run; 127.0.0.1 for direct local runs
const host = process.env.K_SERVICE ? '0.0.0.0' : process.env.HOST || '127.0.0.1';

server.listen(port, host, () => {
  console.log(`MTF Calculator listening on http://localhost:${port}`);
});
