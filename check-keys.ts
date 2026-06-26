import * as fs from 'fs';
import * as path from 'path';

function walk(dir: string, callback: (filePath: string) => void) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      if (f !== 'node_modules' && f !== '.git' && f !== 'dist') {
        walk(full, callback);
      }
    } else {
      if (f.endsWith('.tsx') || f.endsWith('.ts')) {
        callback(full);
      }
    }
  }
}

walk('./src', (filePath) => {
  const content = fs.readFileSync(filePath, 'utf8');
  if (content.includes('.map(')) {
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      if (line.includes('.map(')) {
        console.log(`${filePath}:${idx + 1}: ${line.trim()}`);
      }
    });
  }
});
