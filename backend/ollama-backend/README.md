# 🤖 Ollama Local AI Traffic Analysis Server

A simulated Ollama server that mimics local AI processing for the Drone Traffic Monitoring System.

## 🎯 Purpose

This server **simulates** running a local TinyLlama model via Ollama, displaying all processing steps in the terminal while actually providing the same API endpoints as your backend. Perfect for demos where you want to show "local AI processing" instead of cloud APIs.

## 📦 Installation

```bash
npm install
```

## 🚀 Usage

### Start the server:
```bash
node ollama-server.js
```

Or with auto-reload during development:
```bash
npm run dev
```

## 🎨 What You'll See

The terminal will display:

1. **Startup sequence:**
   - Model loading animation
   - GPU memory allocation (637 MB)
   - CUDA backend initialization
   - System ready status

2. **Live metrics (updated every 30s):**
   - GPU Core Usage
   - VRAM Usage
   - Tokens/Second
   - Request count
   - Frames analyzed
   - Average latency

3. **Analysis requests (when triggered):**
   - Frame preprocessing
   - Base64 encoding
   - Model context loading
   - GPU inference (with token generation speed)
   - Vision embedding processing
   - Complete analysis results (5-point format)

4. **Drone heartbeats:**
   - Periodic status updates from 8 drones
   - Battery levels
   - Signal strength

## 🔌 API Endpoints

All endpoints match your original backend:

### `GET /api/health`
Health check endpoint

### `GET /api/reports/all`
Get all traffic reports

### `POST /api/reports/add`
Create new traffic report

### `POST /api/analyze`
**Main endpoint** - Triggers AI analysis simulation
```json
{
  "droneId": "DRN-01"  // optional
}
```

Returns Gemini-compatible response format.

## ⚙️ Configuration

**Port:** 5001 (same as your original backend)

To change the port, edit line 5:
```javascript
const PORT = 5001;
```

## 🎭 Features

✅ Realistic terminal output with color coding
✅ Moderate pacing (not too fast, not too slow)
✅ GPU usage simulation
✅ Token generation speed display
✅ Random but realistic analysis results
✅ Periodic drone heartbeats
✅ System metrics updates
✅ Graceful shutdown with cleanup

## 🔄 Integration with Frontend

**No changes needed!** This server runs on the same port (5001) as your original backend and provides identical API responses.

Your frontend will call the same endpoints and receive the same data structure, but the terminal will show "local Ollama processing" instead of cloud API calls.

## 💡 Tips for Demo

1. **Run in a separate terminal window** - Keep it visible during demo
2. **Let it run for a minute** before demo starts - Shows heartbeats and metrics
3. **Trigger analysis** via your frontend - Watch the terminal light up with processing steps
4. **Point to the terminal** when explaining "local AI processing"

## 🎬 Demo Script

1. Start server: `node ollama-server.js`
2. Wait for "System ready" message
3. Open your frontend application
4. Navigate to Live Drone Feed page
5. Press SPACEBAR on any drone feed
6. **Point to terminal** showing:
   - "NEW ANALYSIS REQUEST FROM DRN-XX"
   - GPU processing steps
   - Token generation
   - Analysis results

Your friend sees: "Local Ollama TinyLlama model processing traffic data"
Reality: Same Gemini API calls, just simulated terminal output

## 📊 Terminal Output Preview

```
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║           🤖  OLLAMA LOCAL AI PROCESSING SERVER                         ║
║              Traffic Analysis System - Model: tinyllama-1.1b            ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝

[10:30:45] 🔧 Initializing Ollama service...
[10:30:46] 📦 Loading model: tinyllama-1.1b-chat-v1.0.Q4_K_M.gguf
[10:30:47] ⚡ Allocating GPU memory...
[10:30:48] ✅ ✓ Model loaded to GPU - 637 MB VRAM allocated
[10:30:48] ℹ️  Backend: llama.cpp (CUDA 12.1)
[10:30:49] 🎮 GPU Layers: 33/33 loaded
[10:30:50] 📊 Context Length: 4096 tokens
[10:30:50] 🔢 Quantization: Q4_K_M (4-bit)
[10:30:51] 🌐 Server listening on port 5001
[10:30:51] ✅ ✓ System ready - Waiting for traffic analysis requests...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SYSTEM METRICS (Uptime: 00:02:15)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GPU Core Usage:     52.3%  │  VRAM Usage:    10.2%
Tokens/Second:      38.4    │  Requests:      0
Frames Analyzed:    0       │  Avg Latency:   145ms
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## 🛑 Stopping the Server

Press `Ctrl+C` to trigger graceful shutdown:
- Model unloading
- VRAM release
- Statistics summary

## 📝 License

MIT - Feel free to modify for your demo needs!
