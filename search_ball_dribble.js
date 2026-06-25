const fs = require('fs');
const code = fs.readFileSync('src/physics/ball.js', 'utf8');
const lines = code.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('dribble') || line.includes('Dribble') || line.includes('bounce') || line.includes('height')) {
    console.log(`${idx + 1}: ${line.trim()}`);
  }
});
