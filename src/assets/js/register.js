import { normalize } from './search.js';

const PAGE_SIZE = 20;

export function lookupByIdno(register, idno) {
  const key = String(idno ?? '').trim();
  if (!key || !register?.entities) return null;
  return register.entities[key] ?? null;
}

export function listEntities(register) {
  return Object.values(register?.entities || {});
}

export function filterRegister(register, query = {}) {
  const q = normalize(query.q || '');
  const forma = query.forma || '';
  const locality = query.locality || '';
  const triad = query.triad || '';
  const status = query.status || '';

  return listEntities(register).filter((entity) => {
    if (forma && entity.forma !== forma) return false;
    if (locality && entity.raion_or_municipiu !== locality) return false;
    if (triad === 'yes' && !entity.in_law86_core_triad) return false;
    if (triad === 'no' && entity.in_law86_core_triad) return false;
    if (status === 'active' && entity.liquidated_at) return false;
    if (status === 'liquidated' && !entity.liquidated_at) return false;
    if (!q) return true;
    if (/^\d{5,13}$/.test(q.replace(/\s+/g, ''))) {
      return String(entity.idno).includes(q.replace(/\s+/g, ''));
    }
    const hay = normalize([entity.idno, entity.name, entity.forma, entity.raion_or_municipiu].join(' '));
    return hay.includes(q);
  }).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ro'));
}

export function paginate(rows, page = 1, pageSize = PAGE_SIZE) {
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * pageSize;
  return {
    page: current,
    pages,
    total,
    rows: rows.slice(start, start + pageSize)
  };
}

export function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'ro'));
}
