import { assertNoFinancialFields } from './financial-guard.mjs';

const PROCUREMENT_RE = /achizi|mtender|\brsap\b|procurement/i;
const GRANT_RE = /\bgranturi?\b|\bgrants?\b|neramburs|proiectelor aprobate|proiecte c[iî][sș]tig|asisten[tț]a externa|finan[tț]are din|fondul ecologic|\bFEN\b|\bFNDRL\b|eficien[tț][aă] energetic|pl[aă][tț]i directe|proiectelor finan/i;

export const REGISTRY_PROVENANCE_IDS = [
  'rson',
  'ckan-shelf',
  'dataset-gov',
  'procurement',
  'navigator'
];

export function classifyCkanPackage(pkg) {
  const blob = packageBlob(pkg);
  if (PROCUREMENT_RE.test(blob)) return 'procurement';
  if (GRANT_RE.test(blob)) return 'grant';
  return null;
}

export function selectRelevantPackages(packages) {
  return (packages || [])
    .map((pkg) => {
      const kind = classifyCkanPackage(pkg);
      if (!kind) return null;
      return {
        kind,
        id: pkg.id ?? null,
        name: pkg.name ?? null,
        title: pkg.title ?? pkg.name ?? '',
        organization_title: pkg.organization_title ?? null,
        primary_desk: pkg.primary_desk ?? null,
        url: pkg.url ?? null,
        metadata_modified: pkg.metadata_modified ?? null
      };
    })
    .filter(Boolean)
    .sort((a, b) => String(a.title).localeCompare(String(b.title), 'ro'));
}

export function selectRegistryProvenance(registry) {
  const sources = Array.isArray(registry?.sources) ? registry.sources : [];
  const byId = new Map(sources.map((source) => [source.id, source]));
  return REGISTRY_PROVENANCE_IDS.map((id) => byId.get(id)).filter(Boolean).map((source) => ({
    id: source.id,
    name: source.name,
    domain: source.domain ?? null,
    gov_source_url: source.gov_source_url ?? null,
    native_access_status: source.native_access_status ?? null,
    mirror_status: source.mirror_status ?? null,
    license: source.license ?? null,
    as_of: source.as_of ?? null,
    notes: source.notes ?? null,
    huggingface: source.current_mirror_location?.huggingface ?? null
  }));
}

export function buildDataSourcesPayload({ packages, registry, generatedAt } = {}) {
  const payload = {
    meta: {
      title: 'Surse de date — Civic Commons',
      generatedAt: generatedAt || new Date().toISOString(),
      joinKey: 'idno',
      financialDisplayReady: false,
      datasets: [
        {
          id: 'moldova-osc-graph',
          title: 'Moldova OSC Graph — Non-Commercial Organizations Register',
          url: 'https://huggingface.co/datasets/icohesionlab/moldova-osc-graph',
          file: 'osc_graph_ncos.parquet'
        },
        {
          id: 'moldova-ckan-shelf',
          title: 'Moldova CKAN Open Data Shelf Catalog',
          url: 'https://huggingface.co/datasets/icohesionlab/moldova-ckan-shelf',
          file: 'ckan_catalog.parquet'
        },
        {
          id: 'moldova-civic-commons-registry',
          title: 'Moldova Civic Commons Registry',
          url: 'https://huggingface.co/datasets/icohesionlab/moldova-civic-commons-registry',
          file: 'registry.json'
        }
      ]
    },
    packages: selectRelevantPackages(packages),
    registryProvenance: selectRegistryProvenance(registry)
  };
  assertNoFinancialFields(payload, 'data-sources.json');
  return payload;
}

function packageBlob(pkg) {
  const tags = Array.isArray(pkg?.tags) ? pkg.tags.join(' ') : '';
  const desks = Array.isArray(pkg?.desks) ? pkg.desks.join(' ') : '';
  return [pkg?.title, pkg?.name, pkg?.notes, tags]
    .map((value) => String(value ?? ''))
    .join(' ');
}
