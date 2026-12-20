#!/usr/bin/env python3
"""Domain QA invariants for canada-rural-parcel-density-cliff."""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "web" / "data" / "zones.json"


def main() -> None:
    d = json.loads(DATA.read_text(encoding="utf-8"))
    assert d["network_totals"]["plants"] == 21
    assert d["network_totals"]["bases"] == 347
    assert len(d["zones"]) == 6
    print(f"OK: 21 plants, 347 bases, {len(d['zones'])} density zones verified")


if __name__ == "__main__":
    main()
