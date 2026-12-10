# Data notice

## `iran-provinces.json`

The 31 province outlines of Iran used by `kit/three/iran-map.js`.

- Source: [geoBoundaries](https://www.geoboundaries.org) (IRN, ADM1), derived from OpenStreetMap.
- © OpenStreetMap contributors. Available under the
  [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Changes: outlines simplified (fewer points), coordinates rounded to 3 decimals, Persian names added (`fa`).
  Format: `[{ "k": "<English name>", "fa": "<نام فارسی>", "polys": [[[lon, lat], …], …] }]`.

This file is a Produced Work / derivative database under the ODbL: it stays under the ODbL, not under the kit's MIT
licence. If you publish a map built from it, show the attribution where the map is seen, for example:

> © OpenStreetMap contributors · ODbL · geoBoundaries

`3d.html` shows that line on the map stage.
