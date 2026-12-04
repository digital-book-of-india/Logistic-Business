import re

with open('components/Footer.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# We need to split the content into the "upper" footer and the "lower" footer.
# The lower footer starts at: <div className="mt-12 pt-8
parts = content.split('<div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">')

upper = parts[0]
lower = parts[1]

# Apply replacements to the upper part to make it white-background friendly
upper = upper.replace('<footer className="relative pt-20 pb-10 border-t border-white/5 overflow-hidden">', '<footer className="relative pt-20 bg-white text-slate-900 border-t border-slate-200 overflow-hidden">')
upper = upper.replace('border-white/5', 'border-slate-200')
upper = upper.replace('border-white/10', 'border-slate-200')
upper = upper.replace('bg-white/5', 'bg-slate-50')
upper = upper.replace('bg-white/10', 'bg-slate-200')
upper = upper.replace('text-muted-foreground', 'text-slate-600')
upper = upper.replace('text-white', 'text-slate-900')
upper = upper.replace('bg-black/20', 'bg-white')
upper = upper.replace('text-foreground', 'text-slate-900')
upper = upper.replace('text-cyan-50', 'text-slate-600')

# For the lower part, we need to wrap it in a full-bleed blue background.
# Since it's inside a container, we use a negative margin trick.
new_lower_header = """<div className="mt-12 w-screen relative left-[50%] right-[50%] -ml-[50vw] -mr-[50vw] bg-[#0b1a40] text-white">
                    <div className="container mx-auto px-4 lg:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-4">"""

lower = lower.replace('<p className="text-xs text-muted-foreground">', '<p className="text-xs text-white/60">')
lower = lower.replace('text-foreground', 'text-white')
lower = lower.replace('text-muted-foreground', 'text-white/60')

# We have to close the extra div we added
lower_parts = lower.rsplit('</div>\n            </div>\n        </footer>', 1)
new_lower = new_lower_header + lower_parts[0] + '</div>\n' + '</div>\n            </div>\n        </footer>' + (lower_parts[1] if len(lower_parts) > 1 else '')

final_content = upper + new_lower

with open('components/Footer.tsx', 'w', encoding='utf-8') as f:
    f.write(final_content)

print("Footer refactored")
