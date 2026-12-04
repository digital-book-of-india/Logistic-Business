const fs = require('fs');
const path = require('path');
const re = /([a-zA-Z0-9._%+-]+)@(example\.com|business\.com|digitalbookofindia\.com)/g;

function walk(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fullPath.includes('node_modules') || fullPath.includes('.next')) continue;
        
        if (fs.statSync(fullPath).isDirectory()) {
            walk(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.js') || fullPath.endsWith('.json') || fullPath.endsWith('.md')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let newContent = content.replace(re, '$1[at]$2');
            if (newContent !== content) {
                fs.writeFileSync(fullPath, newContent, 'utf8');
                console.log('Replaced in', fullPath);
            }
        }
    }
}
walk('.');
