import fs from 'fs';
import path from 'path';

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(dirPath);
    });
}

walkDir('./app', function(filePath) {
    if (filePath.endsWith('page.tsx')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let changed = false;
        
        if (content.includes('const SITE_URL = "https://www.digitalbookofindia.com";')) {
            content = content.replace(
                'const SITE_URL = "https://www.digitalbookofindia.com";',
                'import { SITE_URL } from "@/lib/schema";'
            );
            changed = true;
        }

        const isAuthRoute = filePath.includes('register') || 
                            filePath.includes('forgot-password') || 
                            filePath.includes('report-error') || 
                            filePath.includes('search') ||
                            filePath.includes('checkout') ||
                            filePath.includes('google-completion') ||
                            filePath.includes('reservation-success');
                            
        if (isAuthRoute) {
            if (!content.includes('robots: {')) {
                const metaRegex = /export const metadata: Metadata = {([\s\S]*?)};/;
                if (metaRegex.test(content)) {
                    content = content.replace(metaRegex, (match, p1) => {
                        return "export const metadata: Metadata = {" + p1 + "    robots: { index: false, follow: false },\n};";
                    });
                    changed = true;
                }
            }
        }
        
        if (changed) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log('Updated', filePath);
        }
    }
});
