import test from 'node:test';
import assert from 'node:assert/strict';
import { lookupByIdno, toOscRegister } from '../scripts/osc-register.mjs';

const sampleRows = [
  {
    idno: '1025620011345',
    name: 'Asociaţia Obştească Asociaţia de binefacere "Lumina vieţii"',
    forma: 'Alte organizaţii necomerciale',
    raion_or_municipiu: 'r. Fălești',
    registered_at: '1950-01-01',
    liquidated_at: '2026-03-03',
    in_law86_core_triad: false,
    address: 'MD-5902, FĂLEŞTI',
    leader_raw: 'LUCHIAN ALEXANDRU [Administrator]',
    admin_name: 'LUCHIAN ALEXANDRU',
    financialDisplayReady: false,
    amount_2pct: 999
  },
  {
    idno: '1019620004881',
    name: 'Asociație obștească Asociația obștească "Ad Astra"',
    forma: 'Asociaţie obştească',
    raion_or_municipiu: 'r. Sîngerei',
    registered_at: '1950-01-01',
    liquidated_at: null,
    in_law86_core_triad: true,
    financialDisplayReady: false
  }
];

test('toOscRegister emits an IDNO-keyed payload with only safe public fields', () => {
  const register = toOscRegister(sampleRows);
  assert.equal(register.meta.joinKey, 'idno');
  assert.equal(register.meta.financialDisplayReady, false);
  assert.equal(register.meta.count, 2);
  assert.deepEqual(Object.keys(register.entities).sort(), ['1019620004881', '1025620011345']);

  const entity = register.entities['1025620011345'];
  assert.deepEqual(Object.keys(entity).sort(), [
    'forma',
    'idno',
    'in_law86_core_triad',
    'liquidated_at',
    'name',
    'raion_or_municipiu',
    'registered_at'
  ]);
  assert.equal(entity.address, undefined);
  assert.equal(entity.leader_raw, undefined);
  assert.equal(entity.admin_name, undefined);
  assert.equal(entity.financialDisplayReady, undefined);
  assert.equal(entity.amount_2pct, undefined);
});

test('toOscRegister fails if any source row violates financialDisplayReady === false', () => {
  assert.throws(
    () => toOscRegister([{ ...sampleRows[0], financialDisplayReady: true }]),
    /financialDisplayReady === false/
  );
});

test('toOscRegister treats the sentinel legal form 0 as missing', () => {
  const register = toOscRegister([{
    ...sampleRows[1],
    idno: '1022620002177',
    forma: '0'
  }]);
  assert.equal(register.entities['1022620002177'].forma, null);
});

test('lookupByIdno joins only by IDNO and never by name', () => {
  const register = toOscRegister(sampleRows);
  const hit = lookupByIdno(register, '1019620004881');
  assert.equal(hit?.name, 'Asociație obștească Asociația obștească "Ad Astra"');
  assert.equal(lookupByIdno(register, 'Asociație obștească Asociația obștească "Ad Astra"'), null);
  assert.equal(lookupByIdno(register, ''), null);
});
