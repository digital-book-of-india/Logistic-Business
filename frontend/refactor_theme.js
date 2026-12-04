const fs = require('fs');

let content = fs.readFileSync('components/HeroSection.tsx', 'utf8');

// Handle the standard case: ${theme === 'light' ? 'light-class' : 'dark-class'}
content = content.replace(/\$\{theme === 'light' \? '([^']+)' : '([^']+)'\}/g, (match, light, dark) => {
    const darkParts = dark.split(' ');
    const darkPrefixed = darkParts.map(part => `dark:${part}`).join(' ');
    return `${light} ${darkPrefixed}`;
});

// Remove the useTheme import and usage
content = content.replace(/import \{ useTheme \} from "\.\/ThemeProvider";\n/g, '');
content = content.replace(/    const \{ theme \} = useTheme\(\);\n/g, '');
// There's also `theme={theme}` passed to HeroBusinessDropdown, need to remove it
content = content.replace(/<HeroBusinessDropdown theme=\{theme\} \/>/g, '<HeroBusinessDropdown />');

fs.writeFileSync('components/HeroSection.tsx', content, 'utf8');
console.log('Replacement complete');
