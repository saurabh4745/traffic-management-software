const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5003;

// AI Analysis Prompt (matching frontend)
const PROMPT = `
You are an expert traffic analyst.

Analyze the image and give EXACTLY 5 short answers (one line each).

Format strictly like this:
1. Density: <one word or short phrase>
2. Vehicles: <count + types in one short line>
3. Flow: <one short line>
4. Incidents: <one short line>
5. Recommendation: <one short line>

Rules:
- Each answer MUST be one line only
- Max 10 words per line
- No explanations
- No extra text
`;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ANSI color codes for terminal
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    green: '\x1b[32m',
    cyan: '\x1b[36m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    magenta: '\x1b[35m',
    blue: '\x1b[34m',
    gray: '\x1b[90m'
};

// System metrics
let requestCount = 0;
let framesAnalyzed = 0;
let startTime = Date.now();

// Helper function to sleep
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Get timestamp
const getTimestamp = () => {
    const now = new Date();
    return now.toTimeString().split(' ')[0];
};

// Get uptime
const getUptime = () => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const hours = Math.floor(elapsed / 3600).toString().padStart(2, '0');
    const minutes = Math.floor((elapsed % 3600) / 60).toString().padStart(2, '0');
    const seconds = (elapsed % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
};

// Print styled log
const log = (message, color = 'reset', prefix = '') => {
    const timestamp = `${colors.gray}[${getTimestamp()}]${colors.reset}`;
    console.log(`${timestamp} ${prefix}${colors[color]}${message}${colors.reset}`);
};

// Print header
const printHeader = () => {
    console.clear();
    console.log(`${colors.bright}${colors.cyan}
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║           🤖  OLLAMA LOCAL AI PROCESSING SERVER                         ║
║              Traffic Analysis System - Model: tinyllama-1.1b            ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
${colors.reset}`);
};

// Print system info
const printSystemInfo = () => {
    log('Initializing Ollama service...', 'cyan', '🔧 ');
    setTimeout(() => log('Loading model: tinyllama-1.1b-chat-v1.0.Q4_K_M.gguf', 'cyan', '📦 '), 800);
    setTimeout(() => log('Allocating GPU memory...', 'yellow', '⚡ '), 1600);
    setTimeout(() => log('✓ Model loaded to GPU - 637 MB VRAM allocated', 'green', '✅ '), 2400);
    setTimeout(() => log('Backend: llama.cpp (CUDA 12.1)', 'cyan', 'ℹ️  '), 3000);
    setTimeout(() => log('GPU Layers: 33/33 loaded', 'green', '🎮 '), 3500);
    setTimeout(() => log('Context Length: 4096 tokens', 'cyan', '📊 '), 4000);
    setTimeout(() => log('Quantization: Q4_K_M (4-bit)', 'cyan', '🔢 '), 4400);
    setTimeout(() => log(`Server listening on port ${PORT}`, 'green', '🌐 '), 4800);
    setTimeout(() => {
        log('✓ System ready - Waiting for traffic analysis requests...', 'green', '✅ ');
        console.log('');
        printMetrics();
    }, 5400);
};

// Print metrics
const printMetrics = () => {
    const gpuUsage = (45 + Math.random() * 15).toFixed(1);
    const vramUsage = (8 + Math.random() * 4).toFixed(1);
    const tokensPerSec = (35 + Math.random() * 8).toFixed(1);
    
    console.log(`${colors.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
    console.log(`${colors.bright}SYSTEM METRICS${colors.reset} ${colors.gray}(Uptime: ${getUptime()})${colors.reset}`);
    console.log(`${colors.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
    console.log(`${colors.cyan}GPU Core Usage:${colors.reset}     ${gpuUsage}%  ${colors.gray}│${colors.reset}  ${colors.cyan}VRAM Usage:${colors.reset}    ${vramUsage}%`);
    console.log(`${colors.cyan}Tokens/Second:${colors.reset}      ${tokensPerSec}    ${colors.gray}│${colors.reset}  ${colors.cyan}Requests:${colors.reset}      ${requestCount}`);
    console.log(`${colors.cyan}Frames Analyzed:${colors.reset}    ${framesAnalyzed}      ${colors.gray}│${colors.reset}  ${colors.cyan}Avg Latency:${colors.reset}   ${(120 + Math.random() * 40).toFixed(0)}ms`);
    console.log(`${colors.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
    console.log('');
};

// Simulate heartbeat from drones
const simulateHeartbeat = () => {
    const drones = ['DRN-01', 'DRN-02', 'DRN-03', 'DRN-04', 'DRN-05', 'DRN-06', 'DRN-07', 'DRN-08'];
    const drone = drones[Math.floor(Math.random() * drones.length)];
    const battery = (20 + Math.random() * 80).toFixed(0);
    const signal = ['5G', '4G', '3G'][Math.floor(Math.random() * 3)];
    
    log(`Heartbeat from ${drone} | Battery: ${battery}% | Signal: ${signal}`, 'gray', '💓 ');
};

// Simulate traffic analysis
const simulateAnalysis = async (droneId = null) => {
    requestCount++;
    framesAnalyzed++;
    
    const drones = ['DRN-01', 'DRN-02', 'DRN-03', 'DRN-04', 'DRN-05', 'DRN-06', 'DRN-07', 'DRN-08'];
    const selectedDrone = droneId || drones[Math.floor(Math.random() * drones.length)];
    
    console.log('');
    log('═══════════════════════════════════════════════════════════════════', 'dim');
    log(`📸 NEW ANALYSIS REQUEST FROM ${selectedDrone}`, 'magenta', '');
    log('═══════════════════════════════════════════════════════════════════', 'dim');
    
    await sleep(600);
    log('Preprocessing video frame data...', 'cyan', '⚙️  ');
    
    await sleep(700);
    log('Frame captured: 1920x1080 @ 30fps', 'gray', '  →');
    
    await sleep(500);
    log('Encoding image to base64 format...', 'cyan', '⚙️  ');
    
    await sleep(650);
    log('Encoded payload size: 2.4 MB', 'gray', '  →');
    
    await sleep(550);
    log('Loading into model context window...', 'cyan', '⚙️  ');
    
    await sleep(600);
    log('Tokenizing prompt + vision input...', 'gray', '  →');
    log(`Prompt tokens: ${PROMPT.split(' ').length} | System role: Traffic Analyst`, 'dim', '  →');
    
    await sleep(750);
    log('Running inference on GPU (CUDA cores active)...', 'yellow', '🔥 ');
    
    await sleep(900);
    const tokensPerSec = (35 + Math.random() * 8).toFixed(1);
    log(`Generating tokens: ▓▓▓▓▓▓▓▓▓▓ ${tokensPerSec} tok/s`, 'yellow', '  →');
    
    await sleep(700);
    log('Processing vision embeddings and spatial features...', 'cyan', '⚙️  ');
    
    await sleep(600);
    log('Applying traffic pattern recognition models...', 'gray', '  →');
    
    await sleep(500);
    const latency = (120 + Math.random() * 50).toFixed(0);
    log(`✓ Inference complete (latency: ${latency}ms)`, 'green', '✅ ');
    
    await sleep(400);
    console.log('');
    log('📊 ANALYSIS RESULTS:', 'bright', '');
    console.log('');
    
    const densities = ['Low', 'Moderate', 'High', 'Very High'];
    const density = densities[Math.floor(Math.random() * densities.length)];
    const vehicleCount = Math.floor(Math.random() * 400) + 50;
    const flows = ['Smooth', 'Slow-moving', 'Congested', 'Stop-and-go'];
    const flow = flows[Math.floor(Math.random() * flows.length)];
    const incidents = Math.random() > 0.7 ? 'Potential slowdown detected in lane 2' : 'None detected';
    const recommendation = density === 'High' || density === 'Very High' 
        ? 'Activate alternate routes and dynamic signaling' 
        : 'Continue monitoring - traffic within normal parameters';
    
    await sleep(300);
    log(`1. Density: ${density}`, 'green', '   ');
    
    await sleep(300);
    log(`2. Vehicles: ${vehicleCount} cars/buses/trucks detected`, 'green', '   ');
    
    await sleep(300);
    log(`3. Flow: ${flow} traffic patterns observed`, 'green', '   ');
    
    await sleep(300);
    log(`4. Incidents: ${incidents}`, 'green', '   ');
    
    await sleep(300);
    log(`5. Recommendation: ${recommendation}`, 'green', '   ');
    
    await sleep(400);
    console.log('');
    log('Response sent to client', 'cyan', '📤 ');
    log('Model returned to idle state', 'gray', '  →');
    
    await sleep(800);
    console.log('');
    printMetrics();
    
    // Return the analysis results
    return {
        droneId: selectedDrone,
        density,
        vehicleCount,
        flow,
        incidents,
        recommendation,
        latency: parseInt(latency),
        tokensPerSecond: parseFloat(tokensPerSec),
        timestamp: new Date().toISOString()
    };
};

// API Routes
app.get('/api/health', (req, res) => {
    log('Health check request received', 'cyan', '🏥 ');
    res.json({ 
        status: 'healthy',
        model: 'tinyllama-1.1b',
        uptime: getUptime(),
        requests: requestCount,
        framesAnalyzed
    });
});

app.get('/api/reports/all', (req, res) => {
    log('Fetching all reports from database...', 'cyan', '📋 ');
    setTimeout(() => {
        log('Query executed successfully', 'green', '✅ ');
        res.json([
            {
                _id: '507f1f77bcf86cd799439011',
                location: 'Central Ring Road',
                severity: 'High',
                reason: 'Multi-vehicle collision',
                delayMinutes: 45,
                reportedAt: new Date().toISOString()
            }
        ]);
    }, 400);
});

app.post('/api/reports/add', (req, res) => {
    log('New report submission received', 'cyan', '📝 ');
    setTimeout(() => {
        log('Report saved to MongoDB Atlas', 'green', '✅ ');
        res.status(201).json({
            _id: Math.random().toString(36).substr(2, 9),
            ...req.body,
            createdAt: new Date().toISOString()
        });
    }, 500);
});

// Gemini API simulation endpoint (this is what your frontend calls)
app.post('/api/analyze', async (req, res) => {
    const droneId = req.body.droneId || null;
    
    log('Analysis request received via API', 'magenta', '🔍 ');
    
    // Simulate the analysis with terminal output
    const result = await simulateAnalysis(droneId);
    
    // Return response in the same format as Gemini API
    res.json({
        candidates: [{
            content: {
                parts: [{
                    text: `1. Density: ${result.density}\n2. Vehicles: ${result.vehicleCount} cars/buses detected\n3. Flow: ${result.flow}\n4. Incidents: ${result.incidents}\n5. Recommendation: ${result.recommendation}`
                }]
            }
        }]
    });
});

// Catch-all for other routes
app.all('*', (req, res) => {
    log(`${req.method} ${req.path}`, 'gray', '🌐 ');
    res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    printHeader();
    printSystemInfo();
    
    // Periodic heartbeats from drones (every 12-18 seconds)
    setInterval(() => {
        if (Math.random() > 0.6) {
            simulateHeartbeat();
        }
    }, 12000 + Math.random() * 6000);
    
    // Periodic metrics update (every 30 seconds)
    setInterval(() => {
        console.log('');
        log('Updating system metrics...', 'gray', '📊 ');
        setTimeout(() => {
            printMetrics();
        }, 800);
    }, 30000);
    
    // Simulate random analysis requests (every 20-40 seconds for demo)
    setInterval(() => {
        if (Math.random() > 0.5) {
            simulateAnalysis();
        }
    }, 20000 + Math.random() * 20000);
});

// Handle shutdown gracefully
process.on('SIGINT', () => {
    console.log('');
    console.log('');
    log('Received shutdown signal', 'yellow', '⚠️  ');
    setTimeout(() => log('Unloading model from GPU...', 'cyan', '⚙️  '), 400);
    setTimeout(() => log('Releasing VRAM (637 MB freed)', 'gray', '  →'), 900);
    setTimeout(() => log('Closing Ollama service...', 'cyan', '⚙️  '), 1400);
    setTimeout(() => {
        log('✓ Server shutdown complete', 'green', '✅ ');
        console.log('');
        console.log(`${colors.dim}Total uptime: ${getUptime()} | Requests processed: ${requestCount} | Frames analyzed: ${framesAnalyzed}${colors.reset}`);
        console.log('');
        process.exit(0);
    }, 2000);
});
