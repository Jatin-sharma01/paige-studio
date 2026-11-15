# Animation authoring audit

Scenes SHA-256: `928ba22ca49e243eda71246762cfa123dc4fdfb2fd3c78a7af638e932d8a83f6`

305 scenes; summed scene duration 2875.48 seconds.

This is a planning diagnostic, not a quality score or retention prediction. Shares use summed scene duration; run the standard checker for gaps/overlaps. A character, camera or text key does not prove a useful visual explanation.

| Template | Scenes | Seconds | Time share |
|---|---:|---:|---:|
| kinetic-hook | 124 | 962.2 | 33.5% |
| host-close-talk | 61 | 597.1 | 20.8% |
| host-stats-row | 52 | 571.3 | 19.9% |
| stage-two-characters | 20 | 220.3 | 7.7% |
| full-broll-image | 17 | 158.1 | 5.5% |
| host-checklist | 6 | 110.5 | 3.8% |
| host-money-counter | 8 | 102.8 | 3.6% |
| full-chapter-card | 7 | 51.6 | 1.8% |
| stage-paper-print | 4 | 35.9 | 1.2% |
| full-document | 2 | 33.4 | 1.2% |
| full-globe-map | 2 | 13.1 | 0.5% |
| host-painting | 1 | 13.0 | 0.5% |
| host-versus | 1 | 6.1 | 0.2% |

## Stage shots with no explicit character change

20 shots; 220.3 seconds. Automatic idle/lip sync, camera movement, text and props may still animate. Review whether the cast acts on the idea being narrated.

- s061: 461.51-481.76s, 20.25s
- s077: 602.16-608.92s, 6.76s
- s091: 737.11-746.41s, 9.30s
- s095: 777.70-778.99s, 1.29s
- s104: 851.66-869.80s, 18.14s
- s108: 892.05-900.02s, 7.97s
- s109: 900.02-903.80s, 3.78s
- s119: 986.91-1006.06s, 19.15s
- s131: 1108.21-1119.09s, 10.88s
- s139: 1193.32-1206.38s, 13.06s
- s142: 1218.45-1226.01s, 7.56s
- s162: 1403.02-1414.16s, 11.14s
- s173: 1510.68-1517.12s, 6.44s
- s208: 1848.58-1856.74s, 8.16s
- s217: 1929.41-1940.72s, 11.31s
- s239: 2195.11-2196.98s, 1.87s
- s246: 2265.27-2285.74s, 20.47s
- s255: 2366.25-2382.64s, 16.39s
- s294: 2779.21-2792.92s, 13.71s
- s297: 2807.67-2820.32s, 12.65s

## Long shots to inspect

Twelve seconds is a diagnostic filter, not a new production rule. Listed events count changes per character, so simultaneous changes can count twice.

| Scene | Start | Duration | Template | Characters | Authored character events |
|---|---:|---:|---|---:|---:|
| s037 | 203.95 | 25.55 | host-close-talk | 1 | 2 |
| s227 | 2029.20 | 23.87 | host-checklist | 1 | 2 |
| s058 | 418.33 | 23.39 | host-close-talk | 1 | 2 |
| s093 | 749.68 | 21.15 | kinetic-hook | 0 | 0 |
| s229 | 2069.97 | 20.79 | host-close-talk | 1 | 2 |
| s246 | 2265.27 | 20.47 | stage-two-characters | 1 | 0 |
| s061 | 461.51 | 20.25 | stage-two-characters | 2 | 0 |
| s251 | 2316.50 | 20.08 | kinetic-hook | 0 | 0 |
| s286 | 2691.55 | 19.61 | host-close-talk | 1 | 2 |
| s209 | 1856.74 | 19.48 | host-checklist | 1 | 2 |
| s087 | 691.72 | 19.45 | host-close-talk | 1 | 2 |
| s200 | 1758.19 | 19.41 | host-stats-row | 1 | 2 |
| s226 | 2009.80 | 19.40 | kinetic-hook | 0 | 0 |
| s060 | 442.12 | 19.39 | kinetic-hook | 0 | 0 |
| s240 | 2196.98 | 19.26 | host-close-talk | 1 | 2 |
| s283 | 2659.24 | 19.25 | host-stats-row | 1 | 2 |
| s128 | 1079.02 | 19.20 | full-document | 0 | 0 |
| s119 | 986.91 | 19.15 | stage-two-characters | 2 | 0 |
| s189 | 1647.08 | 19.09 | kinetic-hook | 0 | 0 |
| s248 | 2291.33 | 19.09 | host-stats-row | 1 | 2 |
| s257 | 2387.14 | 18.97 | host-money-counter | 1 | 2 |
| s253 | 2340.90 | 18.88 | stage-paper-print | 0 | 0 |
| s100 | 807.04 | 18.82 | host-stats-row | 1 | 2 |
| s234 | 2119.07 | 18.78 | host-stats-row | 1 | 2 |
| s279 | 2604.35 | 18.67 | host-stats-row | 1 | 2 |
| s082 | 653.10 | 18.48 | host-stats-row | 1 | 2 |
| s206 | 1820.88 | 18.45 | kinetic-hook | 0 | 0 |
| s126 | 1058.81 | 18.31 | host-money-counter | 1 | 2 |
| s201 | 1777.60 | 18.27 | host-stats-row | 1 | 2 |
| s143 | 1226.01 | 18.25 | kinetic-hook | 0 | 0 |
| s104 | 851.66 | 18.14 | stage-two-characters | 1 | 0 |
| s052 | 360.22 | 18.08 | kinetic-hook | 0 | 0 |
| s124 | 1033.20 | 18.05 | host-stats-row | 1 | 2 |
| s138 | 1175.38 | 17.94 | host-stats-row | 1 | 2 |
| s078 | 608.92 | 17.81 | kinetic-hook | 0 | 0 |
| s268 | 2508.32 | 17.79 | host-checklist | 1 | 2 |
| s182 | 1584.34 | 17.75 | host-stats-row | 1 | 2 |
| s293 | 2761.55 | 17.66 | host-close-talk | 1 | 2 |
| s163 | 1414.16 | 17.38 | host-stats-row | 1 | 2 |
| s024 | 100.66 | 17.36 | host-checklist | 1 | 2 |
| s275 | 2564.81 | 17.25 | host-close-talk | 1 | 2 |
| s161 | 1385.93 | 17.09 | host-stats-row | 1 | 2 |
| s228 | 2053.07 | 16.90 | host-checklist | 1 | 2 |
| s214 | 1908.34 | 16.74 | kinetic-hook | 0 | 0 |
| s277 | 2585.06 | 16.73 | kinetic-hook | 0 | 0 |
| s169 | 1475.16 | 16.72 | host-close-talk | 1 | 2 |
| s038 | 229.50 | 16.72 | kinetic-hook | 1 | 1 |
| s145 | 1256.08 | 16.70 | host-stats-row | 1 | 2 |
| s255 | 2366.25 | 16.39 | stage-two-characters | 3 | 0 |
| s136 | 1149.90 | 16.38 | kinetic-hook | 0 | 0 |
| s165 | 1437.49 | 16.33 | host-money-counter | 1 | 2 |
| s195 | 1714.80 | 16.26 | host-stats-row | 1 | 2 |
| s074 | 572.45 | 16.05 | host-stats-row | 1 | 2 |
| s237 | 2165.46 | 16.01 | host-close-talk | 1 | 2 |
| s120 | 1006.06 | 15.95 | kinetic-hook | 0 | 0 |
| s101 | 825.86 | 15.51 | kinetic-hook | 0 | 0 |
| s300 | 2829.15 | 15.41 | full-broll-image | 0 | 0 |
| s147 | 1279.18 | 15.38 | kinetic-hook | 0 | 0 |
| s265 | 2470.89 | 15.29 | host-close-talk | 1 | 2 |
| s051 | 344.96 | 15.26 | host-close-talk | 1 | 2 |
| s191 | 1671.11 | 15.25 | host-close-talk | 1 | 2 |
| s259 | 2410.79 | 15.23 | host-stats-row | 1 | 2 |
| s235 | 2137.85 | 15.18 | kinetic-hook | 0 | 0 |
| s150 | 1312.13 | 15.07 | host-checklist | 1 | 2 |
| s288 | 2714.93 | 14.47 | full-broll-image | 0 | 0 |
| s261 | 2431.58 | 14.35 | kinetic-hook | 1 | 1 |
| s244 | 2241.21 | 14.33 | full-broll-image | 0 | 0 |
| s280 | 2623.02 | 14.24 | full-document | 0 | 0 |
| s222 | 1973.77 | 13.97 | host-stats-row | 1 | 2 |
| s149 | 1298.17 | 13.96 | host-close-talk | 1 | 2 |
| s282 | 2645.35 | 13.89 | host-stats-row | 1 | 2 |
| s294 | 2779.21 | 13.71 | stage-two-characters | 2 | 0 |
| s238 | 2181.47 | 13.64 | kinetic-hook | 0 | 0 |
| s115 | 943.73 | 13.17 | full-chapter-card | 0 | 0 |
| s139 | 1193.32 | 13.06 | stage-two-characters | 2 | 0 |
| s050 | 331.95 | 13.01 | host-painting | 1 | 2 |
| s062 | 481.76 | 12.98 | host-stats-row | 1 | 2 |
| s117 | 967.87 | 12.96 | full-broll-image | 0 | 0 |
| s220 | 1956.24 | 12.96 | kinetic-hook | 0 | 0 |
| s039 | 246.22 | 12.74 | kinetic-hook | 0 | 0 |
| s047 | 307.25 | 12.71 | host-close-talk | 1 | 2 |
| s297 | 2807.67 | 12.65 | stage-two-characters | 2 | 0 |
| s080 | 632.81 | 12.62 | full-broll-image | 0 | 0 |
| s025 | 118.02 | 12.50 | host-stats-row | 1 | 2 |
| s236 | 2153.03 | 12.43 | host-money-counter | 1 | 2 |
| s065 | 503.88 | 12.33 | host-stats-row | 1 | 2 |
| s090 | 724.87 | 12.24 | kinetic-hook | 0 | 0 |
| s192 | 1686.36 | 12.24 | host-close-talk | 1 | 2 |
| s099 | 794.87 | 12.17 | host-close-talk | 1 | 2 |
| s291 | 2745.22 | 12.16 | kinetic-hook | 0 | 0 |
| s056 | 403.11 | 12.12 | host-close-talk | 1 | 2 |
| s174 | 1517.12 | 12.10 | kinetic-hook | 0 | 0 |
