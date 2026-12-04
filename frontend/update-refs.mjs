import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const directoryToSearch = __dirname;

const extensionsToProcess = ['.tsx', '.ts', '.jsx', '.js', '.css', '.html'];
const foldersToIgnore = ['node_modules', '.next', '.git'];

async function processDirectory(dir) {
  const files = await fs.readdir(dir, { withFileTypes: true });

  for (const file of files) {
    if (foldersToIgnore.includes(file.name)) continue;

    const fullPath = path.join(dir, file.name);

    if (file.isDirectory()) {
      await processDirectory(fullPath);
    } else {
      const ext = path.extname(file.name).toLowerCase();
      if (extensionsToProcess.includes(ext) && file.name !== 'convert.mjs' && file.name !== 'update-refs.mjs') {
        let content = await fs.readFile(fullPath, 'utf8');
        
        // Regex to match .jpg, .jpeg, .png only if they are part of a file path
        // This is a simple regex that should cover most cases in CSS and JS/TS string literals.
        const originalContent = content;
        
        // Match .jpg, .jpeg, .png replacing with .webp
        content = content.replace(/\.(png|jpe?g)(?=["'\)`\?])/gi, '.webp');
        
        if (originalContent !== content) {
          await fs.writeFile(fullPath, content, 'utf8');
          console.log(`Updated references in: ${fullPath}`);
        }
      }
    }
  }
}

async function main() {
  console.log('Starting reference updates...');
  await processDirectory(directoryToSearch);
  console.log('Reference updates complete!');
}

main();
