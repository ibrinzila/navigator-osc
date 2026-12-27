import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { assertNoFinancialFields } from '../scripts/financial-guard.mjs';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const dist = path.join(root, 'dist');

test('production build emits a guarded OSC register and data sources panel payload', () => {
  const result = spawnSync('npm', ['run', 'build'], {
    cwd: root,
    encoding: 'utf8',
    env: process.env
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);

  const registerPath = path.join(dist, 'assets/data/osc-register.json');
  const sourcesPath = path.join(dist, 'assets/data/data-sources.json');
  assert.equal(fs.existsSync(registerPath), true);
  assert.equal(fs.existsSync(sourcesPath), true);

  const register = JSON.parse(fs.readFileSync(registerPath, 'utf8'));
  const sources = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'));

  assert.equal(register.meta.joinKey, 'idno');
  assert.equal(register.meta.financialDisplayReady, false);
  assert.equal(register.meta.count, 15578);
  assert.equal(Object.keys(register.entities).length, 15578);

  const firstIdno = Object.keys(register.entities)[0];
  assert.equal(register.entities[firstIdno].idno, firstIdno);
  assert.equal(register.entities[firstIdno].financialDisplayReady, undefined);

  assertNoFinancialFields(register, 'dist osc-register.json');
  assertNoFinancialFields(sources, 'dist data-sources.json');

  assert.ok(Array.isArray(sources.packages));
  assert.ok(sources.packages.length > 0);
  assert.ok(sources.packages.some((row) => row.kind === 'procurement'));
  assert.ok(sources.packages.some((row) => row.kind === 'grant'));
  assert.ok(Array.isArray(sources.registryProvenance));
  assert.ok(sources.registryProvenance.some((row) => row.id === 'rson'));
  assert.ok(sources.registryProvenance.some((row) => row.id === 'ckan-shelf'));

  const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  assert.match(html, /id="registru-osc"/);
  assert.match(html, /id="surse-date"/);
});
