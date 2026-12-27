# Notice

The application source code is licensed under the MIT License.

The guide PDF and cover image are included as source materials for the public-interest navigator and retain their original attribution:

- Title: `Ghid practic pentru organizațiile societății civile privind accesarea resurselor publice în Republica Moldova`
- Authors/attribution shown in the guide: Centrul CONTACT, GIZ, Cancelaria de Stat and listed partners
- Public source: `https://www.gov.md/sites/default/files/users-media/media-15/Ghid%20pentru%20OSC_Accesarea%20resurselor%20publice%20in%20MD.pdf`

The structured dataset in `src/assets/data/navigator-data.json` is a practical navigation layer derived from the guide. It should be verified against live official sources before operational use.

The OSC register and data-sources panel are built from CohesionLab Civic Commons public mirrors:

- `https://huggingface.co/datasets/icohesionlab/moldova-osc-graph` (`osc_graph_ncos.parquet`, 15,578 NCOs). Only safe public fields are shipped. `financialDisplayReady` is asserted `false` on every source row; financial and 2% columns are excluded.
- `https://huggingface.co/datasets/icohesionlab/moldova-ckan-shelf` (`ckan_catalog.parquet`) for grant and procurement package listings.
- `https://huggingface.co/datasets/icohesionlab/moldova-civic-commons-registry` (`registry.json`) for register provenance.

Joins to organizations use IDNO only.
