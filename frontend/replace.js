const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory() && !file.includes('node_modules')) {
      results = results.concat(walk(file));
    } else if(file.endsWith('.js') || file.endsWith('.jsx')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk('c:/Users/itsen/OneDrive/Desktop/Antigravity Projects/wirm-platform/wirm-platform/frontend/src');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  if(content.includes('catch {}')) {
    fs.writeFileSync(file, content.replace(/catch \{\}/g, 'catch (error) { console.error(error); }'), 'utf8');
    console.log('Fixed', file);
  }
});
