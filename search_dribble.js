const fs = require('fs');
const glob = require('path');
const searchDir = (dir) => {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const fullPath = glob.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      searchDir(fullPath);
    } else if (fullPath.endsWith('.js')) {
      const code = fs.readFileSync(fullPath, 'utf8');
      if (code.includes('dribble') || code.includes('Dribble')) {
        console.log(`Found in: ${fullPath}`);
      }
    }
  });
};
searchDir('src');
