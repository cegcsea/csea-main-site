import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GALLERY_ROOT = path.resolve(__dirname, 'public', 'Gallery');
const VIRTUAL_ID = 'virtual:gallery-data';
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_ID}`;
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg']);

function scanGalleryDirectory() {
  if (!fs.existsSync(GALLERY_ROOT)) return [];

  const yearDirs = fs
    .readdirSync(GALLERY_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' }));

  const galleryYears = [];

  for (const yearName of yearDirs) {
    const yearPath = path.join(GALLERY_ROOT, yearName);
    const eventDirs = fs
      .readdirSync(yearPath, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

    const events = [];

    for (const eventName of eventDirs) {
      const eventPath = path.join(yearPath, eventName);
      const imageFiles = fs
        .readdirSync(eventPath, { withFileTypes: true })
        .filter(
          (entry) =>
            entry.isFile() &&
            IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
        )
        .map((entry) => entry.name)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

      if (imageFiles.length > 0) {
        events.push({
          title: eventName,
          images: imageFiles.map((fileName) => `/Gallery/${yearName}/${eventName}/${fileName}`),
        });
      }
    }

    if (events.length > 0) {
      galleryYears.push({
        label: yearName,
        events,
      });
    }
  }

  return galleryYears;
}

function galleryScannerPlugin() {
  return {
    name: 'csea-gallery-scanner',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
      return undefined;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_ID) {
        const data = scanGalleryDirectory();
        return `export const galleryYears = ${JSON.stringify(data)};`;
      }
      return undefined;
    },
    configureServer(server) {
      server.watcher.add(GALLERY_ROOT);
      const handleFsChange = (changedPath) => {
        if (!changedPath.startsWith(GALLERY_ROOT)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', handleFsChange);
      server.watcher.on('unlink', handleFsChange);
      server.watcher.on('addDir', handleFsChange);
      server.watcher.on('unlinkDir', handleFsChange);
    },
  };
}

export default defineConfig({
  plugins: [react(), galleryScannerPlugin()],
});
