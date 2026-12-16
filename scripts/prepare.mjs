// Builds the www folder that goes inside the Android app.
import fs from 'node:fs';
import { build } from 'esbuild';
fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www/vendor', { recursive: true });
const cfg = JSON.parse(fs.readFileSync('app/config.json', 'utf8'));
let html = fs.readFileSync('app/index.html', 'utf8');
const inject = `<script src="vendor/supabase.js"></script><script src="native.js"></script><script>window.DRIP_RC_KEY=${JSON.stringify(cfg.revenuecatAndroidKey || '')};</script>\n`;
const i = html.lastIndexOf('<script>');
if (i < 0) throw new Error('main script not found');
html = html.slice(0, i) + inject + html.slice(i);
fs.writeFileSync('www/index.html', html);
fs.copyFileSync('node_modules/@supabase/supabase-js/dist/umd/supabase.js', 'www/vendor/supabase.js');
await build({ entryPoints: ['src/native.js'], bundle: true, format: 'iife', outfile: 'www/native.js', minify: true, target: 'es2019' });
console.log('www ready');
