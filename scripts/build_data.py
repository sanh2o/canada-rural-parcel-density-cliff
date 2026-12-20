#!/usr/bin/env python3
"""Build offline data for canada-rural-parcel-density-cliff from CanadaLogisticsSim."""
from __future__ import annotations

import json
from pathlib import Path

BASE_DIR = Path.home() / "projects" / "CanadaLogisticsSim" / "main" / "dist" / "data"
NET_PATH = BASE_DIR / "national" / "sim_network.json"
PROV_PATH = BASE_DIR / "provinces.json"
OUT_PATH = Path(__file__).resolve().parent.parent / "web" / "data" / "zones.json"


def main() -> None:
    net = json.loads(NET_PATH.read_text(encoding="utf-8"))
    prov = json.loads(PROV_PATH.read_text(encoding="utf-8"))

    zones = [
        {"id": "downtown-toronto",  "name": "Downtown Toronto",       "stops_km2": 65.0, "stem_km": 6.0,  "circuity": 1.25, "note": "Dense mid/high-rise delivery: walking clusters and lobby lockers compress per-parcel cost under CAD $2."},
        {"id": "metro-vancouver",   "name": "Metro Vancouver",        "stops_km2": 28.0, "stem_km": 10.0, "circuity": 1.28, "note": "Mix of towers, townhomes, and detached lots; bridges add modest stem distance."},
        {"id": "suburban-calgary",  "name": "Suburban Calgary/Ottawa","stops_km2": 9.5,  "stem_km": 14.0, "circuity": 1.32, "note": "Cul-de-sac sprawl stretches route length; community mailboxes save substantial stop time."},
        {"id": "bc-interior",       "name": "Small-Town BC Interior", "stops_km2": 2.4,  "stem_km": 22.0, "circuity": 1.38, "note": "Valley corridors and fewer weekly drops drive cost sharply above urban averages."},
        {"id": "rural-prairies",    "name": "Rural Prairies",         "stops_km2": 0.45, "stem_km": 38.0, "circuity": 1.22, "note": "Long grid-road spacing makes 2-day alternating delivery and parcel lockers transformative."},
        {"id": "northern-remote",   "name": "Northern / Remote",      "stops_km2": 0.12, "stem_km": 75.0, "circuity": 1.45, "note": "Extreme low density: every doorstep trip travels kilometres per stop."},
    ]

    prov_summary = [
        {
            "code": p["code"],
            "name": p["name"],
            "fsas": int(p.get("fsas") or 0),
            "rural_fsas": int(p.get("rural_fsas") or 0),
            "land_km2": round(float(p.get("land_km2") or 0), 0),
        }
        for p in prov.get("provinces", [])
    ]

    payload = {
        "source": "CanadaLogisticsSim national network (sim_network.json & provinces.json) + BHH TSP routing physics",
        "network_totals": {
            "plants": len(net.get("plants", [])),
            "bases": len(net.get("bases", [])),
            "runs": len(net.get("runs", [])),
            "interplant_legs": len(net.get("interplant", [])),
            "national_fsa_count": int(prov.get("national_fsa_count") or 0),
        },
        "provinces": prov_summary,
        "zones": zones,
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(f"Loaded {payload['network_totals']['bases']} bases / {payload['network_totals']['plants']} plants -> {len(zones)} zones at {OUT_PATH}")


if __name__ == "__main__":
    main()
