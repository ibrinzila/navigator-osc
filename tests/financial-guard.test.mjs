import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertFinancialDisplayReady,
  assertNoFinancialFields,
  isForbiddenFieldName
} from '../scripts/financial-guard.mjs';

test('assertFinancialDisplayReady accepts rows that are strictly false', () => {
  assert.doesNotThrow(() => {
    assertFinancialDisplayReady([
      { idno: '1000000000001', financialDisplayReady: false },
      { idno: '1000000000002', financialDisplayReady: false }
    ]);
  });
});

test('assertFinancialDisplayReady fails the build when any row is not false', () => {
  assert.throws(
    () => assertFinancialDisplayReady([
      { idno: '1000000000001', financialDisplayReady: false },
      { idno: '1000000000002', financialDisplayReady: true }
    ]),
    /financialDisplayReady === false/
  );
});

test('assertFinancialDisplayReady fails when the flag is missing', () => {
  assert.throws(
    () => assertFinancialDisplayReady([{ idno: '1000000000001' }]),
    /financialDisplayReady === false/
  );
});

test('forbidden field names cover financial and 2% columns', () => {
  for (const name of [
    'financialDisplayReady',
    'amount_2pct',
    'desemnare_2%',
    'suma_lei',
    'fiscal_total',
    'budgetAmount',
    'twoPercentShare'
  ]) {
    assert.equal(isForbiddenFieldName(name), true, name);
  }
  assert.equal(isForbiddenFieldName('idno'), false);
  assert.equal(isForbiddenFieldName('name'), false);
  assert.equal(isForbiddenFieldName('in_law86_core_triad'), false);
});

test('assertNoFinancialFields fails if shipped JSON contains financial keys', () => {
  assert.throws(
    () => assertNoFinancialFields({
      entities: {
        '1000000000001': { idno: '1000000000001', name: 'Demo', amount_2pct: 12 }
      }
    }, 'osc-register.json'),
    /financial or 2% fields/
  );
});

test('assertNoFinancialFields fails if financialDisplayReady is not false', () => {
  assert.throws(
    () => assertNoFinancialFields({ meta: { financialDisplayReady: true } }, 'osc-register.json'),
    /financialDisplayReady === false/
  );
});

test('assertNoFinancialFields accepts a safe public register payload', () => {
  assert.doesNotThrow(() => {
    assertNoFinancialFields({
      meta: { joinKey: 'idno', count: 1 },
      entities: {
        '1000000000001': {
          idno: '1000000000001',
          name: 'Demo OSC',
          forma: 'Asociaţie obştească',
          raion_or_municipiu: 'r. Orhei',
          registered_at: '2012-01-01',
          liquidated_at: null,
          in_law86_core_triad: true
        }
      }
    }, 'osc-register.json');
  });
});
