# RCBrowser

Remote control browser that allows real-time control of URLs loaded in a webpage via REST API and Server-Sent Events (SSE).

## Overview

RCBrowser provides a simple way to remotely control what webpage is displayed in a browser. It consists of:
- A **frontend** that displays content in a fullscreen iframe
- A **backend** that exposes a REST API to control the displayed URL
- **Real-time updates** via Server-Sent Events (SSE)

## Features

- **Fullscreen iframe** for optimal viewing experience
- **Real-time URL updates** via Server-Sent Events (SSE)
- **Secure REST API** protected by API key authentication
- **Connection status indicator** showing current state
- **Dark theme UI** with responsive design
- **TypeScript** for type safety and better development experience
- **Request logging** for monitoring and debugging

## Technology Stack

- **Backend**: Node.js + Express.js + TypeScript 5.9.3
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Real-time**: Server-Sent Events (SSE)
- **Security**: API Key authentication via headers

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd rcbrowser

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and set your API_KEY and PORT
```

## Configuration

Create a `.env` file with the following required variables:

```env
# Required: API Key for protecting the REST API
API_KEY=your-secret-api-key

# Required: Server port
PORT=3000
```

**Important**: Both `API_KEY` and `PORT` must be set. The application will exit if either is missing.

## Usage

### Starting the Server

**Development (with auto-reload):**
```bash
npm run dev:watch
```

**Production:**
```bash
npm run build
npm start
```

### Accessing the Browser

1. Open your web browser and navigate to `http://localhost:3000/`
2. The page will show "Waiting for URL" with a connection indicator
3. When a URL is received via API, it will load in the fullscreen iframe

### Controlling via API

Send a POST request to update the displayed URL:

```bash
curl -X POST http://localhost:3000/api/set-url \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-secret-api-key" \
  -d '{"url": "https://example.com"}'
```

**Response:**
```json
{
  "success": true,
  "message": "URL broadcasted to all clients",
  "url": "https://example.com"
}
```

## API Documentation

### Endpoints

#### POST `/api/set-url`
Update the URL displayed in all connected browser clients.

**Headers:**
- `Content-Type: application/json`
- `X-API-Key: <your-api-key>` (required)

**Body:**
```json
{
  "url": "https://example.com"
}
```

**Responses:**
- `200 OK` - URL successfully broadcasted
- `400 Bad Request` - Invalid or missing URL
- `401 Unauthorized` - Invalid or missing API key

#### GET `/events`
Server-Sent Events endpoint for real-time URL updates.

Connects clients to receive URL updates as they happen. Returns events in format:
```
data: {"url": "https://example.com"}
```

#### GET `/health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "clients": 5
}
```

## Architecture

```
┌─────────────┐         POST /api/set-url          ┌─────────────┐
│   Client    │ ──────────────────────────────────> │             │
│  (cURL/API) │                                    │   Server    │
└─────────────┘                                    │   (Node.js) │
                                                   │             │
┌─────────────┐         SSE /events                │             │
│   Browser   │ <───────────────────────────────── │             │
│  (iframe)   │    { url: "https://..." }          │             │
└─────────────┘                                    └─────────────┘
```

## Development

### Available Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run the compiled server
- `npm run dev` - Run with ts-node (development)
- `npm run dev:watch` - Run with auto-reload on file changes
- `npm run typecheck` - Check TypeScript types without emitting

### Project Structure

```
rcbrowser/
├── src/
│   └── server.ts          # Main server application
├── public/
│   ├── index.html         # Frontend interface
│   └── styles.css         # Styling
├── dist/                  # Compiled JavaScript (generated)
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── .env                   # Environment variables (not in git)
├── .env.example           # Environment template
└── README.md              # This file
```

## Security

- All API endpoints (except `/health`) require authentication via `X-API-Key` header
- API keys should be strong, unique, and kept secret
- The application validates URL format before broadcasting
- CORS is enabled for cross-origin requests

## License

MIT
