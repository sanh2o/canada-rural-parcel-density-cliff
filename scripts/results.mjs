import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateZone } from '../web/js/model.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'web/data/zones.json'), 'utf8'));

const header = 'id,zone,stops_km2,door_5d_cad,door_2d_cad,locker_cad,km_per_parcel_5d,co2_g_5d';
const lines = [header];
for (const z of data.zones) {
  const d5 = evaluateZone(z, { deliveryDaysWk: 5, lockerConsolidation: 1 });
  const d2 = evaluateZone(z, { deliveryDaysWk: 2, lockerConsolidation: 1 });
  const lk = evaluateZone(z, { deliveryDaysWk: 5, lockerConsolidation: 10 });
  lines.push([
    z.id, `"${z.name}"`, z.stops_km2.toFixed(2),
    d5.costPerParcelCad.toFixed(2), d2.costPerParcelCad.toFixed(2), lk.costPerParcelCad.toFixed(2),
    d5.kmPerParcel.toFixed(2), d5.co2GPerParcel.toFixed(0),
  ].join(','));
}
fs.writeFileSync(path.join(root, 'results/results.csv'), lines.join('\n') + '\n', 'utf8');

const dt = evaluateZone(data.zones.find((z) => z.id === 'downtown-toronto'));
const ru = evaluateZone(data.zones.find((z) => z.id === 'rural-prairies'));
const md = [
  '# Results — The Last-10-km Rural Parcel Cliff: Density Physics',
  '',
  `- Network totals from CanadaLogisticsSim: **${data.network_totals.plants}** plants, **${data.network_totals.bases}** delivery bases`,
  `- Downtown Toronto: **CAD $${dt.costPerParcelCad.toFixed(2)}/parcel** (${dt.kmPerParcel.toFixed(2)} km)`,
  `- Rural Prairies: **CAD $${ru.costPerParcelCad.toFixed(2)}/parcel** (${ru.kmPerParcel.toFixed(2)} km)`,
  '',
].join('\n');
fs.writeFileSync(path.join(root, 'results/RESULTS.md'), md, 'utf8');
console.log(`Wrote ${data.zones.length} zone rows to results/results.csv and results/RESULTS.md`);
