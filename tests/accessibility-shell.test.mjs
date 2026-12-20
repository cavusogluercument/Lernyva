import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('web shell exposes a keyboard skip link and named navigation landmark', async () => {
  const html = await readFile(new URL('../web/index.html', import.meta.url), 'utf8');
  assert.match(html, /<a class="skip-link" href="#main-content">Ana içeriğe geç<\/a>/);
  assert.match(html, /<main class="main" id="main-content" tabindex="-1">/);
  assert.match(html, /<nav class="nav nav-group15" id="nav15-workspace" aria-label="Ana gezinme">/);
  assert.match(html, /\.skip-link:focus\{[^}]*transform:translateY\(0\)/);
  assert.match(html, /prefers-reduced-motion:reduce/);
});
