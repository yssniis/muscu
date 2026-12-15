import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

// The app must work offline: every file it loads has to be in the service worker cache list.
test('service worker caches every site file, and only files that exist', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const files = JSON.parse(sw.match(/const FILES = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  for (const f of files.filter(f => f !== './')) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
  for (const js of readdirSync(new URL('../js', import.meta.url))) assert.ok(files.includes(`js/${js}`), js);
  for (const f of ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icons/icon-180.png']) assert.ok(files.includes(f), f);
});
