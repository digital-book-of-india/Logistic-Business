import re

with open('components/HeroSection.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

def replacer(match):
    light = match.group(1).strip("'")
    dark = match.group(2).strip("'")
    
    dark_parts = dark.split()
    dark_prefixed = ' '.join([f'dark:{part}' for part in dark_parts])
    
    return f'{light} {dark_prefixed}'

# Handle the standard case: ${theme === 'light' ? 'light-class' : 'dark-class'}
# Because we are using triple-quotes, we don't have escaping issues in python
content = re.sub(r"\$\{theme === 'light' \? '([^']+)' : '([^']+)'\}", replacer, content)

# Remove the useTheme import and usage
content = re.sub(r'import \{ useTheme \} from "\./ThemeProvider";\n', '', content)
content = re.sub(r'    const \{ theme \} = useTheme\(\);\n', '', content)

with open('components/HeroSection.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Replacement complete")
