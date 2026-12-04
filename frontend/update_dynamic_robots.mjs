import fs from 'fs';

function addRobots(file) {
    if (!fs.existsSync(file)) return;
    let content = fs.readFileSync(file, 'utf8');
    
    // Add to the successful return block
    // We look for 'alternates: { canonical: url },' and append robots
    if (content.includes('alternates: { canonical: url },') && !content.includes('robots: { index: true, follow: true }')) {
        content = content.replace(
            'alternates: { canonical: url },',
            'alternates: { canonical: url },\n        robots: { index: true, follow: true },'
        );
        fs.writeFileSync(file, content, 'utf8');
        console.log('Updated', file);
    }
}

addRobots('app/business/[id]/page.tsx');
addRobots('app/details/[id]/page.tsx');
addRobots('app/upcoming/[id]/page.tsx');
