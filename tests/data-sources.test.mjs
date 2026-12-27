import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyCkanPackage,
  selectRegistryProvenance,
  selectRelevantPackages
} from '../scripts/data-sources.mjs';

test('classifyCkanPackage marks procurement and grant packages', () => {
  assert.equal(
    classifyCkanPackage({ title: 'Contracte de achizitii publice incheiate in anul 2025', name: 'contracte-2025', tags: [] }),
    'procurement'
  );
  assert.equal(
    classifyCkanPackage({ title: 'Lista Proiectelor aprobate pentru finantare din FEN', name: 'fen', tags: ['grant'] }),
    'grant'
  );
  assert.equal(
    classifyCkanPackage({ title: 'Nascuti', name: 'nascuti', tags: [] }),
    null
  );
  assert.equal(
    classifyCkanPackage({
      title: 'Migratiunea populatiei',
      name: '4853-migratiunea-populatiei',
      notes: 'Date privind numarul de imigranti',
      tags: ['imigranţi'],
      organization_title: 'Biroul Național de Statistică'
    }),
    null
  );
  assert.equal(
    classifyCkanPackage({
      title: 'Informație privind activitatea de înregistrare a ÎS Cadastru',
      name: 'cadastru',
      tags: [],
      organization_title: 'Agenția Achiziții Publice'
    }),
    null
  );
});

test('selectRelevantPackages keeps grants and procurement only', () => {
  const selected = selectRelevantPackages([
    { title: 'Nascuti', name: 'nascuti', tags: [], url: 'https://example.test/nascuti' },
    { title: 'Planul de achiziţii publice', name: 'plan-achizitii', tags: [], url: 'https://example.test/plan', organization_title: 'AAP', primary_desk: 'budget_finance_civic' },
    { title: 'Lista proiectelor de asistenta externa in derulare', name: 'asistenta', tags: [], url: 'https://example.test/grant', organization_title: 'Cancelaria', primary_desk: 'budget_finance_civic' }
  ]);
  assert.equal(selected.length, 2);
  assert.deepEqual(selected.map((row) => row.kind).sort(), ['grant', 'procurement']);
  assert.ok(selected.every((row) => row.url && row.title));
});

test('selectRegistryProvenance keeps RSON, CKAN shelf, catalog and procurement sources', () => {
  const selected = selectRegistryProvenance({
    sources: [
      { id: 'rson', name: 'Non-commercial orgs', gov_source_url: 'https://dataset.gov.md/rson', native_access_status: 'broken', notes: '15,578 IDNO', as_of: '2026-09-28' },
      { id: 'ckan-shelf', name: 'Moldova CKAN Shelf', gov_source_url: 'https://dataset.gov.md/api/3/action', native_access_status: 'api_open', notes: '326 packages', as_of: '2026-10-07' },
      { id: 'dataset-gov', name: 'Open-data catalog', gov_source_url: 'https://dataset.gov.md/', native_access_status: 'api_open', notes: 'catalog', as_of: '2026-10-07' },
      { id: 'procurement', name: 'Procurement', gov_source_url: 'https://data.open-contracting.org/en/publication/85', native_access_status: 'bulk_download', notes: 'tenders', as_of: '2026-07-06' },
      { id: 'courts', name: 'Courts', gov_source_url: 'https://example.test/courts', native_access_status: 'html_scrape', notes: 'skip', as_of: '2026-10-07' }
    ]
  });
  assert.deepEqual(selected.map((row) => row.id), ['rson', 'ckan-shelf', 'dataset-gov', 'procurement']);
});
