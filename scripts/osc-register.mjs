import { assertFinancialDisplayReady, assertNoFinancialFields } from './financial-guard.mjs';

export const SAFE_REGISTER_FIELDS = [
  'idno',
  'name',
  'forma',
  'raion_or_municipiu',
  'registered_at',
  'liquidated_at',
  'in_law86_core_triad'
];

export function toOscRegister(rows, meta = {}) {
  assertFinancialDisplayReady(rows);

  const entities = {};
  for (const row of rows) {
    const idno = String(row?.idno ?? '').trim();
    if (!/^\d{13}$/.test(idno)) {
      throw new Error(`OSC register requires a 13-digit IDNO, got ${JSON.stringify(row?.idno)}`);
    }
    if (entities[idno]) {
      throw new Error(`Duplicate IDNO in OSC register: ${idno}`);
    }
    entities[idno] = {
      idno,
      name: emptyToNull(row.name),
      forma: normalizeForma(row.forma),
      raion_or_municipiu: emptyToNull(row.raion_or_municipiu),
      registered_at: emptyToNull(row.registered_at),
      liquidated_at: emptyToNull(row.liquidated_at),
      in_law86_core_triad: Boolean(row.in_law86_core_triad)
    };
  }

  const register = {
    meta: {
      title: 'Registrul OSC — organizații necomerciale din Republica Moldova',
      joinKey: 'idno',
      financialDisplayReady: false,
      count: Object.keys(entities).length,
      source: 'https://huggingface.co/datasets/icohesionlab/moldova-osc-graph',
      sourceFile: 'osc_graph_ncos.parquet',
      fields: SAFE_REGISTER_FIELDS,
      generatedAt: meta.generatedAt || new Date().toISOString()
    },
    entities
  };

  assertNoFinancialFields(register, 'osc-register.json');
  return register;
}

export function lookupByIdno(register, idno) {
  const key = String(idno ?? '').trim();
  if (!key || !register?.entities) return null;
  return register.entities[key] ?? null;
}

function emptyToNull(value) {
  if (value == null) return null;
  const text = String(value).trim();
  return text ? text : null;
}

function normalizeForma(value) {
  const text = emptyToNull(value);
  return text === '0' ? null : text;
}
