const FORBIDDEN_FIELD_RE = /financial|amount|suma|2\s*%|2pct|two[-_]?percent|desemnare|fiscal|buget|budget|revenue|income|\blei\b|\bmdl\b/i;

export function isForbiddenFieldName(name) {
  return FORBIDDEN_FIELD_RE.test(String(name ?? ''));
}

export function assertFinancialDisplayReady(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('financialDisplayReady === false check failed: no source rows to validate');
  }
  for (const [index, row] of rows.entries()) {
    if (row?.financialDisplayReady !== false) {
      const idno = row?.idno ?? `row ${index}`;
      throw new Error(
        `financialDisplayReady === false violated for ${idno}: got ${JSON.stringify(row?.financialDisplayReady)}`
      );
    }
  }
}

export function assertNoFinancialFields(value, label = 'payload') {
  walk(value, label);
}

function walk(value, path) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => walk(item, `${path}[${index}]`));
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (key === 'financialDisplayReady') {
      if (child !== false) {
        throw new Error(`financialDisplayReady === false violated in ${path}`);
      }
      continue;
    }
    if (isForbiddenFieldName(key)) {
      throw new Error(`financial or 2% fields are not allowed in ${path}: ${key}`);
    }
    walk(child, `${path}.${key}`);
  }
}
