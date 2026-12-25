// 准备干净的静态 Web 资源目录（web-dist/），供 Android Capacitor 打包使用
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'web-dist');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const filesToCopy = ['index.html', 'manifest.webmanifest', 'sw.js'];
const dirsToCopy = ['css', 'js', 'icons'];

for (const file of filesToCopy) {
  fs.copyFileSync(path.join(rootDir, file), path.join(outDir, file));
}

for (const dir of dirsToCopy) {
  fs.cpSync(path.join(rootDir, dir), path.join(outDir, dir), { recursive: true });
}

console.log(`✅ Prepared static web bundle in ${outDir}`);
