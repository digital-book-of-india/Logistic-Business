import fs from 'fs';
import path from 'path';

const pages = [
    'app/login/page.tsx',
    'app/register/page.tsx',
    'app/forgot-password/page.tsx'
];

for (const p of pages) {
    if (fs.existsSync(p)) {
        let content = fs.readFileSync(p, 'utf8');
        content = content.replace('robots: { index: false, follow: false }', 'robots: { index: false, follow: true }');
        fs.writeFileSync(p, content, 'utf8');
        console.log('Updated', p);
    }
}
