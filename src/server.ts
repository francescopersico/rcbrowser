import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Validate required environment variables
const PORT_ENV = process.env.PORT;
const API_KEY_ENV = process.env.API_KEY;

if (!PORT_ENV) {
  console.error('ERROR: PORT environment variable is not set');
  process.exit(1);
}

if (!API_KEY_ENV) {
  console.error('ERROR: API_KEY environment variable is not set');
  process.exit(1);
}

const PORT: number = parseInt(PORT_ENV, 10);
const API_KEY: string = API_KEY_ENV;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction): void => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Store SSE clients
const clients: Set<Response> = new Set();

// SSE endpoint
app.get('/events', (req: Request, res: Response): void => {
  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Send initial connection message
  res.write('data: {"type": "connected"}\n\n');

  // Add client to set
  clients.add(res);

  console.log('Client connected to SSE. Total clients:', clients.size);

  // Handle client disconnect
  req.on('close', () => {
    clients.delete(res);
    console.log('Client disconnected from SSE. Total clients:', clients.size);
  });
});

// API endpoint to set URL (protected by API key)
app.post('/api/set-url', (req: Request, res: Response): void => {
  const providedApiKey = req.headers['x-api-key'];

  // Validate API key
  if (!providedApiKey || providedApiKey !== API_KEY) {
    res.status(401).json({ error: 'Unauthorized: Invalid or missing API key' });
    return;
  }

  const { url } = req.body as { url?: string };

  // Validate URL
  if (!url) {
    res.status(400).json({ error: 'Bad Request: URL is required' });
    return;
  }

  // Validate URL format
  try {
    new URL(url);
  } catch (e) {
    res.status(400).json({ error: 'Bad Request: Invalid URL format' });
    return;
  }

  console.log('Received URL update:', url);

  // Broadcast to all connected clients
  const message = JSON.stringify({ url });
  clients.forEach((client: Response) => {
    client.write(`data: ${message}\n\n`);
  });

  res.json({ success: true, message: 'URL broadcasted to all clients', url });
});

// Health check endpoint
app.get('/health', (req: Request, res: Response): void => {
  res.json({ status: 'ok', clients: clients.size });
});

// Start server
app.listen(PORT, () => {
  console.log(`RCBrowser server running on http://localhost:${PORT}`);
  console.log(`API Key configured: ${API_KEY.substring(0, 4)}...`);
  console.log('');
  console.log('Endpoints:');
  console.log(`  Home Page: http://localhost:${PORT}/`);
  console.log(`  SSE: http://localhost:${PORT}/events`);
  console.log(`  POST: http://localhost:${PORT}/api/set-url`);
});
