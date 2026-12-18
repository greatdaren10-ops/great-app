// Builds the www folder that goes inside the Android app.
import fs from 'node:fs';
import { build, transform } from 'esbuild';
fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www/vendor', { recursive: true });
const cfg = JSON.parse(fs.readFileSync('app/config.json', 'utf8'));
let html = fs.readFileSync('app/index.html', 'utf8');
const inject = `<script src="vendor/supabase.js"></script><script src="native.js"></script><script>window.DRIP_RC_KEY=${JSON.stringify(cfg.revenuecatAndroidKey || '')};</script>\n`;
const i = html.lastIndexOf('<script>');
if (i < 0) throw new Error('main script not found');
html = html.slice(0, i) + inject + html.slice(i);
fs.writeFileSync('www/index.html', html);
{
  // Older Android WebViews can't parse newer syntax (e.g. ||=), so lower it.
  const src = fs.readFileSync('node_modules/@supabase/supabase-js/dist/umd/supabase.js', 'utf8');
  const out = await transform(src, { target: 'chrome70', minify: true, format: undefined });
  if (/\|\|=|\?\?=|&&=/.test(out.code.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, ''))) console.warn('warning: modern operators remain in supabase.js');
  if (!/var supabase\s*=/.test(out.code)) throw new Error('supabase global missing after transform');
  fs.writeFileSync('www/vendor/supabase.js', out.code);
}
await build({ entryPoints: ['src/native.js'], bundle: true, format: 'iife', outfile: 'www/native.js', minify: true, target: 'chrome70' });
console.log('www ready');
