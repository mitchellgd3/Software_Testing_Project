const fs = require('fs');

// Read the log, one event per line
const lines = fs.readFileSync('logs/instrumentation.jsonl', 'utf8').split('\n');
const events = [];
for (const line of lines) {
  // Skip blank lines, like the one at the end
  if (line.trim() !== '') {
    events.push(JSON.parse(line));
  }
}

// R3: response times
const times = [];
for (const e of events) {
  if (e.event === 'request') {
    times.push(e.ms);
  }
}
times.sort((a, b) => a - b); // smallest to largest

// Add up the times and count how many took 500 ms or less
let total = 0;
let within500 = 0;
for (const t of times) {
  total = total + t;
  if (t <= 500) {
    within500 = within500 + 1;
  }
}
const count = times.length;
// p95: 95% of requests were this fast or faster
const p95 = times[Math.ceil((count * 95) / 100) - 1]; // - 1 because arrays start at 0

console.log('R3 - response times');
console.log('  requests:       ', count);
console.log('  mean (ms):      ', (total / count).toFixed(2));
console.log('  p95 (ms):       ', p95.toFixed(2));
console.log('  slowest (ms):   ', times[count - 1].toFixed(2)); // last one is the slowest after sorting
console.log('  % within 500 ms:', ((within500 / count) * 100).toFixed(1));

// R1: sign-ups and how many got Admin
let signUps = 0;
let givenAdmin = 0;
for (const e of events) {
  if (e.event === 'register') {
    signUps = signUps + 1;
    // Signing up should never give Admin, so anything above 0 is the R1 bug
    if (e.givenRole === 'Admin') {
      givenAdmin = givenAdmin + 1;
    }
  }
}
console.log('\nR1 - sign-ups');
console.log('  sign-ups:       ', signUps);
console.log('  given Admin:    ', givenAdmin);

// R2: accepted and rejected orders for each box type
const orders = {};
for (const e of events) {
  if (e.event === 'order') {
    // If no box type was sent it shows as (missing)
    // The rest keep their quotes so the text "null" and a real null don't look the same
    const boxType = e.type === undefined ? '(missing)' : JSON.stringify(e.type);
    if (!orders[boxType]) {
      orders[boxType] = { accepted: 0, rejected: 0 };
    }
    orders[boxType][e.result] = orders[boxType][e.result] + 1; // e.result is "accepted" or "rejected"
  }
}
console.log('\nR2 - orders by box type sent');
console.table(orders);