// LO3: runs the server for c8 (npm run coverage)
// c8 only saves its report if the process exits normally, so stop it with Enter or Ctrl+C

process.stdin.on('data', () => process.exit(0));
process.on('SIGINT', () => process.exit(0));

require('./server.js');