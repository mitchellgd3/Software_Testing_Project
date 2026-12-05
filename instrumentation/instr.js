const fs = require('fs');

// Only on when the server is started with INSTRUMENTATION=1 (npm run start:instr)
const on = process.env.INSTRUMENTATION === '1';

// Adds one event to the log file as a line of JSON
function log(event, data) {
  if (!on) return;
  try {
    fs.mkdirSync('logs', { recursive: true }); // does nothing if it's already there
    const line = JSON.stringify({ time: new Date().toISOString(), event: event, ...data });
    fs.appendFileSync('logs/instrumentation.jsonl', line + '\n');
  } catch (error) {
    // Don't let a logging problem break the request
    console.error('Instrumentation could not write to the log:', error.message);
  }
}

// Logs how long each request takes
function timer(req, res, next) {
  if (!on) return next();
  const start = performance.now();
  // Finish fires once the response has been sent
  res.on('finish', () => {
    log('request', { method: req.method, url: req.originalUrl, status: res.statusCode, ms: performance.now() - start });
  });
  next();
}

// Timer is used in server.js, log in the endpoints
module.exports = { log, timer };