import test from 'node:test';
import assert from 'node:assert/strict';
import { filterRegister, lookupByIdno, paginate } from '../src/assets/js/register.js';

const register = {
  entities: {
    '1019620004881': {
      idno: '1019620004881',
      name: 'Asociație obștească "Ad Astra"',
      forma: 'Asociaţie obştească',
      raion_or_municipiu: 'r. Sîngerei',
      registered_at: '1950-01-01',
      liquidated_at: null,
      in_law86_core_triad: true
    },
    '1025620011345': {
      idno: '1025620011345',
      name: 'Asociaţia de binefacere "Lumina vieţii"',
      forma: 'Alte organizaţii necomerciale',
      raion_or_municipiu: 'r. Fălești',
      registered_at: '1950-01-01',
      liquidated_at: '2026-03-03',
      in_law86_core_triad: false
    }
  }
};

test('register search matches IDNO, name, legal form and locality', () => {
  assert.equal(filterRegister(register, { q: '1019620004881' }).length, 1);
  assert.equal(filterRegister(register, { q: 'Ad Astra' })[0].idno, '1019620004881');
  assert.equal(filterRegister(register, { q: 'Fălești' })[0].idno, '1025620011345');
  assert.equal(filterRegister(register, { forma: 'Asociaţie obştească' }).length, 1);
  assert.equal(filterRegister(register, { locality: 'r. Fălești', status: 'liquidated' }).length, 1);
});

test('lookupByIdno does not resolve an organization by name', () => {
  assert.equal(lookupByIdno(register, '1019620004881').name.includes('Ad Astra'), true);
  assert.equal(lookupByIdno(register, 'Asociație obștească "Ad Astra"'), null);
});

test('paginate returns a stable page of register rows', () => {
  const rows = filterRegister(register, {});
  const page = paginate(rows, 1, 1);
  assert.equal(page.total, 2);
  assert.equal(page.pages, 2);
  assert.equal(page.rows.length, 1);
});
