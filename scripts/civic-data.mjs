import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parquetReadObjects } from 'hyparquet';
import { compressors } from 'hyparquet-compressors';
import { assertNoFinancialFields } from './financial-guard.mjs';
import { toOscRegister } from './osc-register.mjs';
import { buildDataSourcesPayload } from './data-sources.mjs';

const HF = {
  oscParquet: {
    url: 'https://huggingface.co/datasets/icohesionlab/moldova-osc-graph/resolve/main/osc_graph_ncos.parquet',
    file: 'osc_graph_ncos.parquet',
    sha256: 'f26cd632d447593d3503f8c0339cab65c38a1ee4fb3f1ceb45390903c9d68c25'
  },
  ckanCatalog: {
    url: 'https://huggingface.co/datasets/icohesionlab/moldova-ckan-shelf/resolve/main/ckan_catalog.parquet',
    file: 'ckan_catalog.parquet',
    sha256: '16bf95084d254b543ac74ea212cc759e809a345dd2a600302e473d296315d202'
  },
  registry: {
    url: 'https://huggingface.co/datasets/icohesionlab/moldova-civic-commons-registry/resolve/main/registry.json',
    file: 'registry.json',
    sha256: '644ec51cc5cdbaef32e05f892b500c3b5428e7087c82c47b986952c8ac6435af'
  }
};

export async function buildCivicData(root, dist) {
  const cacheDir = path.join(root, 'tmp', 'hf-cache');
  fs.mkdirSync(cacheDir, { recursive: true });

  const oscPath = await downloadCached(HF.oscParquet, cacheDir);
  const ckanPath = await downloadCached(HF.ckanCatalog, cacheDir);
  const registryPath = await downloadCached(HF.registry, cacheDir);

  const oscRows = await readParquet(oscPath);
  const ckanRows = await readParquet(ckanPath);
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));

  if (oscRows.length !== 15578) {
    throw new Error(`Expected 15,578 OSC rows, got ${oscRows.length}`);
  }

  const generatedAt = new Date().toISOString();
  const register = toOscRegister(oscRows, { generatedAt });
  const sources = buildDataSourcesPayload({
    packages: ckanRows,
    registry,
    generatedAt
  });

  if (register.meta.count !== 15578) {
    throw new Error(`Expected 15,578 IDNO-keyed OSC entities, got ${register.meta.count}`);
  }
  if (!sources.packages.length) {
    throw new Error('Expected grant/procurement packages from moldova-ckan-shelf');
  }

  assertNoFinancialFields(register, 'osc-register.json');
  assertNoFinancialFields(sources, 'data-sources.json');

  const outDir = path.join(dist, 'assets', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'osc-register.json'), JSON.stringify(register));
  fs.writeFileSync(path.join(outDir, 'data-sources.json'), JSON.stringify(sources));

  return { register, sources };
}

async function downloadCached(spec, cacheDir) {
  const dest = path.join(cacheDir, spec.file);
  if (fs.existsSync(dest) && sha256File(dest) === spec.sha256) return dest;

  const response = await fetch(spec.url);
  if (!response.ok) {
    throw new Error(`Failed to download ${spec.url}: HTTP ${response.status}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  const digest = crypto.createHash('sha256').update(buffer).digest('hex');
  if (digest !== spec.sha256) {
    throw new Error(`SHA-256 mismatch for ${spec.file}: expected ${spec.sha256}, got ${digest}`);
  }
  fs.writeFileSync(dest, buffer);
  return dest;
}

async function readParquet(filePath) {
  const buf = fs.readFileSync(filePath);
  const file = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return parquetReadObjects({ file, compressors });
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}
