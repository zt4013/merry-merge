// 零依赖单文件离线打包脚本：把整套游戏合并成单个可断网双击运行的 MerryMerge-Offline.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
fs.mkdirSync(distDir, { recursive: true });

// 按拓扑依赖顺序内联所有 ES Module
const moduleOrder = [
  'js/config.js',
  'js/audio.js',
  'js/physics.js',
  'js/renderer.js',
  'js/poster.js',
  'js/main.js',
];

function stripModuleSyntax(source) {
  return source
    // 移除跨文件 import 语句（支持单行和多行）
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    // 去掉 export 关键字
    .replace(/^(\s*)export\s+(?=(const|let|var|function|class)\b)/gm, '$1');
}

const bundledJs = [
  '(function () {',
  '  "use strict";',
  ...moduleOrder.map((rel) => {
    const abs = path.join(rootDir, rel);
    const code = stripModuleSyntax(fs.readFileSync(abs, 'utf8'));
    return `\n  // ===== ${rel} =====\n${code}`;
  }),
  '})();',
].join('\n');

const css = fs.readFileSync(path.join(rootDir, 'css/style.css'), 'utf8');
const svgIcon = fs.readFileSync(path.join(rootDir, 'icons/icon.svg'), 'utf8');
const svgDataUri = `data:image/svg+xml;base64,${Buffer.from(svgIcon, 'utf8').toString('base64')}`;

let html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

// 替换外部资源链接为内联内容（离线单文件无需 manifest / apple-touch-icon 外部文件）
html = html
  .replace(/^\s*<link rel="manifest"[^>]*>\r?\n/m, '')
  .replace(/^\s*<link rel="apple-touch-icon"[^>]*>\r?\n/m, '')
  .replace(
    /<link rel="icon" type="image\/svg\+xml" href="\.\/icons\/icon\.svg"\s*\/>/,
    `<link rel="icon" type="image/svg+xml" href="${svgDataUri}" />`
  )
  .replace(
    /<link rel="stylesheet" href="\.\/css\/style\.css"\s*\/>/,
    `<style>\n${css}\n  </style>`
  )
  .replace(
    /<script type="module" src="\.\/js\/main\.js"><\/script>/,
    `<script>\n${bundledJs}\n  </script>`
  );

const outFile = path.join(distDir, 'MerryMerge-Offline.html');
fs.writeFileSync(outFile, html, 'utf8');

const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`✅ Built standalone offline game: ${outFile} (${sizeKb} KB)`);
