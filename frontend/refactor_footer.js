const fs = require('fs');

let content = fs.readFileSync('components/Footer.tsx', 'utf8');

const splitToken = '<div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">';
const parts = content.split(splitToken);

if (parts.length === 2) {
    let upper = parts[0];
    let lower = parts[1];

    upper = upper.replace('<footer className="relative pt-20 pb-10 border-t border-white/5 overflow-hidden">', '<footer className="relative pt-20 bg-white text-slate-900 border-t border-slate-200 overflow-hidden">');
    upper = upper.replace(/border-white\/5/g, 'border-slate-200');
    upper = upper.replace(/border-white\/10/g, 'border-slate-200');
    upper = upper.replace(/bg-white\/5/g, 'bg-slate-50');
    upper = upper.replace(/bg-white\/10/g, 'bg-slate-200');
    upper = upper.replace(/text-muted-foreground/g, 'text-slate-600');
    upper = upper.replace(/text-white/g, 'text-slate-900');
    upper = upper.replace(/bg-black\/20/g, 'bg-white');
    upper = upper.replace(/text-foreground/g, 'text-slate-900');
    upper = upper.replace(/text-cyan-50/g, 'text-slate-600');

    // Remove the background decorations which might clash with white
    upper = upper.replace('<div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -z-10 pointer-events-none" />', '');
    upper = upper.replace('<div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-500/5 blur-[100px] rounded-full -z-10 pointer-events-none" />', '');

    const new_lower_header = `<div className="mt-12 w-screen relative left-[50%] right-[50%] -ml-[50vw] -mr-[50vw] bg-[#0b1a40] text-white">
                    <div className="container mx-auto px-4 lg:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-4">`;
    
    lower = lower.replace('<p className="text-xs text-muted-foreground">', '<p className="text-xs text-white/60">');
    lower = lower.replace(/text-foreground/g, 'text-white');
    lower = lower.replace(/text-muted-foreground/g, 'text-white/60');

    const lower_parts = lower.split('</div>\n            </div>\n        </footer>');
    
    // We add the closing tag for the new w-screen div right before the container div closes
    const final_content = upper + new_lower_header + lower_parts[0] + '</div>\n' + '</div>\n            </div>\n        </footer>' + (lower_parts[1] || '');

    fs.writeFileSync('components/Footer.tsx', final_content, 'utf8');
    console.log("Footer refactored successfully");
} else {
    console.error("Could not find split token");
}
