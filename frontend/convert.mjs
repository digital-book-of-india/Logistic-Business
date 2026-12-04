import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const directoryToSearch = path.join(__dirname, 'public');

async function processDirectory(dir) {
  const files = await fs.readdir(dir, { withFileTypes: true });

  for (const file of files) {
    const fullPath = path.join(dir, file.name);

    if (file.isDirectory()) {
      await processDirectory(fullPath);
    } else {
      const ext = path.extname(file.name).toLowerCase();
      if (ext === '.jpg' || ext === '.jpeg' || ext === '.png') {
        const newPath = fullPath.substring(0, fullPath.lastIndexOf('.')) + '.webp';
        
        console.log(`Converting: ${file.name} to WebP...`);
        try {
          await sharp(fullPath)
            .webp({ quality: 80 })
            .toFile(newPath);
            
          console.log(`Success: ${newPath}`);
          // Delete original file
          await fs.unlink(fullPath);
          console.log(`Deleted original: ${fullPath}`);
        } catch (err) {
          console.error(`Error processing ${fullPath}:`, err);
        }
      }
    }
  }
}

async function main() {
  console.log('Starting image conversion to WebP...');
  await processDirectory(directoryToSearch);
  console.log('Conversion complete!');
}

main();
