# The Last-10-km Rural Parcel Cliff: Density Physics

Beardwood-Halton-Hammersley (BHH) last-mile routing model anchored to **`CanadaLogisticsSim` network totals (21 sorting plants, 347 delivery bases)** across 6 Canadian density zones.

**Live app:** https://sanh2o.github.io/canada-rural-parcel-density-cliff/

## Run Locally
```bash
python3 scripts/build_data.py
node --test tests/model.test.mjs
node scripts/results.mjs
python3 scripts/qa_domain.py
```

## License
MIT (see `LICENSE`).
