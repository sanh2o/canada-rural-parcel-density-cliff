// Pure ES module: Beardwood-Halton-Hammersley (BHH) last-mile parcel routing & cost model

export function evaluateZone(zone, params = {}) {
  const densityStopsKm2 = Math.max(0.05, params.densityStopsKm2 ?? zone.stops_km2);
  const deliveryDaysWk = Math.max(1, Math.min(7, params.deliveryDaysWk ?? 5)); // 5d vs 2d alternating
  const lockerConsolidation = Math.max(1, params.lockerConsolidation ?? 1);  // drops per stop
  const driverWageCadHr = Math.max(0, params.driverWageCadHr ?? 34);
  const vehicleCadKm = Math.max(0, params.vehicleCadKm ?? 0.68);
  const parcelsPerDay = Math.max(20, params.parcelsPerDay ?? 140);
  const stemKm = Math.max(0, params.stemKm ?? zone.stem_km ?? 14);
  const circuity = zone.circuity ?? 1.3;

  // Alternating delivery (e.g., 2d vs 5d) concentrates more stops per route on delivery days
  const freqFactor = 5 / deliveryDaysWk;
  const effDropDensity = densityStopsKm2 * freqFactor;
  const effStopDensity = effDropDensity / lockerConsolidation;
  const nStops = Math.max(1, parcelsPerDay / lockerConsolidation);
  const areaKm2 = nStops / effStopDensity;

  // BHH theorem: L_tour ≈ 0.765 * circuity * sqrt(N * A)
  const tourKm = 0.765 * circuity * Math.sqrt(nStops * areaKm2);
  const totalRouteKm = 2 * stemKm + tourKm;
  const kmPerParcel = totalRouteKm / parcelsPerDay;

  // Route time: driving @ avg 32 km/h urban to 60 km/h rural + stop service time
  const avgSpeedKmh = Math.min(62, Math.max(22, 58 - Math.log10(Math.max(0.1, effStopDensity) + 1) * 18));
  const driveHrs = totalRouteKm / avgSpeedKmh;
  const serviceSecPerStop = lockerConsolidation > 1 ? 75 + lockerConsolidation * 12 : 45;
  const serviceHrs = (nStops * serviceSecPerStop) / 3600;
  const totalHrs = driveHrs + serviceHrs;

  const laborCost = totalHrs * driverWageCadHr;
  const vehCost = totalRouteKm * vehicleCadKm;
  const costPerParcelCad = (laborCost + vehCost) / parcelsPerDay;
  const co2GPerParcel = kmPerParcel * 265; // typical diesel delivery van ~265 g CO2/km

  return {
    id: zone.id,
    name: zone.name,
    densityStopsKm2,
    effStopDensity,
    nStops,
    tourKm,
    totalRouteKm,
    kmPerParcel,
    totalHrs,
    costPerParcelCad,
    co2GPerParcel,
    laborSharePct: (laborCost / Math.max(0.001, laborCost + vehCost)) * 100,
  };
}
