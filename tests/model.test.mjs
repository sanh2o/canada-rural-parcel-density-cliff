import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { evaluateZone } from '../web/js/model.js';

const data = JSON.parse(fs.readFileSync(new URL('../web/data/zones.json', import.meta.url), 'utf8'));
const dt = data.zones.find((z) => z.id === 'downtown-toronto');
const rural = data.zones.find((z) => z.id === 'rural-prairies');

test('dataset loads real CanadaLogisticsSim network totals (21 plants, 347 bases)', () => {
  assert.equal(data.network_totals.plants, 21);
  assert.equal(data.network_totals.bases, 347);
  assert.equal(data.zones.length, 6);
});

test('low-density rural Prairies costs > 3x downtown Toronto per parcel', () => {
  const rD = evaluateZone(dt);
  const rR = evaluateZone(rural);
  assert.ok(rR.costPerParcelCad > rD.costPerParcelCad * 3);
  assert.ok(rR.kmPerParcel > rD.kmPerParcel * 5);
});

test('community parcel locker consolidation cuts route km per parcel', () => {
  const door = evaluateZone(rural, { lockerConsolidation: 1 });
  const box = evaluateZone(rural, { lockerConsolidation: 10 });
  assert.ok(box.tourKm < door.tourKm);
  assert.ok(box.costPerParcelCad < door.costPerParcelCad);
});

test('2-day alternating delivery beats 5-day doorstep on cost and CO2', () => {
  const d5 = evaluateZone(rural, { deliveryDaysWk: 5 });
  const d2 = evaluateZone(rural, { deliveryDaysWk: 2 });
  assert.ok(d2.tourKm < d5.tourKm);
  assert.ok(d2.co2GPerParcel < d5.co2GPerParcel);
  assert.ok(d2.costPerParcelCad < d5.costPerParcelCad);
});

test('explicit zero driverWageCadHr and vehicleCadKm yields zero parcel cost', () => {
  const r = evaluateZone(dt, { driverWageCadHr: 0, vehicleCadKm: 0 });
  assert.equal(r.costPerParcelCad, 0);
});

test('explicit zero stemKm yields totalRouteKm equal to tourKm', () => {
  const r = evaluateZone(rural, { stemKm: 0 });
  assert.ok(Math.abs(r.totalRouteKm - r.tourKm) < 1e-9);
});

test('BHH tour distance scales strictly with 1/sqrt(density) for fixed parcels', () => {
  const a = evaluateZone(rural, { densityStopsKm2: 1, stemKm: 0 });
  const b = evaluateZone(rural, { densityStopsKm2: 4, stemKm: 0 });
  assert.ok(Math.abs(a.tourKm / b.tourKm - 2.0) < 1e-6);
});

test('higher driver wage raises cost per parcel monotonically', () => {
  const lo = evaluateZone(dt, { driverWageCadHr: 25 });
  const hi = evaluateZone(dt, { driverWageCadHr: 50 });
  assert.ok(hi.costPerParcelCad > lo.costPerParcelCad);
});

test('co2GPerParcel equals kmPerParcel * 265', () => {
  const r = evaluateZone(rural);
  assert.ok(Math.abs(r.co2GPerParcel - r.kmPerParcel * 265) < 1e-9);
});

test('laborSharePct bounded cleanly in [0, 100]', () => {
  for (const z of data.zones) {
    const r = evaluateZone(z);
    assert.ok(r.laborSharePct >= 0 && r.laborSharePct <= 100);
  }
});

test('northern remote has highest cost per parcel across all 6 zones', () => {
  const sorted = data.zones.map((z) => evaluateZone(z)).sort((a, b) => b.costPerParcelCad - a.costPerParcelCad);
  assert.equal(sorted[0].id, 'northern-remote');
});

test('tourKm is strictly positive for all zones', () => {
  for (const z of data.zones) {
    assert.ok(evaluateZone(z).tourKm > 0);
  }
});
