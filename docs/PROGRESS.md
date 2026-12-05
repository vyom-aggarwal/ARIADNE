# ARIADNE progress

Last updated: 2026-12-04 UTC (UI comfort pass built on branch `ui-comfort` as a draft PR, not merged: main and the judges' site are unchanged while judging runs; the submitted state is tagged `space-apps-2026-submission`).

## Status

| Phase | Status |
| --- | --- |
| Kickoff | Done. Sources for Phases 1 and 2 verified (docs/SOURCES_LOG.md); findings applied to PROMPT.md and docs/PLAN.md |
| 0 Repo and guardrails | Done 2026-11-08: all ten acceptance tests pass; CI green; site live at https://vyom-aggarwal.github.io/ARIADNE/ |
| 1 Sites and data | Done 2026-11-08: B1 to B7 pass in CI; B8 to B10 pass on the real crops (docs/coverage/) |
| 2 Derived layers | Done 2026-11-09: C1 to C21 pass; validation.json holds the calibration (PASS). Follow-up done: footprint-scale slope re-run once (boxwork 79.8%, still FAIL; Murray Buttes held out 99.8%, PASS), DEM seams mapped, ridge labeling page built. Ridge precision and recall wait for the team's labels |
| 3 Route engine | Done 2026-11-09, revised after review: D1 to D14 pass; plans visit whole transects within the 6 h EVA; presets differ by safety settings; thread holds in 1000 of 1000 boxwork scenarios; browser solver at 101.2% of the time-limited OR-Tools reference (worst 98.8%). The walker model is a labeled stand-in (NASA/TP-2010-216125 publishes no coefficients) |
| 4 Habitat Planner | Done 2026-11-09: E1 to E10 pass (CI run 42684297699 green; Pages deploy 42684506684 serves the planner); first map 2.1 s (3 s target) and 3.1 to 4.5 s at 4× CPU slowdown in four of five runs (5 s budget; one run over) |
| 4b Rover as mobile comms relay | Done 2026-11-09: F1 to F5 pass (CI run 42696159967 green, Pages deploy 42696408772); 3 relay sites put 112 of 150 pool transects in sight (staging alone: 41); the 6 h limit, not comms, still caps the boxwork plans; thread holds in 1000 of 1000 |
| 4c Phase 4 review | Done 2026-11-13 (CI run 43482693282 green, Pages deploy 43482962132): E11 to E15 pass; the rover is the shelter and the presets separate (Safest 4 transects, value 10.93; Balanced 7, 18.94; Most science 7, 19.11); storm mode by lowest dose; price of safety; assumptions panel and Validation tab |
| 5 Visor HUD, Cuff Tablet, printed card | Done locally 2026-11-13: G1 to G9 pass (89 Vitest, 14 Playwright); HUD never shows more than four elements; colorblind check passes; card prints on one page; tablet works offline. CI run 43489176852 green (Python 3.12, 3.13, web); Pages deploy 43489508024 serves the new tabs (G10) |
| 6 Time Machine (storm replay) | Done 2026-11-15 (CI run 43766622316 green): H1 to H5 pass; light time within 0.001 s of Horizons; DONKI snapshot; the May 20, 2024 replay raises storm mode on cue with RAD's 8,100 µGy beside modeled doses. Weather (REMS) and the Earth backroom not built |
| 7 Validation tab | Built with Phase 4c (renders validation.json with site notes) |
| 8 Site 2 generator | Not built (final-sprint decision): Murray Buttes is the second site the same pipeline built; the frontier site is future work |
| 9 Submission | Done 2026-11-15 (CI run 43767617748 green; Pages deploy 43767821489 serves the replay; the team submits): docs/SUBMISSION.md for every 2026 form field, AI_USE.md split into team decisions and AI work, README, VIDEO_SCRIPT.md with English subtitles, SLIDES.md (seven slides), Playwright footage (`make footage`) |
| UI comfort pass | Built 2026-12-04 on branch `ui-comfort` (draft PR; the team decides when it ships): calmer dark and light themes, larger type, label marks once per panel, quiet map palettes, a darker 3D sky and plated visor; a new comfort test and label audit pass with every earlier test (see below) |

## Human decisions (2026-11-08)

Decisions approved by the team, most proposed by Claude (claude.ai), which generated the project concept, docs/PLAN.md and PROMPT.md on November 8, 2026 (UTC) and reviewed each phase report. Wherever this repository says "team decision", it means a decision approved by the team.

- **Clearance:** approved by the team's Local Lead to build before November 14.
- **Repo and site:** the GitHub repo is public (it already was) and GitHub Pages is to be enabled in Phase 0.
- **Setup:** pip venv with prebuilt wheels (bundled GDAL); the Makefile is the single source of commands and CI runs it on Linux; locally, GNU make through Chocolatey from Git Bash; PLAN.md moves to docs/.
- **Python version:** use 3.13 locally if OR-Tools and numba install there, otherwise pin 3.12. Result below: both work, so no pin.
- **Open items kept open:** the Photojournal boxwork set (Phase 4) and DONKI (Phase 6).
- **Phase 2 spec changes (2026-11-08):** (1) far-field horizons: 2 km on the 1 m DEM, then to about 100 km on a coarse regional DEM, reporting the sunrise and sunset shift; (2) calibrate n so that S(parking spot) / S(the RAD study's baseline positions) = 0.96, with far-field horizons at both; (3) use Ehresmann et al. 2021 (doi:10.1029/2021JE006851) for the Murray Buttes figures and Guo et al. 2021 (doi:10.1007/s00159-021-00136-5) for a dose-pressure coefficient, verified first; (4) drill sites Altadena, Valle de la Luna, Nevado Sajama and Nevado Sajama2, sols from NASA's Curiosity blog and positions from PLACES; (5) describe the Mars24 example mismatch as rounding unless it can be shown otherwise. Applied to PROMPT.md and docs/PLAN.md; evidence in docs/SOURCES_LOG.md (Phase 2 verification pass).
- **Phase 2 follow-up (2026-11-09):** (1) compute slope at each traveller's footprint scale on physical grounds, not to hit the target: the rover from Curiosity's published dimensions, the walker no finer than the DEM's effective resolution; fix the method before re-running, re-run the check once, keep the failed first result in validation.json beside the new one, and run the rover check on the Murray Buttes traverse as a held-out test; report a miss as is. (2) Map the DEM mosaic seams from the stereo-pair footprints into the uncertainty layer and check whether no-go cells on Curiosity's path sit on a seam. (3) Build a local labeling page (25 cm image and hillshade chips at random points, stratified by predicted class) for about 250 labels; split them into tuning and test halves before tuning; tune on the first half only and report precision and recall on the second; consider a smoothed DEM for TPI and image texture; regenerate the transects from the tuned map. (4) Continue with Phase 3 without waiting for the labels.
- **Phase 3 review (2026-11-09):** (1) walkability: no more re-runs; report the boxwork FAIL (79.8%) beside the Murray Buttes PASS (99.8%) with the diagnosis (ridges at the DEM's resolution limit, seams add false alarms), say that the check can only measure false alarms, keep the planner conservative, and mark slope no-go cells in seam or low-confidence zones on the HUD and tablet as "map may be over-cautious here, check by eye". (2) EVA length: align with the spec's 6 h plus a 30 min reserve (PLACEHOLDER). (3) Route each fracture-wall-hollow transect as one node with its combined service time and internal walk. (4) Presets differ by safety settings: Safest reserve 45 min, shelter limit 10 min, caution and uncertainty penalties ×3; Balanced the defaults; Most science Balanced's limits, no caution penalty, maximise complete transects (all PLACEHOLDER). (5) Describe OR-Tools as a time-limited reference, not an optimum, and report the worst case. (6) Phase 4, then the rover as a mobile comms relay: a few reachable overwatch points it moves between during the EVA, with the thread ending wherever the rover is.
- **Phase 4 review (2026-11-10):** (1) shelter rule: walking minutes to the rover, wherever it is on its relay schedule, 20 min (PLACEHOLDER), Safest 10; terrain shielding stays as information, not shelter (it blocks a few percent at most; S ≤ 0.95 removed nothing). (2) Storm mode: the destination with the lowest modeled dose over the event, counting the exposed walk, not the earliest arrival; the rover's S stays a labeled PLACEHOLDER. (3) Presets should separate under the new rule (say so if not), and the route options get a price-of-safety line: the science value Safest gives up and the margin it gains against Most science. (4) A site-level note in the assumptions panel and the Validation tab that slope no-go classes in boxwork terrain are conservative. (5) PROMPT.md and docs/PLAN.md to match; then Phase 5.
- **Final sprint (2026-11-13; submission closes Sunday 2026-11-15, 11:59 p.m. local time):** (1) run the Python pipeline under WSL (Ubuntu); change no Windows security setting. (2) The station steps came from NASA's 2023-24 SUITS mission description (Mars), now offline: keep the neutral wording, and cite Ross and Eppler 2015 (NASA JSC) only if verified. (3) Priorities: Phase 6 centred on the May 20, 2024 storm replay; then Phase 9 submission assets (README and docs/SUBMISSION.md for every form field, Playwright footage, VIDEO_SCRIPT.md with English subtitles, SLIDES.md), with AI_USE.md and the Use of AI text separating the team's decisions from what Claude Code built; Phase 8 only if both are done by Saturday evening, otherwise Murray Buttes stands as the second site the same pipeline built and the frontier site is future work. (4) Ridge labels: tune under WSL if they arrive; otherwise the ridge map stays "not validated". (5) Check the 2026 Project Submission and Judging & Awards guides and flag rule changes.

- **Disclosure correction (2026-11-15):** the ARIADNE idea and plan were not written by the team before any AI work: Claude (claude.ai) generated the concept, PLAN.md and PROMPT.md on November 8 from the challenge statement, at the team's request, and later reviewed each phase and proposed most of the decisions the team approved. The idea was SI-generated before the 2026 SI rule (November 13) was published; AI_USE.md, the README and the Use of SI text now state both facts.

- **Logo (2026-11-15, late evening):** the team asked for a logo and favicon. Rule 5 and the earlier design brief ("the wordmark is typographic, not a logo image") rule out AI-generated images. The mark is SVG code that Claude Code wrote from two straight strokes and a dot (a peak that is both the A and Mount Sharp, with a dot for the walker; a first draft with Mars ground and a route was dropped as too busy), with no image generator, on branch `logo`. AI_USE.md, CREDITS.md, the README, the footer and the Use of SI text name it as the one exception to that rule. The team had it merged on 2026-11-16, after the submission deadline; the 2026 guide's watermark rule for SI-generated images was raised before the merge.

## Kickoff findings that change the plan

Full evidence is in docs/SOURCES_LOG.md. PROMPT.md and docs/PLAN.md now carry these corrections.

1. **PLACES moved.** Use https://planetarydata.jpl.nasa.gov/img/data/msl/msl_places/data_localizations/localized_interp.csv. The old `MSLPLC_1XXX` URL returns 404. The table uses the same equirectangular meters as the USGS mosaics.
2. **The 25 cm orthophoto is about 50 GB**, not 23 GB. It is uncompressed with one row per strip, so windowed reads work but are slow (about 15 s per 100 m square). Crop each site once and cache it. The HiRISE color COG is fast but covers only the boxwork, not Murray Buttes.
3. **The DEM is not cloud-optimized either** (one row per strip). A site crop over `/vsicurl/` should take a few minutes; cache it.
4. **HiRISE-grade elevation over the boxwork is likely.** Public HiRISE DTM DTEEC_019698_1750_019988_1750 (the USGS "T3" pair) covers 100% of the rover path and 96% of the site box, and DTEEC_009149_1750_009294_1750 ("Traverse") covers 100% of the path. Ames Stereo Pipeline gap-fill is probably unnecessary; the Phase 1 coverage report will confirm.
5. **Site boxes:** boxwork = sols 4527 to 4852, rover extent 514 × 924 m, buffered box E 8,141,606 to 8,145,119 m, N −286,731 to −282,807 m. Murray Buttes parking spot = site 57, drive 2798, about E 8,141,565, N −278,307. Both boxes fall inside the DEM and the 25 cm mosaic.
6. **THEMIS on Trek is 8-bit display imagery**, not calibrated thermal inertia, so the sand proxy is relative only.
7. **The REMS daily feed is "outreach purposes only."** Use it only for the Now display, labeled; compute from the PDS REMS bundle, which runs to sol 4843.
8. **Boxwork drill samples: three in 2025, plus a fourth in January 2026.** NASA (Feb 23, 2026) reports three samples collected in 2025 (ridgetop, hollow bedrock, transitional area) and a fourth collected recently for wet chemistry. The Curiosity blog for sols 4798 to 4803 shows that fourth hole, "Nevado Sajama2", beside the earlier "Nevado Sajama" hole on sol 4795 (January 31, 2026). The kickoff note "three, not four" was incomplete and is corrected.
9. **MSL sol definition:** sol 0 is the touchdown sol, and the mission clock is LMST at 137.42° E (Mars24 notes). The REMS feed confirms all five sol fixtures to within one day.
10. Prior science targets come from ChemCam oxide tables (target name, SCLK, distance) joined to PLACES by SCLK.

## Decisions

- **Python:** pip venv at `.venv/` with prebuilt wheels. On 2026-11-08, Python 3.13.14 on this Windows machine installed and ran OR-Tools 9.15.6755 (CP-SAT solve and routing manager), numba 0.68.1 (an `njit` function), rasterio 1.5.2, NumPy 2.5.4, SciPy 1.18.1, scikit-image 0.26.0, astroquery 0.4.11, pyproj 3.8.0, shapely 2.2.0, pandas 3.1.1 and pytest 9.2.0. So there is no 3.12 pin: `requires-python >= 3.12`, and CI tests 3.12 and 3.13 on Linux.
- **make:** the Makefile is the single source of commands; CI runs it on Linux. GNU make is not yet installed on this machine (`choco install make` from an administrator shell adds it); until then the same commands run directly.
- **Node:** Node 24 LTS locally and in CI (`.nvmrc`).
- **GitHub Actions:** current majors that run on Node 24: checkout v7, setup-python v7, setup-node v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5.
- **Deploys only after green CI:** deploy.yml runs when the CI workflow succeeds on `main` (or by manual dispatch) and builds the commit that CI tested.
- **Raw data cache:** `data/` (gitignored). Expect about 1 GB per site for crops; the full 50 GB mosaic is never downloaded.
- **Line endings:** `.gitattributes` keeps LF in the repo, since this machine has `core.autocrlf` on and CI is Linux.

## Phase 0 plan: repo and guardrails

Build the skeleton every later phase plugs into, with the project rules enforced by tests from the first commit.

1. Move PLAN.md to docs/ (done) and apply the kickoff findings to PROMPT.md and docs/PLAN.md (done).
2. Add LICENSE (Apache-2.0, official text), README.md shaped like the Space Apps project form, AI_USE.md, CREDITS.md, `.gitignore`, `.gitattributes`, `.nvmrc`.
3. Pipeline skeleton: `pipeline/pyproject.toml` (package `ariadne`), a CLI with the commands from PROMPT.md section 8 that say clearly which phase builds them, and a guardrails module for repo checks.
4. Web skeleton: Vite, React and TypeScript placeholder page with Vitest, Playwright and axe-core.
5. Makefile with every target from CLAUDE.md, plus the smaller targets CI uses.
6. `.github/workflows/ci.yml` and `deploy.yml`; enable GitHub Pages with the Actions source.

### Phase 0 acceptance tests

| ID | Test | Where |
| --- | --- | --- |
| A1 | LICENSE is the Apache-2.0 text; README.md, AI_USE.md, CREDITS.md, CLAUDE.md, PROMPT.md and docs/PROGRESS.md, SOURCES_LOG.md and PLAN.md exist | `pipeline/tests/test_guardrails.py` |
| A2 | Every source file (Python, TypeScript, JavaScript, CSS, HTML, YAML, TOML, Makefile) starts with the one-line AI-assistance header | `pipeline/tests/test_guardrails.py` |
| A3 | No API keys, tokens or secrets in any tracked file | `pipeline/tests/test_guardrails.py` |
| A4 | Every commit after the two pre-rule commits ends with "AI-assisted: Claude Code" | `python -m ariadne.guardrails trailers` in CI |
| A5 | OR-Tools (CP-SAT and routing), numba, rasterio and the rest of the stack import and run on Python 3.12 and 3.13 | `pipeline/tests/test_environment.py`, CI matrix |
| A6 | `python -m ariadne --help` lists every command; commands not built yet exit with code 2 and name the phase that builds them | `pipeline/tests/test_cli.py` |
| A7 | The placeholder page shows the ARIADNE heading, a plain-English summary, and links to the source code, AI use and credits; it has one main landmark and one h1 | `web/tests/App.test.tsx` |
| A8 | Every npm package in the lockfile has an allowed open license | `web/scripts/check-licenses.mjs` |
| A9 | The built page has no axe-core WCAG 2.1 A or AA violations in Chromium, and every link can be reached with the Tab key | `web/e2e/placeholder.spec.ts` |
| A10 | CI is green on `main`, the deploy workflow succeeds, and the Pages URL serves the placeholder heading | GitHub Actions and a fetch of the Pages URL |

### Phase 0 evidence

- **Commits:** `bd960a8` kickoff docs; `c54ec4d` license, AI disclosure, credits, README; `f878dc6` web placeholder and tests; `8eba763` pipeline skeleton, guardrails, Makefile, CI; `67f0179` Pages deploy.
- **Local run:** 52 pipeline tests pass on Python 3.13 (A1 to A6), ruff clean, all three guardrails pass; 17 Vitest tests pass (A7, A8 unit tests); `npm run licenses` passes for all 138 npm packages (A8); 4 Playwright tests pass on the production build in Chromium (A9: no axe WCAG 2.1 A/AA violations in light or dark mode, all links reachable by Tab, visible focus outline, standards mode despite the header comment before the doctype).
- **CI:** run 42533117810 on `67f0179`: Pipeline (Python 3.12) success, Pipeline (Python 3.13) success, Web success. This was the first real run of the Makefile, since GNU make is not installed on this machine.
- **Deploy:** run 42533196737 (build and deploy both succeeded), triggered by the green CI run. Pages is enabled with the GitHub Actions source and HTTPS enforced. Fetching https://vyom-aggarwal.github.io/ARIADNE/ returned HTTP 200 with title "ARIADNE"; its script (HTTP 200) renders the "ARIADNE" h1 and the summary text, and its stylesheet returns HTTP 200 (A10).
- **Self-review:** the page shows no data values, so no labels are due yet; it says plainly that it is a placeholder. Every library is credited with its license; all licenses are OSI-approved. No NASA graphics, no AI-generated media, no secrets.

## Phase 1 plan: sites and data

Turn the kickoff checks into a repeatable `make fetch SITE=<site>` that crops every source to a site box, records where each file came from, and proves the crops sit in the right place.

1. **Time.** Mars24 (GISS algorithm, steps A to D) and MSL mission time in `pipeline/ariadne/models/`. TT − UTC comes from the IERS leap-second table, bundled with its expiry date. MSL sol N starts at local mean midnight at 137.42° E, with sol 0 the touchdown sol. Touchdown is 2012-08-06 05:17:57 UTC per NAIF's MSL LMST clock kernel (`naif-msl-lmst`), which also gives sol 0's midnight at the actual landing site, an independent check.
2. **Site configs.** `config/sites/boxwork.yaml` (Curiosity's localizations between 2025-05-01 and 2026-03-31 UTC, buffered by 1.5 km, PLACEHOLDER) and `config/sites/murray-buttes.yaml` (the parking position held from 2016-09-09 to 2016-09-21, buffered by 2 km, PLACEHOLDER, so horizons are complete), plus `config/sources.yaml` listing each source with its URL, product ID, resolution, credit and license.
3. **Fetch with provenance.** Download PLACES once; derive the site box; snap it outward to each source's pixel grid; read the window in parallel row bands over `/vsicurl/`; write Cloud Optimized GeoTIFFs (DEM float32 with nodata −32767; orthophoto uint8 with nodata 0; HiRISE color where it covers the site). Every product gets a provenance record with the fields PROMPT.md section 3 lists. Re-running skips products whose record matches.
4. **Coverage.** Query ODE for the footprints of the 12 USGS HiRISE stereo pairs and the public HiRISE DTMs; a pair's stereo footprint is the overlap of its two images. Rasterize onto the DEM crop grid as a source-class mask (HiRISE stereo, or "CTX, HRSC or MOLA", which the USGS metadata does not let us separate), and report the share of the site box and of the rover path in each class.
5. **Georeferencing checks.** Sample the DEM crop at Curiosity's positions and compare with PLACES elevations; search horizontal shifts of ±10 m for the best fit; check that the crops share bounds; write a quicklook PNG (hillshade, orthophoto and rover path) for a visual check.
6. **Reports.** `docs/coverage/<site>.md` (committed, stamped with the pipeline version) holds the box, sols, coverage and check results; the fetch also rewrites a marked fetch-log block in docs/SOURCES_LOG.md. Raw crops stay in `data/` (gitignored).

### Phase 1 acceptance tests

Tests B1 to B7 run in CI on fixtures and synthetic rasters; B8 to B10 run on the real crops during `make fetch`, with results committed in `docs/coverage/`.

| ID | Test | Where |
| --- | --- | --- |
| B1 | Both GISS Mars24 worked examples reproduce every listed value from A-2 to C-5, plus the heliocentric distance, longitude and latitude, to the printed precision (1e-5). Declination, zenith, azimuth and the Spirit LTST match within 0.001° (LTST 1e-4 h): in the Spirit example the printed declination and LTST differ from what the printed formulas give from the printed inputs by 0.00025° and 0.00005 h, more than rounding of those inputs explains (a test shows the arithmetic); the page does not say why. All gaps are under one arcsecond | `pipeline/tests/test_mars24.py` |
| B2 | TT − UTC is 64.184 s in 2000 and 2004, 67.184 s in August 2012, and 69.184 s from 2017; dates past the table's expiry raise a clear warning | `pipeline/tests/test_mars24.py` |
| B3 | MSL sols: touchdown is sol 0; sol 0 midnight at 137.442° E matches NAIF's 2012-08-05 13:49:59 UTC, and NAIF's linear clock at sols 1000, 3000 and 5000, within 10 s (first planned at 2 s; the measured gap is 5.8 to 6.6 s, see the note below); the five caption fixtures match within one day; a sample of about 95 REMS daily-feed sols matches its dates within one day and its Ls within 1.5° | `pipeline/tests/test_msl_time.py` |
| B4 | Provenance records carry every required field and a valid label, and survive a round trip through a sidecar file and GeoTIFF tags | `pipeline/tests/test_provenance.py` |
| B5 | A crop read in parallel row bands equals one direct window read; its bounds cover the request and lie on the source pixel grid | `pipeline/tests/test_raster.py` |
| B6 | Site boxes from a fixture extract of real PLACES rows: the boxwork rover extent and the Murray Buttes parking position (site 57, drive 2798) match the kickoff values | `pipeline/tests/test_sites.py` |
| B7 | Footprint rasterization gives the exact mask for synthetic polygons; a stereo pair covers only where both images overlap; coverage shares add up to 100% | `pipeline/tests/test_coverage.py` |
| B8 | Crops are georeferenced: the median of (DEM − PLACES elevation) along Curiosity's path is within 2 m, and the best-fit horizontal shift is within 2 m of zero | `docs/coverage/<site>.md` |
| B9 | The coverage report exists for both sites, with box and rover-path shares by DEM source class and the gap-fill decision | `docs/coverage/<site>.md` |
| B10 | Every crop in `data/sites/<site>/` has a provenance record, and the fetch-log block in docs/SOURCES_LOG.md lists it | fetch run, `pipeline/tests/test_fetch_outputs.py` (skipped when `data/` is empty, as in CI) |

**B3 tolerance change (2026-11-08).** Before writing the test, a check showed that Mars24's mean solar time starts each MSL sol 6.6 s earlier than NAIF's LMST clock kernel at sol 0, and 5.8 s earlier at sol 5000. The two are independent models: NAIF's is a 2012 linear fit anchored at landing; Mars24's constants were revised in 2015. The gap is about 1/15,000 of the one-day tolerance PROMPT.md requires, so B3 uses 10 s for the NAIF comparison and keeps the measured values in its assertion message.

The thresholds in B8 are team targets, set before the real crops were read: 2 m allows for any offset between PLACES' rover reference point and the ground, and for localization error, while still catching a misregistration of a few pixels.

### Phase 1 evidence

- **Commits:** `239e66d` Mars24 and MSL sols; `3cbc58f` site configs, provenance and crops; `0455713` coverage mask, georeferencing check and fetch command; `3b4bf99` both sites fetched, reports and fetch log. CI passed on every one; the last is run 42538161863 (Python 3.12, Python 3.13 and web all green).
- **Tests:** 124 pipeline tests pass locally on Python 3.13; in CI the B10 data checks skip because `data/` is not committed, and the committed reports are checked instead.
- **Time (B1 to B3):** both Mars24 worked examples match; touchdown is sol 0; the five caption fixtures and 93 REMS feed sols match within one day, with Ls within 1.5°; NAIF's clock agrees within 10 s (measured 5.8 to 6.6 s).
- **Fetch results** (`docs/coverage/boxwork.md`, `docs/coverage/murray-buttes.md`):

| | Boxwork | Murray Buttes |
| --- | --- | --- |
| Box | 3,514 × 3,925 m, sols 4526 to 4853 (2,893 localizations) | 4,000 × 4,000 m around site 57, drive 2798 (held sols 1455 to 1468) |
| DEM crop | 3,514 × 3,925 px, 32 s | 4,001 × 4,001 px, 35 s |
| Orthophoto crop | 14,056 × 15,697 px, 41 s | 16,001 × 16,001 px, 40 s |
| Color crop | 14,056 × 15,697 px, 13 s | not made (the color mosaic does not cover it) |
| HiRISE stereo share (box; localizations) | 100%; 100% of 8,945 | 100%; 100% of 16,064 |
| Pairs covering the box | T3 95.7%, Traverse 79.4%, West 26.2% | West 69.0%, Traverse 48.9%, West of Center 32.7% |
| Median DEM − PLACES elevation | −0.00 m (MAD 0.10 m) | +0.01 m (MAD 0.07 m) |
| Best-fit shift | (0, 0) m | (0, 0) m |
| B8 result | PASS | PASS |

- **Visual check:** in both quicklooks Curiosity's localizations follow valley floors and pass the parking spot without crossing cliffs.

### Phase 1 decisions

- **Sol windows** use every sol that overlaps the configured UTC days, so the boxwork runs from sol 4526 to 4853 (the kickoff's linear estimate gave 4527 to 4852). The rover extent is unchanged.
- **Murray Buttes box** is the parking position ± 2 km, as PROMPT.md describes, rather than the extent of every localization in the window. PLACES has one row per drive, so "parked" means the localization with the longest gap until the next one (13 sols).
- **Orthophoto reads** use HTTP range requests for only the bytes inside the window (benchmarked about 7 times faster than GDAL with identical output); the DEM and color mosaics use parallel GDAL row bands.
- **The DEM declares pixel-center georeferencing**; GDAL converts it to corner coordinates on read, and the crops are written as pixel-corner files. The zero best-fit shift confirms there is no half-pixel error.
- **No gap-fill** at either site (team rule: at least 99% of localizations and 90% of the box on HiRISE stereo).
- **Provenance tags** are written with each Cloud Optimized GeoTIFF, because a COG cannot be re-tagged in place; a cached crop without its tag is re-read. This re-read the Murray Buttes DEM crop from the first, failed run.

## Phase 2 plan: derived layers

Turn the crops into the ten layers of PROMPT.md section 4, each a pure function in `pipeline/ariadne/derive/` tested on synthetic terrain, then run them on both sites with `make derive` and write `validation.json` with `make validate`.

1. **Inputs.** Add the MOLA 463 m regional DEM to `config/sources.yaml`, cropped to the site box plus 102 km (100 km far-field reach, PLACEHOLDER, plus a margin) by the existing range reader. Add the THEMIS night-IR tiles (Trek, level 9, about 81 m) for the sand proxy, the ChemCam oxide tables for prior targets, and the four drill sites (sols from the blog, positions from PLACES). Every threshold goes into `config/derive.yaml` and `config/science.json`, marked PLACEHOLDER.
2. **Terrain basics.** Horn slope and aspect, roughness (standard deviation of elevation after removing a best-fit plane in a 5 m window), TPI at 5, 10 and 20 m, local relief.
3. **Horizons.** 72 azimuths. Near field: rays on the 1 m DEM out to 2 km or the crop edge, 1 m steps to 32 m, then steps growing 3% per step, bilinear sampling, curvature drop d²/2R, observer 1 m above the ground (PLACEHOLDER). Far field: on a 100 m coarse grid, rays on MOLA from where the near field stops (less a 100 m overlap) to 100 km, MOLA co-registered to the 1 m DEM (a horizontal shift and a height offset, fitted per site); each fine cell takes the interpolated far-field profile maximum, corrected to first order for its own elevation. The horizon is the larger of the two. Stored as a 72-band uint8 COG (0.4° steps from −12° to +90°).
4. **Shielding.** S(n) by the closed form; f(p) = 1 + κ (p − p_ref) / D_ref with κ = −0.21 µGy/day per Pa and D_ref = 300 µGy/day (Guo et al. 2021, the published upper limit and its matching dose), p from elevation with the 11.0 km scale height, and p at Murray Buttes from the paper's 23 g/cm² (about 849 Pa). Calibration: the baseline is Curiosity's position on each of sols 1440 to 1455 and 1468 to 1480 (the mean of S at the positions held at the start and end of each sol, since PLACES gives no drive times); the parking spot is site 57, drive 2798. Find n in 0 to 10 where S(parking) f / mean(S f over baseline sols) = 0.962 (the paper's 3.8%), the n range for 3.4% to 4.2%, and the n for exactly 0.96. Also report the blocked sky (n = 0) at the parking spot against the paper's 19%, and the sensitivity to observer height (0.5 m and 2 m) and to near-field-only horizons.
5. **Walkability** (walker and rover): slope classes (walker go up to 15°, caution 15° to 25°, no-go above 25°; rover go up to 12°, caution 12° to 20°, no-go above 20°; all PLACEHOLDER), roughness, dark-object density (share of 25 cm pixels much darker than their surroundings), a sand proxy (smooth texture, ripple directionality and THEMIS night-IR percentile, all relative within the site) and ridge-edge drop-offs (convex profile curvature with at least 1 m of local relief). Output: class and a continuous cost multiplier. Label MODELED. No boulder sizes (no per-image sun geometry).
6. **Ridges and fractures.** Ridge where TPI10 > +0.3 m and local relief ≥ 0.8 m; hollow where TPI10 < −0.3 m (PLACEHOLDER). Fractures: multi-scale dark-line filter (Sato) on the 25 cm image inside the ridge mask, skeletonized, lines ≥ 10 m kept, written as GeoJSON. Both sites have HiRISE stereo everywhere, so the DEM route applies.
7. **Shelters and time-to-shelter.** Shelter cells: S ≤ 0.95 and walkable, in zones ≥ 4 m² (PLACEHOLDER); the rover counts as a shelter. Minutes-to-shelter by a multi-source least-cost pass (scikit-image MCP) at a PLACEHOLDER walking speed divided by the walkability cost; Phase 3 replaces the speed with the NASA/TP-2010-216125 model.
8. **Line of sight.** Viewshed from the rover antenna (3 m) to a helmet (1.8 m), and a pairwise helmet-to-helmet test (both PLACEHOLDER), by ray marching. The derive run uses a PLACEHOLDER staging point (Curiosity's Altadena drill position at the boxwork; the parking spot at Murray Buttes). Line of sight only; radio is not modeled.
9. **Light.** Sun track from Mars24; shadow where the sun's elevation is below the horizon at its azimuth (interpolated between azimuths); insolation from incidence on the local slope; sunrise and sunset per cell for a reference date; daily insolation relative to flat open ground. Relative ground temperature is implemented and tested as a function of a REMS daily curve, but the REMS archive itself is read in Phase 6, so no temperature map is made yet.
10. **Science value.** Transect triples along ridge crests ≥ 20 m long: a crest point (on a mapped fracture where one lies within 2 m), a wall point 1 to 2 m down the flank, a hollow point 3 to 10 m away, all walkable. Score = weighted sum of hypothesis role, novelty (distance to the nearest ChemCam target or drill hole), spectral context and access, weights in `config/science.json`. CRISM is not read yet, so the spectral term is marked missing and its weight is set aside, not faked.
11. **Uncertainty.** Confidence in 0 to 1 from the DEM source class, the distance to the nearest ground image (Curiosity's localizations stand in for camera positions; PLACES `view_metadata.csv` is the better source, still to check) and model flags (DEM not HiRISE, near-field horizon cut short by the crop edge).
12. **Outputs.** COGs and GeoJSON with provenance in `data/sites/<site>/derived/`; a committed report `docs/derived/<site>.md` (calibration, horizons, the far-field effect on sunrise and sunset, layer summaries); `validation.json` at the repo root with the shielding calibration, the rover-walkability check on Curiosity's path, and the Mars24 and sol checks.

### Phase 2 acceptance tests

C1 to C12 run in CI on synthetic data; C13 to C15 check the committed outputs of the real run, as in Phase 1.

| ID | Test | Where |
| --- | --- | --- |
| C1 | Terrain: a tilted plane gives its exact slope and aspect (four orientations); roughness is zero on flat and tilted planes; TPI is zero on a plane and positive on a bump; local relief of a step equals the step | `pipeline/tests/test_terrain.py` |
| C2 | Near-field horizons: the centre of a cylindrical pit gives atan(depth / radius) within 0.3° in every azimuth; a flat plane gives the curvature dip only; azimuth 90° looks east; quantization round-trips within 0.2° | `pipeline/tests/test_horizons.py` |
| C3 | Far-field horizons: a cone-shaped mountain on a coarse grid gives its analytic angle after the curvature drop, within 0.1°; the tie offset between two DEMs is recovered; the combined horizon is the larger of near and far | `pipeline/tests/test_horizons.py` |
| C4 | Shielding: flat open ground gives S = 1, vertical walls S = 0; the closed form equals numerical integration of cos^n θ over the open sky; the blocked fraction at n = 0 equals mean(sin h); the calibration recovers a known n from synthetic horizons and reports "no fit" when none exists; f(p) is 1 at the reference elevation and follows the hand-computed value elsewhere | `pipeline/tests/test_shielding.py` |
| C5 | Walkability: classes switch at the configured slope thresholds; no-go wins over other factors; cost rises with slope; dark-object density and the sand proxy respond to synthetic dark spots, smooth patches and ripples; a 1 m step is flagged as a drop-off | `pipeline/tests/test_walkability.py` |
| C6 | Ridges and fractures: a synthetic boxwork grid gives ridges on the walls and hollows between; a dark line on a ridge is traced; lines shorter than 10 m are dropped | `pipeline/tests/test_ridges.py` |
| C7 | Shelters: zones smaller than 4 m² and unwalkable cells are dropped; minutes-to-shelter on flat ground equals distance divided by speed (straight and diagonal); the rover point counts as a shelter; unreachable cells are marked | `pipeline/tests/test_shelters.py` |
| C8 | Line of sight: a wall hides what is behind it; flat ground is all visible; the pairwise test is symmetric and depends on height | `pipeline/tests/test_los.py` |
| C9 | Light: shadow exactly when the sun is below the interpolated horizon; insolation equals cos(incidence) for sloped planes; with a constant horizon h0, sunrise is when the sun reaches h0; the relative temperature curve keeps the REMS timing | `pipeline/tests/test_light.py` |
| C10 | Science: transects only on crests of 20 m or more; wall and hollow points at the configured distances and walkable; each score term lies in 0 to 1; novelty grows with distance to prior targets; a missing term is reported, not invented | `pipeline/tests/test_science.py` |
| C11 | Uncertainty: confidence is highest on HiRISE ground near images with no flags, falls with distance and flags, and stays in 0 to 1 | `pipeline/tests/test_uncertainty.py` |
| C12 | Inputs: drill positions are the localizations held on the blog sols; baseline sols give start and end positions; ChemCam file names yield SCLKs; Trek tile indices cover a box; `ariadne derive` and `ariadne validate` are built | `pipeline/tests/test_inputs.py`, `pipeline/tests/test_cli.py` |
| C13 | `validation.json` holds the shielding calibration: n, the ratio, the n range for 3.8% ± 0.4%, the n for 0.96, the blocked-sky check against 19%, the sensitivity runs, the label "calibrated on one RAD measurement", and the sources | `pipeline/tests/test_validation_outputs.py` |
| C14 | `docs/derived/<site>.md` exists for both sites and reports the far-field shift of sunrise and sunset | `pipeline/tests/test_validation_outputs.py` |
| C15 | Every derived product has a provenance record with a label and the pipeline version (skipped when `data/` is empty, as in CI) | `pipeline/tests/test_validation_outputs.py` |

Team targets set before the real run: the calibration passes if some n in 0 to 10 reproduces the ratio; the blocked-sky check is reported, not gated (the paper's horizon mask comes from rover images and a different elevation model); the rover-walkability check passes if at least 95% of Curiosity's boxwork localizations are classed go or caution.

### Phase 2 decisions

- **Regional DEM: MOLA 463 m, not the HRSC and MOLA blend.** Both were checked. The blend is sharper (200 m) but its HRSC part is CC BY-SA 3.0 IGO, which would attach a share-alike term to every derived layer; MOLA is CC0, uses the analysis grid's projection exactly, and is sharp enough beyond 2 km.
- **MOLA is co-registered to the 1 m DEM, not just raised.** The first run tied MOLA by its median height difference (12 m at Murray Buttes, 59 m at the boxwork). The spread of the difference showed a horizontal offset of about one MOLA pixel between the two mosaics, so the pipeline now fits a shift and a height offset per site (`horizons.coregister`, tested on synthetic terrain). At Murray Buttes that is 580 m east, 240 m south and −17 m, and the median absolute difference falls from 12.0 m to 3.8 m. Both sites were re-derived with it.
- **Near and far field meet at the crop edge.** Each near-field ray runs to 2 km or the crop edge, whichever is nearer; the far field starts there less a 100 m overlap, and the horizon is the larger of the two. Far-field rays are traced from a 100 m grid and corrected to first order for each cell's own elevation.
- **Baseline positions per sol.** PLACES gives no drive times, so each baseline sol counts as the mean of S at the position held at its start and the position held at its end. Sols 1455 and 1468, when Curiosity drove to and from the butte, are inside the paper's fit windows and are kept, as the paper does.
- **The calibration target is the paper's 3.8% ± 0.4%**, reported with the n range for that uncertainty; the n for the rounded 0.96 the team specified is reported too. The two differ by under 0.1 in n.
- **f(p) uses Guo et al.'s upper-limit pair**, κ = −0.21 µGy/day per Pa with the matching 300 µGy/day, so the pressure term is at most this large. Across the Murray Buttes baseline it changes f by about 0.1%, so it barely touches the calibration.
- **Observer height 1 m (PLACEHOLDER)** for all horizons, roughly a walker's chest and RAD on the rover deck; the calibration reports 0.5 m and 2 m as sensitivity cases.
- **Drill holes are placed at Curiosity's position while drilling**; each hole is within the arm's reach of it. Valle de la Luna uses sol 4693 (the hole's first image), since the blog does not number the drill sol.
- **Ground images are approximated by Curiosity's localizations** in the uncertainty layer until PLACES `view_metadata.csv` is checked.
- **Deferred, not faked:** relative ground temperature needs the REMS archive (Phase 6); the science score's spectral term needs CRISM summary parameters; ridge thresholds need a hand-labeled sample. Each is marked in the outputs and in validation.json.
- **Mars24 wording.** The team asked that the worked-example mismatch be called rounding unless shown otherwise. The arithmetic shows that two Spirit-example values differ from the page's own formulas by 5 to 100 times what rounding of the printed inputs can cause, so the docs and test say that plainly and neutrally, note that the page gives no reason, and stress that every gap is under one arcsecond.

### Phase 2 evidence

- **Commits:** `2327a26` spec changes, verified sources and plan; `6f62695` derive modules, inputs and tests C1 to C12 (CI green on Python 3.12 and 3.13); `9ce3e64` MOLA co-registration, both sites derived, the reports, validation.json and C13 to C15 (CI run 42580284086: Python 3.12, Python 3.13 and web all green; the Pages deploy followed).
- **Tests:** 206 pipeline tests pass locally, including C13 to C15 against the real outputs; in CI the provenance check (C15) skips because `data/` is not committed.
- **Runs:** `make derive` took 26 minutes for Murray Buttes (4,001 × 4,001 cells) and 27 minutes for the boxwork (3,514 × 3,925 cells) on this 8-core machine; the 72-azimuth horizon pass is about 10 minutes of that and is cached.
- **MOLA co-registration:** Murray Buttes 580 m east, 240 m south, −17.1 m (median absolute difference 12.0 m → 3.8 m); boxwork 230 m east, 400 m south, −13.9 m (18.5 m → 14.8 m).

**Shielding calibration** (docs/derived/murray-buttes.md, validation.json):

| Quantity | Result |
| --- | --- |
| Fitted n for 3.8% (ratio 0.962) | 1.19 (PASS: one crossing in 0 to 10) |
| n range for 3.8% ± 0.4% | 1.07 to 1.33 |
| n for the rounded 4% (0.96) | 1.13 |
| S at the parking spot; mean S over the 29 baseline sols | 0.952; 0.990 |
| Blocked sky at the parking spot: model, paper | 18.5%, 19% |
| Mean blocking angle: model, paper | 10.8°, 11° (butte half 15.8° against 16°, other half 5.9° against 6°, largest 28.8° against about 30°) |
| Blocked sky with near-field horizons only | 16.2% |
| Sensitivity of n | observer 0.5 m: 1.38; 2 m: 0.84; near field only: 1.17 |
| Pressure term across the baseline | 0.14% spread (negligible) |

**Far-field horizons and the sun** (cells at least 1 km from the crop edge; medians, then the share of cells delayed more than 1 minute):

| Site | Ls 0 | Ls 90 | Ls 180 | Ls 270 |
| --- | --- | --- | --- | --- |
| Murray Buttes: far field delays sunrise | 9.3 min (78%) | 1.1 min (51%) | 9.0 min (77%) | 30.7 min (95%) |
| Murray Buttes: far field advances sunset | 14.1 min | 24.5 min | 14.1 min | 5.0 min |
| Boxwork: far field delays sunrise | 0.0 min (34%) | 0.0 min (3%) | 0.0 min (34%) | 0.0 min (22%) |
| Boxwork: far field advances sunset | 2.0 min | 19.4 min | 1.7 min | 0.0 min |
| Boxwork: all terrain delays sunrise | 53 min | 43 min | 53 min | 65 min |

At Murray Buttes, low on the crater floor, Mount Sharp sets the uphill horizon as the team expected: it delays sunrise by about half an hour at Ls 270, when the sun rises in the east-southeast behind it. At the boxwork, higher up the mountain's flank, hills within 2 km already stand higher. At Nevado Sajama, for example, a hill about 84 m high 500 m to the east gives a 10.6° horizon, while Mount Sharp reaches 10.1°. So the far field shifts sunrise at only a minority of boxwork cells (90th percentile 8 to 14 minutes), while the terrain as a whole delays it by 43 to 65 minutes.

**Other layers** (docs/derived/boxwork.md): walker go 55%, caution 26%, no-go 18%; rover go 38%, caution 33%, no-go 30%; ridges 14% and hollows 17% of the site; 2,734 fractures of 10 m or more (62.5 km); terrain shelters (S ≤ 0.95) on 9.5% of the site, with a median 4.2 minutes to shelter at the PLACEHOLDER pace; 2,666 transects (208 on mapped fractures), scored against 254 prior targets (250 ChemCam targets and the 4 drill holes); confidence median 0.60.

**Validation (validation.json):** shielding PASS; Mars24 PASS (largest gap 0.00065° on the Spirit zenith angle, from the printed declination); sols PASS (all five fixtures within one day); **rover walkability FAIL**: 31.7% go, 48.1% caution, 20.3% no-go on Curiosity's 2,893 boxwork localizations, against the 95% go-or-caution target set before the run. The ridge map is not run (no hand-labeled sample), but a spot check at the drill holes gives ridge at both Nevado Sajama holes (TPI10 +0.67 and +0.56 m), "other" at Valle de la Luna (TPI10 −0.18 m, just short of the −0.3 m hollow threshold) and hollow at Altadena. Six checks belong to later phases and are marked not run.

**Why the rover check fails.** Most no-go points are slopes over the PLACEHOLDER 20° limit. Curiosity's own tilt from PLACES roll and pitch (MEASURED) has a median of 8.1°, 99th percentile 17.5° and maximum 22.8° on these points, with only 0.35% above 20°. The 1 m DEM slope under the same points has a median of 11.3°, 99th percentile 38.2°, and 15% above 20°. Smoothing the DEM to the rover's footprint (Gaussian σ = 3 m) gives a median of 8.1°, 2.2% above 20°, and raises the correlation with the rover's tilt from 0.34 to 0.54. The 1 m slope measures ridge flanks shorter than the rover, plus DEM noise. Changing the rover slope to the footprint scale would change a validation result after seeing it, so it waits for the team's decision.

## Phase 2 follow-up plan (team decisions of 2026-11-09)

### Slope at the traveller's footprint scale (method fixed before the re-run)

Written down before any new slope is computed on Curiosity's path. The only earlier look at the path is the Phase 2 diagnosis (the σ = 3 m smoothing), recorded above.

- **Slope at scale L** is the gradient of the least-squares plane fitted to the DEM over a disc of diameter L, each 1 m cell weighted by the share of its area inside the disc. A disc, because the traveller's heading is unknown.
- **The DEM's effective resolution, r_eff = 2.5 m (MODELED).** Kirk et al. 2021 (ISPRS Archives XLIII-B3-2021, 659) report that stereo DTMs made with the USGS process resolve 10 to 20 image pixels, the USGS products at the finer end. They measured this on HRSC DTMs against HiRISE at Jezero and call it generally consistent with their Gale results. The HiRISE images under this DEM have 25 cm pixels: the orthophoto mosaic made from them is 25 cm, and the HiRISE team's rule (DTM posts at about 4 image pixels) gives the 1 m grid, as Kirk et al. 2008 report "1 m (3–4 pixels)". So r_eff = 10 pixels × 0.25 m = 2.5 m, taking the finer end because this is a USGS product. Assumption, stated in the outputs: the matcher's resolution in image pixels carries over from HRSC to HiRISE images.
- **Rover: L = max(Curiosity's length, r_eff) = 3.05 m.** NASA's mission page gives "10 feet long, 9 feet wide and 7 feet tall", not counting the arm (3.05 × 2.74 × 2.13 m).
- **Walker: L = r_eff = 2.5 m.** A walker's stance is smaller than anything the DEM resolves.
- **Sensitivity, reported beside the result but not used for it:** r_eff at the coarse end (20 pixels, 5.0 m) for both travellers.
- **Unchanged:** roughness, dark-object density, sand proxy, drop-offs and every threshold.
- **Expectation, written before the run:** both windows are about the size of the 3 × 3-post window the Horn slope already uses, so the result should move little. The σ = 3 m smoothing in the Phase 2 diagnosis acts over about 7 m, more than twice the rover's length; that is why it agreed with the rover's tilt, and it is not used. If the check still misses 95%, it is reported as is, with the seam analysis below.
- **One re-run.** The boxwork check runs once with this method. The Phase 2 result (1 m Horn slope, 79.7%) is frozen in `docs/validation/rover-walkability-first-run.json` and stays in validation.json beside the new one.
- **Held-out test:** the same rover check on Curiosity's localizations inside the Murray Buttes box, which played no part in choosing the method.

### DEM seams

- Candidate seams are the edges of each USGS stereo pair's footprint inside the DEM. The mosaic's precedence between overlapping pairs is not documented, so every edge is a candidate. The seam zone is within 30 m of an edge (PLACEHOLDER, the uncertainty of the rounded ODE footprints). Kirk et al. 2021 say the Gale HiRISE DTMs were mosaicked without rigorous registration, leaving "significant vertical discontinuities".
- The zone becomes a flag in the uncertainty layer, and the candidate lines are written as GeoJSON.
- The rover check reports, for the first and the new run, the share of path points and of no-go points in the seam zone, the no-go rate inside and outside it, and Fisher's exact test.
- Not mapped: seams between the CCDs inside one HiRISE image, which the HiRISE team notes can show in a DTM as long lines; their positions need each image's CCD geometry.

### Ridge map: labels, tuning and test

- `ariadne ridge-sample --site boxwork` draws 252 random points, 84 in each predicted class (ridge, hollow, other), at least 25 m from the crop edge and 10 m apart, with a fixed seed. It assigns each point to the tuning or test half at that moment, balanced by class, and writes `data/labeling/boxwork/index.html`, a local page with a 25 cm image chip, a hillshade chip and a wider context chip per point. The page does not show the predicted class or the half. Labels (ridge, hollow, neither, unsure) are kept in the browser and exported as JSON for `config/labels/`.
- `ariadne ridge-tune --site boxwork --labels <file>` tunes on the tuning half only: DEM smoothing before TPI (σ 0, 1, 2 or 3 m), TPI radius (5, 10 or 20 m), ridge and hollow thresholds, relief floor, and an optional image-texture term. It maximises the mean F1 of ridge and hollow, then reports precision and recall with 95% intervals on the test half. "Unsure" labels are dropped. The tuned thresholds go to config, and the ridge layer and transects are regenerated.

### Acceptance tests

| ID | Test | Where |
| --- | --- | --- |
| C16 | Footprint slope: the disc plane fit returns the exact slope and aspect of tilted planes for several diameters; a wider disc lowers the slope noise on a noisy plane; NaN cells stay NaN | `pipeline/tests/test_terrain.py` |
| C17 | Footprint settings: the rover diameter is max(length, r_eff), the walker's is r_eff, and r_eff = pixels × pixel size from config, each value with a source | `pipeline/tests/test_walkability.py` |
| C18 | Seams: footprint edges become lines inside the DEM and the crop edge is not a seam; distances on a synthetic grid are exact; the seam zone raises the uncertainty flag; the seam statistics and Fisher test are right on synthetic points | `pipeline/tests/test_seams.py` |
| C19 | Ridge sample: stratified counts, fixed seed, minimum spacing and edge distance; the tuning and test halves are fixed at sampling time and balanced by class; the page lists every point and shows neither the predicted class nor the half | `pipeline/tests/test_ridge_labels.py` |
| C20 | Ridge tuning: the chosen parameters do not change when test-half labels are shuffled; precision, recall and their intervals are right on a hand-made confusion table; "unsure" labels are dropped | `pipeline/tests/test_ridge_labels.py` |
| C21 | validation.json keeps the frozen first rover result beside the new one, has the Murray Buttes held-out result, and the seam statistics for both runs | `pipeline/tests/test_validation_outputs.py` |

### Phase 2 follow-up evidence

- **Commits:** `4a7dc78` fixed the slope method and froze the first result before any new slope was computed; `5be172a` holds the code, the one re-run, the seams and the labeling sample (CI green).
- **Tests:** C16 to C21 pass, with every earlier pipeline test.
- **The one re-run (2026-11-09):**

| | Boxwork, footprint slope (result) | Boxwork, first run (frozen) | Murray Buttes, held out |
| --- | --- | --- | --- |
| Curiosity's localizations | 2,893 | 2,893 | 16,064 |
| Go or caution | **79.8% (FAIL)** | 79.7% (FAIL) | **99.8% (PASS)** |
| No-go | 20.2% | 20.3% | 0.2% |
| Sensitivity: coarse resolution (5.0 m disc) | 83.8% | | 99.8% |
| Curiosity's tilt (PLACES), median and 99th percentile | 8.1°, 17.5° | 8.1°, 17.5° | 7.2°, 18.7° |
| DEM slope under it, median and 99th percentile | 11.3°, 38.1° (3.05 m disc) | 11.3°, 38.2° (1 m Horn) | 6.4°, 17.3° |
| Correlation of tilt with DEM slope | 0.34 | 0.34 | 0.78 |

- **As written down before the run,** the footprint scale barely changes the result: Curiosity's 3.05 m footprint is the size of the 3 × 3-post window the Horn slope already used. The boxwork check misses 95% and is reported as is. The first run, recomputed from today's layers, reproduces the frozen 79.71% exactly.
- **Seams matter at the boxwork.** 5.1% of Curiosity's path points lie within 30 m of a candidate seam, but 15.4% of the no-go points do (90 of 584). The no-go rate is 61.6% in the seam zone against 18.0% outside it (odds ratio 7.3, Fisher's exact p = 2 × 10⁻²⁹). Seams explain part of the false alarms, but not the miss: outside the seam zones 18% of the path is still no-go. The candidate seams total 10.9 km at the boxwork (pairs T3, Traverse and West; 4.7% of the site within 30 m). At Murray Buttes none of the 34 no-go points is in a seam zone.
- **What the two sites say together.** At Murray Buttes the DEM slope tracks Curiosity's tilt (r = 0.78) and the check passes. In the boxwork it does not (r = 0.34): the ridges there are 1 to 2 m high and a few metres wide, about the size of the DEM's resolution and the rover's footprint, so slope at that scale mixes real relief with what the DEM cannot resolve and with its errors (Kirk et al. 2021 note that blocky stereo DTMs overstate slopes). Testing this further needs elevation data finer than the orbital DEM, such as rover stereo; that is not planned.
- **Ridge labeling sample:** `0052f4ce188f`, 252 points (84 per predicted class, 42 of each in each half), committed in `config/labels/boxwork_ridge_sample.json` before any label exists. The page is `data/labeling/boxwork/index.html` (local only; `ariadne ridge-sample --site boxwork` rebuilds the same sample and chips). Each point shows a 32 m image chip, a 32 m shaded-relief chip and a 128 m context chip.

## Phase 3 plan: route engine

Turn the derived layers into walk plans: a directional graph on the DEM, cost-to-home and storm fields, a leg matrix between candidate stations, OR-Tools reference plans, and a browser solver with constraints, re-planning and storm mode.

**Walker model: the NASA report cannot be transcribed.** NASA/TP-2010-216125 gives the form of its predictive equation (eq. 1, p. 70) but says on p. 79 that "equation coefficients were not reported". As PROMPT.md 5.2 allows, the model uses a labeled stand-in. The slope dependence is Minetti et al. 2002 (J Appl Physiol 93:1039, p. 1041): a published polynomial for the cost of walking per kg and metre between gradients −0.45 and +0.45, measured on Earth, unsuited. A PLACEHOLDER factor stands for Mars gravity and the suit, and the pace is a PLACEHOLDER top speed capped by a PLACEHOLDER power ceiling (config/suits.json). The NASA report's tested ranges (0.56 to 0.97 m/s and 0 to 30% grade, p. 70; 0.12 to 0.32 g and 6.9 to 44.8 kPa, Table 7, p. 71) set the EXTRAPOLATED flags. Mars's 0.38 g is outside them, so every Mars walk is flagged. Both implementations, `pipeline/ariadne/models/metabolic.py` and `web/src/core/models/metabolic.ts`, meet a shared fixture (`config/models/metabolic_fixture.json`).

1. **Graph** (`pipeline/ariadne/plan/graph.py`): cells link to 16 neighbours with no corner cutting. The edge cost is c(e) = Δt [w_t + w_m Ṁ/Ṁ_nom + w_r R + w_d D + w_u U] with the signed grade, where R is the walker cost multiplier less 1, D the shielding index S (relative dose rate) and U = 1 − confidence. A numba Dijkstra runs forward or on the reversed graph, with ties broken by a secondary key. A* uses the heuristic straight-line distance × the least cost per metre of any move. Smoothing never crosses a no-go cell and never raises the cost.
2. **Planning grid:** 2 m (PROMPT.md's level for long legs), from 2 × 2 blocks of the 1 m layers: mean elevation, the worst walker class, mean hazard, S and confidence. It is cropped to the stations' reach plus a margin.
3. **Fields:** C_home, the least consumables to walk back to the staging point (the rover), from the reversed graph. Minutes to shelter on the walker model, from the terrain shelters (S ≤ 0.95) and the rover, with pointers for storm mode: the earliest arrival, ties to the lower S. Comms: the Phase 2 viewshed from the rover antenna. Planning excludes cells more than 20 minutes from shelter.
4. **Candidate stations:** the Phase 2 transect stations within 800 m of the staging point (PLACEHOLDER). Each must be walkable, in comms line of sight (station work is 15 minutes, longer than the 10-minute shadow limit) and have a buddy overwatch point within 50 m with mutual helmet line of sight. The 40 highest-scoring are kept. Their science value is the Phase 2 station score (MODELED, spectral term missing).
5. **Leg matrix:** one forward Dijkstra per station and preset. Legs are smoothed, and the matrices (minutes, consumables, relative dose, preset cost, longest comm shadow, worst minutes to shelter) describe the smoothed legs.
6. **Reference plans:** OR-Tools routing with time and consumables dimensions, 15-minute service (PLACEHOLDER), and an optional-visit disjunction per station penalised by value × the preset's value weight. Presets Safest, Balanced and Most science are in `config/presets.json`, all PLACEHOLDER. Default scenario (PLACEHOLDER): 240-minute EVA limit, 300 minutes of consumables, 30-minute reserve, staging at the Altadena drill position.
7. **Constraints, checked at least every 5 m:**
   - Thread: C_left − C_home ≥ C_reserve.
   - Buddy: an overwatch point at every station.
   - Shelter: at most 20 minutes away.
   - Comms: no shadow longer than 10 continuous minutes.
   - Rover: the staging point is passable for the rover.

   The thread holds for any plan within the consumables budget, because the rest of the route always includes a walk home. A 2-minute allowance (PLACEHOLDER) covers smoothed legs being slightly cheaper than grid paths, and the check measures this rather than assuming it.
8. **Outputs:** `plan.json` per preset, following PROMPT.md's schema in `config/schemas/plan.schema.json`. `ariadne plan` writes the fields, the leg bundle for the browser, the benchmark fixture, docs/plan/<site>.md, and the thread run over 1,000 random scenarios.
9. **Browser** (`web/src/core/`, run in a Web Worker):
   - Walker model.
   - Solver: greedy value-per-minute insertion, then 2-opt, Or-opt and simulated annealing.
   - Constraint re-check from the leg matrix.
   - Re-planning on pace drift over 15%, a margin crossing its threshold, or an alert: drop the lowest value per minute first, re-check, and show the diff.
   - Storm mode: follow the pointers to the earliest shelter, with the dose avoided labeled MODELED and PLACEHOLDER until Phase 6 brings replay data.

### Phase 3 acceptance tests

| ID | Test | Where |
| --- | --- | --- |
| D1 | Walker model: Minetti's polynomial lies within one SD of the paper's Table 2 means at 12 of 13 gradients; the level value (2.5 against 1.64 ± 0.50 J/kg/m) is recorded as the known gap; pace follows the power ceiling; Mars walks are flagged EXTRAPOLATED; the shared fixture matches | `pipeline/tests/test_metabolic.py` |
| D2 | Graph: 16 neighbours; flat-ground time exact along axes and knight moves and within 3% elsewhere; uphill slower than downhill; no-go cells never entered and corners never cut; the cost terms add up as in the formula | `pipeline/tests/test_plan_graph.py` |
| D3 | A* returns Dijkstra's cost on random terrain; smoothing never crosses no-go and never costs more | `pipeline/tests/test_plan_graph.py` |
| D4 | Cost-to-home equals the forward cost from each cell; following the pointers walks home; the storm field picks the earliest shelter and breaks ties by lower S | `pipeline/tests/test_plan_graph.py` |
| D5 | Leg matrix: zero diagonal, asymmetric on a ramp, grid cost equal to A*, smoothed legs no dearer | `pipeline/tests/test_plan_graph.py` |
| D6 | OR-Tools finds the brute-force optimum on small cases, respects both budgets, and skips stations not worth their cost at a low value weight | `pipeline/tests/test_plan_select.py` |
| D7 | Constraints: margins at most 5 m apart that add up to the route totals; thread, shelter and comms failures found; buddy needs an overwatch point with line of sight | `pipeline/tests/test_plan_constraints.py` |
| D8 | The thread holds in 1,000 random scenarios (synthetic terrain in CI; the real boxwork in `make plan`, recorded in validation.json) | `pipeline/tests/test_plan_constraints.py`, `ariadne plan` |
| D9 | Every plan.json validates against `config/schemas/plan.schema.json`, in Python and TypeScript | `pipeline/tests/test_plan_outputs.py`, `web/tests/plan.test.ts` |
| D10 | The TypeScript walker model reproduces the shared fixture | `web/tests/metabolic.test.ts` |
| D11 | Browser solver: at least 95% of the OR-Tools science value on average over 50 or more boxwork scenarios, every plan feasible, with the per-scenario ratios recorded | `web/tests/solver.test.ts`, `docs/validation/station-solver.json` |
| D12 | Re-planning triggers on more than 15% pace drift, drops the lowest value per minute first, re-checks every constraint and returns a diff; storm mode follows the pointers to the earliest shelter | `web/tests/replan.test.ts`, `web/tests/storm.test.ts` |
| D13 | `ariadne plan` is built; docs/plan/<site>.md and validation.json carry the plans, the 1,000-scenario thread run, the walker model and the solver benchmark | `pipeline/tests/test_cli.py`, `pipeline/tests/test_plan_outputs.py` |
| D14 (review) | A transect node's service is three visits plus its internal walk; routes expand into complete fracture-wall-hollow triples in order; plans visit whole transects only; the presets carry their safety settings (Safest reserve 45 and shelter 10, caution and uncertainty ×3; Most science caution 0 and the transect objective) and every plan keeps its preset's limits within the 360-minute EVA; the over-cautious flag marks slope no-go in seam or low-confidence zones | `pipeline/tests/test_plan_transects.py`, `pipeline/tests/test_plan_outputs.py`, `pipeline/tests/test_seams.py` |

### Phase 3 evidence

- **Commits:** `5a6097d` (plan, walker model, graph, selection, constraints; CI green); `102fc72` (`ariadne plan`, the boxwork plans, the browser modules and tests D9 to D13; CI run 42601859862 green on Python 3.12, 3.13 and web, Pages deploy 42602021587 succeeded).
- **Run:** `make plan SITE=boxwork` took 12 minutes on this machine. Planning grid: 2 m cells, 1200 × 1200 around the staging point (Altadena drill position, PLACEHOLDER). 74.8% of it is walkable; 22.0% is in line of sight of the 3 m rover antenna. 40 candidate stations passed the filters (within 800 m, walkable, in line of sight, with an overwatch point). Line of sight rejected 115 otherwise-eligible stations, the strongest limit.
- **Reference plans** (docs/plan/boxwork-*.json, all valid against the schema):

| Preset | Stations | Science value | Minutes | Consumables (min) | Distance (m) | Least thread margin (min) | Worst minutes to shelter | Longest comm shadow (min) | Checks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| safest | 13 | 12.35 | 235 | 164 | 2,078 | 105.9 | 3.3 | 1.4 | all pass |
| balanced | 13 | 12.38 | 240 | 170 | 2,288 | 99.7 | 3.4 | 1.4 | all pass |
| most_science | 13 | 12.37 | 238 | 167 | 2,175 | 102.9 | 3.4 | 1.4 | all pass |

- **Thread (D8):** 1000 of 1000 random boxwork scenarios hold at every sample (least margin above the reserve 1.99 min); 1,000 of 1,000 on synthetic terrain in CI.
- **Browser solver (D11):** 101.1% of the OR-Tools science value on average over 60 scenarios (lowest 87.8%), every plan feasible; per-scenario rows in docs/validation/station-solver.json.
- **Walker model (D1, D10):** Minetti's polynomial lies within one SD of 12 of the 13 Table 2 means; the TypeScript twin matches the shared fixture to 1e-9. validation.json reports the NASA report as not transcribable and every Mars walk as EXTRAPOLATED.
- **Tests:** all pipeline tests and all web tests pass locally (Python 3.13, Node 24).

### Phase 3 review changes (2026-11-09)

- **EVA length.** The 240-minute limit and 300 minutes of consumables were PLACEHOLDER values chosen here, not taken from the spec. They now follow PROMPT.md's "6 h plus a 30 min reserve": a 360-minute EVA limit and 390 minutes of consumables.
- **Whole transects.** None of the first plans' 13 stations formed a complete transect (they came from 11 to 13 different transects). Each transect is now one node, visited fracture (or crest), wall, hollow. Its service time is the three 15-minute visits plus its internal walk, and its value is the sum of its three station scores. Two stations of one transect can share a 2 m planning cell; such an internal walk has zero length.
- **Presets by safety settings** (config/presets.json, PLACEHOLDER): Safest has a 45-minute reserve, a 10-minute shelter limit, and caution (hazard) and uncertainty weights of 3; Balanced holds the defaults; Most science keeps Balanced's limits, sets the caution weight to 0 and maximises complete transects, then value.
- **Over-cautious flag.** `overcautious_walker.tif` and `overcautious_rover.tif` mark cells that are no-go by slope and lie in a seam zone or where confidence is below 0.55 (PLACEHOLDER: cells with at least one model flag). They cover 0.9% of the boxwork site (4.9% of its walker slope no-go cells) and 0.1% at Murray Buttes. The planner still avoids these cells; the HUD and tablet (Phase 5) will mark them "map may be over-cautious here, check by eye". `ariadne derive --from-stage flags` writes them from the saved layers.
- **Rover check wording.** validation.json now says the check can only measure false alarms, the cautious direction, and gives the diagnosis beside the Murray Buttes PASS. No re-run.
- **Benchmark wording.** OR-Tools runs a 2-second guided local search per scenario, so it is a time-limited reference, not a proven optimum.

| Preset | Transects | Science value | Minutes | Consumables (min) | Distance (m) | Least thread margin (min) | Worst minutes to shelter | Longest comm shadow (min) | Checks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| safest | 7 (21 stations) | 18.94 | 357 | 238 | 2,006 | 107.0 | 3.3 | 1.7 | all pass |
| balanced | 7 (21 stations) | 18.94 | 356 | 237 | 1,960 | 123.2 | 3.3 | 1.7 | all pass |
| most_science | 7 (21 stations) | 19.11 | 359 | 241 | 2,337 | 119.3 | 2.5 | 0.6 | all pass |

- **The presets still pick similar transects.** In every preset the 360-minute EVA limit binds before consumables (about 240 of 345 to 360 usable minutes). Every candidate transect lies within 4 minutes of shelter, so Safest's 10-minute limit removes none; 26 of 30 candidates are usable in every preset. Safest and Balanced choose the same seven transects by different paths; Most science trades a longer walk (2.3 km against 2.0 km) for a higher-value set.
- **Thread:** 1000 of 1000 random scenarios hold (least margin above the reserve 2.05 min).
- **Browser solver:** 101.2% of the time-limited OR-Tools value on average over 60 scenarios, worst case 98.8%. On the earlier station-level nodes it was 101.1% on average with a worst case of 87.8%.
- **Photo source for Phase 4.** PLACES `view_metadata.csv` describes the PLACES database views, not image positions, so it was the wrong candidate. Two working routes: PLACES `data_ancillary/observations.csv` (every camera observation by SCLK), and NASA's raw-image API (`mars.nasa.gov/api/v1/raw_image_items/`). The API's JPL-processed images (Navcam, Hazcam, ChemCam RMI) carry site, drive, spacecraft clock, camera position and vector, mast azimuth and elevation, and an image credit.

## Phase 4 plan: Habitat Planner

The minimum demoable product: a desktop planner that loads one packaged site and shows the map with its layers and provenance, the three route options side by side, the timeline, and a 3D rehearsal with Curiosity photos as billboards.

1. **`ariadne package --site boxwork`** writes `web/public/sites/boxwork/`:
   - `manifest.json`: the site, its bounds in site metres, the staging point, and every layer with source IDs, resolution, date, label, legend and description. It also lists the plans, terrain, photos and the pipeline version.
   - Imagery at 1 m (JPEG) and shaded relief at 2 m.
   - Colored overlays at 2 m (PNG) with legends:
     - walker and rover walkability;
     - shielding index;
     - confidence;
     - minutes to shelter;
     - ridges and hollows;
     - the over-cautious cells, drawn with hatching so color is not the only cue.
   - GeoJSON: fractures, candidate seams, Curiosity's path, drill holes, candidate transects.
   - The three plans, each with a timeline: margin curve, station blocks, comm-shadow segments, and the sun's elevation from Mars24. The start time is PLACEHOLDER: the reference sol at 09:00 local true solar time.
   - Terrain for 3D: the planning window as 16-bit heightmap chunks at 2 m and 8 m, plus a 1 m image texture.
   - Photos: Navcam frames from NASA's raw-image API taken from Curiosity's path and looking toward a planned transect (within 800 m and 20°), up to two per transect, one frame per stereo pair. Each is placed at its capture point from PLACES (site, drive) and faces its view direction (rover yaw plus mast azimuth). Only the upper part of each frame is shown, keeping the rover deck and its markings out of view. Credit "Courtesy NASA/JPL-Caltech".
     The planned transects lie 220 to 640 m from Curiosity's path, because the science score rewards distance from earlier targets, so no frame was taken within 60 m of them.
2. **Web app** (React; deck.gl OrthographicView in site metres; three.js), in `web/src/planner/`:
   - Layer panel: toggles, opacity, legend, and source, resolution, date and label for each layer, with the source on hover.
   - Map: imagery, overlays, Curiosity's path, transects and the selected route.
   - Route options: the three presets side by side with duration, distance, consumables used, least margin, worst time to shelter, relative dose, stations and transects, and science value. Every number carries its label.
   - Timeline: margin curve, station blocks, sun elevation and comm-shadow segments.
   - 3D rehearsal: chunked terrain with two levels of detail, the image texture, the route, and photo billboards. An orbit-or-ground toggle and first-person walking at 1.7 m eye height (PLACEHOLDER) with a speed control.
3. **Accessibility:** WCAG 2.1 AA, full keyboard access, labels and legends in text, and hatching for the over-cautious cells.

### Phase 4 acceptance tests

| ID | Test | Where |
| --- | --- | --- |
| E1 | Package: the manifest lists every layer with source IDs, resolution, date, label and legend; every listed file exists; the site stays under the 1 GB Pages budget | `pipeline/tests/test_package.py` |
| E2 | Overlays: colors follow the legend on synthetic classes; the over-cautious overlay is hatched; bounds are the raster's corner coordinates | `pipeline/tests/test_package.py` |
| E3 | Terrain chunks: heights round-trip through 16-bit PNG within 1 cm; chunks tile the window; the 8 m level is the block mean | `pipeline/tests/test_package.py` |
| E4 | Timeline: the margin curve equals the plan's margins; station blocks match the station times; comm-shadow segments cover the out-of-sight samples; the sun's elevation matches Mars24 at the same times | `pipeline/tests/test_package.py` |
| E5 | Photos: position from the PLACES localization of the frame's site and drive; facing = rover yaw + mast azimuth; looking toward a planned transect within range and angle; credit present | `pipeline/tests/test_package.py` |
| E6 | Layer panel shows each layer's source, resolution, date and label, and toggles and fades layers from the keyboard | `web/tests/planner.test.tsx` |
| E7 | Route options show the eight figures for each preset, each with its label | `web/tests/planner.test.tsx` |
| E8 | Timeline draws the margin curve, station blocks, sun elevation and comm-shadow segments from the packaged timeline | `web/tests/planner.test.tsx` |
| E9 | 3D: level-of-detail choice uses the fine chunks near the camera; billboards face their view direction; the walker's eye stays 1.7 m above the terrain | `web/tests/rehearsal.test.ts` |
| E10 | Judge tour in Chromium on a mid-range laptop profile (1366 × 768, CPU slowed 4 times): the map appears within 5 s; layers toggle; routes switch; the timeline shows; the 3D view opens in orbit and ground modes with billboards; no serious or critical axe violations | `web/e2e/judge-tour.spec.ts` |

### Phase 4 evidence

- **Package** (`ariadne package --site boxwork`, 49 s, about 40 MB in `web/public/sites/boxwork/`, committed so CI can build and deploy it):
  - Layers: imagery (a 2 m overview, swapped for the 1 m image once the map is up), shaded relief, walker and rover walkability, the hatched over-cautious cells, shielding, confidence, ridges and hollows, and minutes to shelter. Each comes with sources, resolution, date, label and legend.
  - Four GeoJSON context layers.
  - The three plans, each with a timeline (start PLACEHOLDER: sol 4718 at 09:00 local true solar time).
  - 100 terrain chunks at 2 m and 8 m (raw 16-bit, because browsers read PNGs back as 8-bit), plus a 1 m texture of the 2.4 km planning window.
  - Ten Navcam billboards from four sols.
- **Photos.** The planned transects lie 220 to 640 m from Curiosity's path. The billboards are Navcam frames taken from the path looking toward a planned transect (within 800 m and 20°), one per stereo pair. Only the upper 55% of each frame is shown, keeping the rover deck and a hardware emblem out of view (rule 5).
- **Web app:** React with deck.gl (OrthographicView in site metres, shifted to the site's corner) and three.js. The map and the 3D view load as separate chunks, and the map code starts loading with the page.
- **Tests:** E1 to E5 (pipeline) and E6 to E9 (Vitest) pass with every earlier test: 300 pipeline tests, 45 web tests. Five Playwright tests pass, including the judge tour (E10) and the earlier page checks (axe in light and dark mode, Tab reaches every link, visible focus).
- **First map** (time until deck.gl reports the map ready, 1366 × 768): 2.1 to 2.4 s with no slowdown, inside the 3 s team target. With `ARIADNE_PERF=1` (CPU slowed four times, local preview server warmed first) it was 3.1, 3.3, 3.9 and 4.5 s in four of five runs; one run went over the 5 s budget on this machine. The first attempt, with the 13 MB 1 m imagery loaded up front and every overlay fetched at start, took 6.6 s. Since then, the 2 m overview loads first, overlays load only when shown, and the context vectors load after the first draw. CI runs the tour as a functional check without the slowdown, because shared runners vary.
- **Preview server:** `vite preview` now binds to 127.0.0.1; with the default it reported "localhost" but did not answer on this machine.

## Rover relay plan (team decision of 2026-11-09)

The rover becomes a mobile comms relay: it moves between a few overwatch points during the EVA, so more stations stay in line of sight, and the thread ends wherever the rover is.

1. **Rover model** (`config/rovers.json`, all PLACEHOLDER): speed 1.0 m/s on rover-go ground and 0.5 m/s on caution ground (no-go is impassable), antenna 3 m, three relay sites besides the staging point.
2. **Relay sites:** rover-reachable points on a 50 m grid within 800 m of the staging point. Each gets a viewshed from the 3 m antenna to a 1.8 m helmet (line of sight only). Greedy maximum coverage then picks the sites that put the most transect value fully in sight (all three points), starting from the staging point's viewshed.
3. **Nodes:** a node is a transect paired with a relay that sees all three of its points; OR-Tools picks at most one pair per transect.
4. **Rover moves:**
   - Between nodes, the rover moves only while the crew works the last (hollow) station of a transect. The drive must fit in the 15-minute visit, and that station must stay in line of sight of the rover at every point of its drive.
   - At the start, the rover may drive to its first relay while the crew walks the first leg, if the drive is no longer than that walk.
   - The walk ends at the rover's last relay, not necessarily the staging point.
5. **Checks with a moving rover:**
   - Comms: line of sight from the relay the rover is parked at.
   - Shelter: the nearer of a terrain shelter and the rover.
   - Thread: C_home is the consumables to walk to the rover's current relay. During a move it is the larger of the two relays' values at that station, a conservative choice.
6. **Outputs:** the plans list each station's relay and the rover's schedule (moves, drive minutes). The report compares candidate transects and plan value with and without the relay.

### Rover relay acceptance tests

| ID | Test | Where |
| --- | --- | --- |
| F1 | Relay choice: greedy coverage picks the best sets on synthetic visibility; only rover-reachable sites are candidates | `pipeline/tests/test_relay.py` |
| F2 | A move is allowed only if the drive fits the station visit and the station stays in sight along the drive | `pipeline/tests/test_relay.py` |
| F3 | OR-Tools with transect groups and a separate end: at most one relay per transect, the route ends at the END node, and the brute-force optimum is found on a small case | `pipeline/tests/test_relay.py` |
| F4 | Thread with a moving rover: C_home follows the rover's relay leg by leg, takes the larger value during a move, and the walk ends at the last relay | `pipeline/tests/test_relay.py` |
| F5 | Committed plans carry the relay schedule, keep every check, end at the rover's last relay, and the report gives the comparison with and without the relay | `pipeline/tests/test_plan_outputs.py` |

### Rover relay evidence

- **Run:** `make plan SITE=boxwork` took 18 minutes. From 311 rover-reachable candidate sites, greedy coverage chose 3 relay sites, 12.6, 10.7, 26.7 minutes' drive from the staging point at the PLACEHOLDER rover speeds.
- **Coverage:** of the 150 highest-value whole transects within reach, 41 are in full sight from the staging point and 112 with the relay sites. The planning grid in line of sight grows from 22.0% to 51.2%.
- **Plans** (staging-only → with relay):

| Preset | Usable transects | Planned transects | Science value | Rover moves |
| --- | --- | --- | --- | --- |
| safest | 15 → 27 | 7 → 7 | 18.94 → 18.94 | 2, ends at STAGING |
| balanced | 15 → 27 | 7 → 7 | 18.94 → 18.94 | 2, ends at STAGING |
| most_science | 15 → 27 | 7 → 7 | 19.11 → 19.11 | 2, ends at STAGING |

- **Why the value does not rise at the boxwork.** The 360-minute EVA limit binds first. Enough of the 30 highest-value candidates are already in sight of the staging point to fill the time, and these sit closer to it. The relay widens the choice (more usable transects) and keeps every check, but the time limit, not comms, caps the plan. The plans still move the rover twice: OR-Tools picks among equal-value plans by walking cost, and moving the rover is free in that cost.
- **Thread:** 1000 of 1000 random relay scenarios hold, with C_home following the rover (least margin above the reserve 2.10 min; 1.0 rover moves per plan on average).
- **Browser solver** (now with transect groups and an end node, and eight seeded restarts): 102.9% of the time-limited OR-Tools value on average over 60 relay scenarios, worst case 100.0%, at most 61 ms each. With a single run the worst case was 68.3% (two scenarios below 95%).
- **Tests:** F1 to F5 pass with every earlier test (312 pipeline, 45 web, 5 Playwright). Playwright now runs one test at a time: run in parallel, the 3D tour's software WebGL slowed the dark-mode check past its timeout.
- **The planner** shows the relay sites (R1 to R3) on the map and the rover's moves and end point in the route options.

## Phase 4 review plan (team decisions of 2026-11-10)

1. **Shelter is the rover.** The shelter value at a point is the walking time from it to the rover, wherever it is on its relay schedule; the limits stay 20 min (PLACEHOLDER) and 10 min for Safest. Parked, that is the walk to its relay site. While it drives during a station visit, it is the walk from the station to the farthest point of its drive. While it drives during the first leg, it is the walk to where it is at that moment, from rover positions every half minute of the drive (PLACEHOLDER), taking the larger of the two around each moment. Walking times use every walkable cell, since in an emergency the crew may cross any of them. The terrain shielding zones (S ≤ 0.95) stay as an information layer and a storm-mode option, never shelter.
2. **Storm mode by lowest dose.** At every point the options are the rover where it is parked (S PLACEHOLDER 0.5), the nearest terrain shielding zone (its own S) and staying put. The dose over an event is the exposed walk (S along the fastest path) plus the rest of the event at the refuge's S, cut at the event's end if the walk is longer; the lowest dose wins, ties to the shorter walk. The event length is a PLACEHOLDER 120 min until Phase 6 replays May 2024. While the rover drives, the higher dose of its two parking places is shown. `ariadne plan` stores a response every 5 minutes along each plan, with the line home (the fastest walk to where the rover parks next), for the HUD, tablet and card.
3. **Price of safety.** The route options and the plan report give the science value Safest gives up and the least-margin gain against Most science, and say whether the presets separate.
4. **Site notes.** validation.json gains `site_notes`, the first being that slope no-go classes in boxwork terrain are conservative, with its numbers taken from the rover check. The planner's new assumptions panel shows it with every PLACEHOLDER setting; the new Validation tab renders validation.json with the notes first.

### Phase 4 review acceptance tests

| ID | Test | Where |
| --- | --- | --- |
| E11 | Shelter rule: walking minutes to the rover at its relay; during a station visit when it moves, the farthest point of its drive; during a first-leg drive, the walk to its sampled position (the larger of the two around each moment); the check fails over the limit | `pipeline/tests/test_shelter_rule.py` |
| E12 | Storm mode: the lowest event dose wins, counting the exposed walk, a walk longer than the event cut at its end, ties to the shorter walk; responses every 5 min along a plan carry the line home; Python and TypeScript hold the same dose rule | `pipeline/tests/test_storm.py`, `web/tests/storm.test.ts` |
| E13 | Committed plans keep every sample within the preset's walking limit to the rover and carry storm responses (MODELED, placeholders named); the report gives the price of safety and says whether the presets separate; the route options show the price-of-safety line with its label | `pipeline/tests/test_plan_outputs.py`, `web/tests/review.test.tsx` |
| E14 | The manifest and the assumptions panel list every PLACEHOLDER setting and the conservative-slope site note; no layer calls terrain a shelter | `pipeline/tests/test_package.py`, `web/tests/review.test.tsx` |
| E15 | validation.json holds the site note with the rover check's numbers; the Validation tab renders every check, its status in words and a shape, and the site notes | `pipeline/tests/test_validation_outputs.py`, `web/tests/review.test.tsx` |

### Phase 4 review evidence

- **Run:** `ariadne plan --site boxwork` took 9 minutes (the leg caches from a trial run were reused). Rover positions are sampled along each first-leg drive (25, 21 and 52 samples for the three relay sites). 35% of the walkable planning grid lies within a 10-minute walk of some place the rover can park, 61% within 20 minutes.
- **Plans under the new shelter rule** (docs/plan/boxwork-*.json; worst walk to the rover is wherever it is, parked or driving):

| Preset | Transects | Science value | Minutes | Distance (m) | Least thread margin (min) | Worst walk to the rover (min) | Longest comm shadow (min) | Rover moves | Usable transects | Checks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| safest | 4 (12 stations) | 10.93 | 216 | 1,878 | 195.1 | 9.7 | 1.1 | 0, ends at STAGING | 8 | all pass |
| balanced | 7 (21 stations) | 18.94 | 355 | 1,912 | 124.0 | 19.6 | 2.1 | 2, ends at STAGING | 20 | all pass |
| most_science | 7 (21 stations) | 19.11 | 359 | 2,337 | 119.3 | 15.8 | 0.3 | 2, ends at STAGING | 20 | all pass |

- **The presets now separate.** Safest's 10-minute walking limit to the rover leaves 8 usable transects (Balanced and Most science: 20). Price of safety, Safest against Most science: it gives up 8.18 of science value (43%) and 3 transects, and gains 75.8 min of least thread margin above its reserve (195.1 against 119.3), with a 45-minute reserve against 30 and a worst walk to the rover of 9.7 min against 15.8. Safest and Most science share 3 transects. Balanced and Most science, with the same limits, still choose similar sets (7 transects each, values 18.94 and 19.11); they differ by the caution penalty and the objective.
- **Under the old rule** (terrain zones counted as shelter) every candidate lay within 4 minutes of shelter and Safest's limit removed nothing; all three presets planned 7 transects.
- **Storm mode** (a response at least every 5 minutes of walking, once per station visit; 120-minute PLACEHOLDER event):

| Preset | Responses | Rover chosen | Longest walk to the refuge (min) | Mean dose avoided (open-sky min) |
| --- | --- | --- | --- | --- |
| safest | 17 | 17 | 9.6 | 51.5 |
| balanced | 26 | 26 | 19.6 | 47.2 |
| most_science | 28 | 28 | 15.4 | 50.4 |

  The rover wins everywhere: over 120 minutes its PLACEHOLDER S of 0.5 beats any terrain zone (S of 0.95 or more blocks 5% at most) as long as it can be reached. Terrain would win only for events of a few minutes (tested on synthetic terrain). Every response also carries the line home, the fastest walk to where the rover parks next, for the HUD, tablet and printed card.
- **Thread:** 1000 of 1000 random scenarios hold with the moving-rover shelter rule (least margin above the reserve 2.07 min).
- **Browser solver:** 104.3% of the time-limited OR-Tools value on average over 60 scenarios on the new Balanced legs, worst case 100.0%, at most 41 ms each.
- **Site note** (validation.json `site_notes`, the planner's assumptions panel and the new Validation tab): slope no-go classes in boxwork terrain are conservative; on Curiosity's path the rover check classed 20% of positions no-go where it drove (79.8% go or caution against 95%); the hatched over-cautious cells (0.9% of the site) mark only the seam and low-confidence part; Murray Buttes passes (99.8%).
- **Assumptions panel:** 43 PLACEHOLDER settings from config/presets.json, rovers.json, suits.json and derive.yaml, grouped, each with its note or source.
- **Wording:** the shielding layer, the derive reports and the plan report now call the S ≤ 0.95 zones terrain shielding zones, information only; the planner's map layer is minutes to the rover (and to its nearest parking place).
- **Tests:** E11 to E15 pass locally where this machine can run them (see the open issue on Windows Application Control): 256 pipeline tests and the plan, package and validation output checks; 53 Vitest tests; 7 Playwright tests (the judge tour, the page checks and the new Validation tab in light and dark mode). The sun-track functions moved to `ariadne/models/sun.py` so the package step no longer loads numba.

## Phase 5 plan: Visor HUD, Cuff Tablet and printed card

Three surfaces driven by one EVA state store, simulated from the plan in the demo (PROMPT.md section 6). New tabs beside the Habitat Planner and Validation: Visor HUD, Cuff Tablet and Cuff card.

1. **State store and simulation** (`web/src/core/eva/`): mission time, play and speed, the chosen preset, a manual storm alert (Phase 6 replaces it with the May 2024 replay), dropped pins and breadcrumbs. Pure functions give, at plan time t: EV1's position (interpolated along the plan's margin samples, held at each station during its visit); EV2's (at the station's overwatch point during a visit, a few seconds behind EV1 on legs); the rover's (its relay schedule, a straight line between parking places while it drives); the next station with bearing and distance; the thread margin and the line home; the storm response in force. All labeled simulated (PLACEHOLDER) or MODELED.
2. **Visor HUD** (`web/src/hud/`): an overlay on the first-person view in a 1920×1080 frame (scaled to fit). Four slots at most, in the periphery:
   - next station: heading arrow and distance (replaced by the storm arrow in storm mode);
   - thread: a small map with the line home, the margin in minutes, breadcrumbs and pins;
   - buddy: bearing, distance and suit status (consumables left);
   - caution and warning: the highest-priority alert (storm, low margin, "map may be over-cautious here, check by eye"), with a count of any others.
   White and cyan with dark outlines, never red or orange; every element has its own shape. Voice commands ("distance home", "next station", "drop pin") through the Web Speech API where supported, with buttons for the same commands.
3. **Over-cautious marking:** `ariadne package` adds to each plan the samples within 25 m (PLACEHOLDER) of an over-cautious walker cell (slope no-go in a seam or low-confidence zone), with the nearest such cell. The HUD and tablet show "map may be over-cautious here, check by eye" there; the planner still avoids those cells.
4. **Cuff Tablet** (`web/src/tablet/`), in a 1024×768 frame: controls of at least 64 CSS px (PLACEHOLDER for gloved use); a next-station card with a "what you'll see" photo (a Navcam frame looking toward that transect, where one exists, with its credit); station steps Look, Observe, Describe, Document (from the team brief; their SUITS source is not yet confirmed); the margin, the line home and alerts; a sample log with a photo field, stored in the browser (IndexedDB); offline through a service worker that caches the app and the site package.
5. **Printed cuff card** (`web/src/card/`): a print stylesheet giving one page with the route map (legs, stations, relay sites, abort routes to the rover), a station table with bearings and distances, landmark thumbnails, and a compact timeline.

### Phase 5 acceptance tests

| ID | Test | Where |
| --- | --- | --- |
| G1 | Simulation: EV1 follows the plan's margin samples and holds at each station during its visit; EV2 is at the overwatch point during visits; the rover follows its relay schedule; bearing and distance are exact on synthetic points | `web/tests/eva.test.ts` |
| G2 | HUD: at most four elements in every state (every minute of every committed plan, storm on and off, with pins, near over-cautious cells); alerts in priority order; in storm mode the arrow points along the path to the lowest-dose refuge | `web/tests/hud.test.ts` |
| G3 | HUD colors: white and cyan only (with dark outlines), no red or orange hue; each element type has its own shape; under protanopia, deuteranopia and tritanopia simulation (Machado et al. 2009) each symbol keeps at least 3:1 contrast with its outline and with the Mars ground color of the packaged imagery | `web/tests/hud.test.ts` |
| G4 | Voice: the parser maps "distance home", "next station" and "drop pin" (and close variants) to commands and ignores anything else; buttons do the same; recognition starts only where the browser supports it | `web/tests/voice.test.ts` |
| G5 | Over-cautious marking: each packaged plan lists the samples within 25 m of an over-cautious walker cell; the HUD and tablet show the marking exactly there | `pipeline/tests/test_package.py`, `web/tests/hud.test.ts` |
| G6 | Tablet: every control is at least 64 × 64 CSS px at 1024×768; the next-station card has a "what you'll see" photo with its credit where one exists; the four station steps; a sample log entry with a photo is saved locally and reloads | `web/tests/tablet.test.tsx`, `web/e2e/surfaces.spec.ts` |
| G7 | Offline: after one visit, the tablet reloads with the network off (Chromium) | `web/e2e/surfaces.spec.ts` |
| G8 | Printed card: Chromium prints it on exactly one page, with the route map, stations with bearings and distances, landmark thumbnails, abort routes to the rover and the timeline | `web/e2e/surfaces.spec.ts` |
| G9 | No serious or critical axe violations on the HUD, tablet and card in light and dark mode; every control reachable from the keyboard | `web/e2e/surfaces.spec.ts` |
| G10 | CI green on `main`; the Pages deploy serves the new tabs | GitHub Actions and a fetch of the Pages URL |

### Phase 5 evidence

- **Surfaces** (new tabs beside the Habitat Planner and Validation; one EVA state store, simulated from the plan):
  - **Visor HUD** (`web/src/hud/`): the first-person 3D view follows the simulated walker; the overlay is drawn on a 1920 × 1080 frame scaled to fit. Four fixed slots: alert (top left), next station or the storm arrow (top centre), thread map with the line home, margin, breadcrumbs and pins (bottom left), buddy (bottom right). White (#ffffff) and cyan (#7df9ff) with a dark outline (#05080b); shapes: chevron and ring (next station), double chevron (storm), polyline (thread), diamond (buddy), octagon, triangle, circle and hatched square (alerts). Buttons and, where the browser has speech recognition, voice for "distance home", "next station" and "drop pin"; answers are spoken and shown below the visor, not as a fifth element.
  - **Cuff Tablet** (`web/src/tablet/`): 1024 × 768 frame, every control at least 64 × 64 px; next-station card with a Navcam "what you'll see" photo (credit shown); the four station steps; alerts with shape and level in words; the line home; a sample log with photo in IndexedDB.
  - **Cuff card** (`web/src/card/`): one landscape page with the route map (route, abort routes to the rover from each station, relay sites, transect labels, north arrow, scale bar), a station table (bearing and straight-line distance from the previous point, arrival and departure, the rover's relay, the walk to the rover), three landmark thumbnails and a compact timeline.
  - **Offline:** `web/public/sw.js` caches the app shell, the chunks it loads, and the site package's manifest, plans, photos and validation on install; pages and data are network-first, hashed assets cache-first.
- **Package additions:** each plan lists the samples within 25 m (PLACEHOLDER) of an over-cautious walker cell. **None of the three committed routes comes within 25 m of one** (nearest 279 m for Most science, 290 m for Safest and Balanced): the flagged cells lie in seams and low-confidence ground, which the uncertainty penalty already steers routes away from. The HUD and tablet marking is therefore tested on synthetic samples. The manifest records the ground's luminance in the 3D view (1st, 50th and 99th percentiles 0.0033, 0.1441, 1.0; DERIVED).
- **Timeline comm shadows fixed.** Since the relay work they had been computed from the staging point's viewshed only, so Balanced's timeline showed a 30.5-minute shadow while its plan check (sight from wherever the rover is parked) gave 2.1 minutes. The package step now checks line of sight from the rover's relay for each sample (a NumPy twin of `los.line_of_sight`, tested against it in CI); the longest timeline shadows are now 1.3, 2.3 and 0.7 minutes against the plans' 1.1, 2.1 and 0.3 (pairwise on the 1 m DEM against a viewshed on the 2 m grid).
- **Colorblind check (G3):** with Machado et al. 2009 severity 1.0 matrices for protanopia, deuteranopia and tritanopia, applied in linear and in gamma-encoded RGB (the source does not say which), both HUD colors keep at least 3:1 against their outline, and each symbol with its outline stays at least 3:1 against every ground luminance from 0 to 1, including the measured percentiles. Neither color is red or orange.
- **Tests:** G1 to G9 pass locally: 89 Vitest tests (14 files) and 14 Playwright tests in Chromium (the judge tour, the page checks, the Validation tab, and the seven surface tests: HUD with storm and voice buttons, tablet sizes and sample log across a reload, offline reload, the card on exactly one printed page, axe in light and dark mode, keyboard reach). The HUD test walks every minute of every plan, storm on and off, with pins and with every sample marked over-cautious: never more than four elements.
- **Station steps:** the four steps come from the team brief. Its SUITS source could not be confirmed: the 2023-2024 SUITS mission description linked in docs/PLAN.md now returns 404, and the 2026-2027 edition (lunar) lists different geology tasks (docs/SOURCES_LOG.md).
- **CI and deploy (G10):** commit `ee30a0a`; CI run 43489176852 green on Python 3.12, Python 3.13 and web (the Linux jobs run the numba and OR-Tools tests this machine cannot, including the NumPy line-of-sight comparison); Pages deploy 43489508024 succeeded, and the live entry script carries the Visor HUD, Cuff Tablet and Cuff card tabs, with `sw.js` served.
- **Performance:** a hidden 3D view no longer draws (the HUD and planner views pause when their tab is hidden). First map in the judge tour 2.0 s.

## Phase 6 plan: Time Machine and the May 20, 2024 storm replay

Scoped by the final-sprint decision to what the replay needs; weather (REMS) and the Earth backroom wait.

1. **Light time** (`ariadne timemachine`): Earth-Mars one-way light time from the JPL Horizons API for the replay week (every 6 h), the plan's reference period and November 2026 (daily), bundled in `config/snapshots/horizons_light_time.json` and interpolated; three off-grid times are checked against Horizons directly (target within 1 s).
2. **Space weather:** a DONKI snapshot (CMEs, SEP events, notifications) for May 13 to 31, 2024 through NASA's API gateway, since the CCMC host times out; `config/snapshots/donki_2024-05.json`.
3. **Replay data** (`ariadne package` writes `replay.json`): the onset as DONKI records it, the CME, JPL's 8,100 µGy for an astronaut beside Curiosity (MEASURED, with its meaning and source), the X12 estimate, the "tens of minutes" arrival, the light time at onset, and the start in each walk (PLACEHOLDER: the walking sample nearest the middle).
4. **Replay in the surfaces:** a "Replay the May 20, 2024 storm" control in the HUD and tablet. The alert comes on cue at the event's start; storm mode takes over; both crew leave the plan and walk the storm path to the refuge chosen at the alert; on arrival the HUD says they are sheltered. A panel sets RAD's 8,100 µGy beside modeled doses for EV1 staying put, going to the refuge, and the dose avoided, scaled so the whole open-sky event equals RAD's figure at a constant rate over the PLACEHOLDER event length.

### Phase 6 acceptance tests

| ID | Test | Where |
| --- | --- | --- |
| H1 | Horizons rows parse; interpolation is linear and refuses times outside the table; the bundled table is within 1 s of Horizons at three off-grid times; validation.json's light-time check passes | `pipeline/tests/test_timemachine.py` |
| H2 | The DONKI snapshot holds the May 20 05:36Z CME with its speed, far-side note and 05:22Z onset; a missing flare list is recorded, not hidden | `pipeline/tests/test_timemachine.py` |
| H3 | The packaged replay carries the onset, RAD's 8,100 µGy (MEASURED, with its meaning and JPL source), the light time at onset, and a mid-walk start on a walking sample for every plan | `pipeline/tests/test_timemachine.py`, `web/tests/replay.test.ts` |
| H4 | The replay raises the alert exactly at the start (not before, not without the replay), keeps the HUD at four elements or fewer, walks both crew along the storm path to the refuge and shelters them on arrival; the storm arrow aims ahead along the path; doses scale so the open-sky event equals RAD's figure | `web/tests/replay.test.ts` |
| H5 | In Chromium the replay enters storm mode on cue, with 8,100 µGy (MEASURED) beside three MODELED doses | `web/e2e/replay.spec.ts` |
| H6 | The Mars24, sol and light-time tests pass; CI green | CI |

### Phase 6 evidence

- **Light time:** 164 Horizons rows; 15.84 min at the onset (2024-05-20 05:22 UTC, Mars 1.904 au from Earth). At three off-grid times the interpolated table is within 0.001 s of Horizons (target 1 s; validation.json `light-time` PASS).
- **DONKI:** the event is CME 2024-05-20T05:36:00-CME-001, a fast halo CME at 2,678 km/s whose source "is believed to be backsided", with an EUV wave at 05:22Z. DONKI's gateway lists no Mars SEP entry for May 20, and its flare list answered 404, then 429 (recorded in the snapshot). JPL gives the day and "tens of minutes" but no time of day, so the replay raises the alert at the eruption's onset rather than at an invented arrival time.
- **The 8,100 µGy:** JPL gives it as the dose an astronaut standing next to Curiosity would have received during the event, from RAD; the app labels it MEASURED and says exactly that on hover and in the panel.
- **Replay starts** (PLACEHOLDER, mid-walk): Safest 108 min, Balanced 189 min, Most science 167 min. On Balanced the alert sends both crew 20 minutes on foot to the rover; modeled for EV1 over the PLACEHOLDER 120-minute event: about 7,670 µGy staying put in the open against about 4,680 µGy going to the rover (about 2,990 avoided), all MODELED and scaled to RAD's figure.
- **The point the replay makes:** Earth was 15.8 light-minutes away, and the particles arrived in tens of minutes, so a warning from Earth could not have beaten them; the crew acts on the local alarm, which is what storm mode is for.
- **Station steps:** cited to Ross and Eppler 2015 (NASA JSC, verified; docs/SOURCES_LOG.md): field geology means observing and describing in detail what you see and recording it. The team's original source, NASA's 2023-24 SUITS mission description, is offline.
- **WSL:** a Python 3.14 environment at `~/.venvs/ariadne` (pip bootstrapped from PyPA's installer, since Ubuntu's python3 has no ensurepip) runs numba 0.68.1, OR-Tools 9.15 and rasterio 1.5.2; the storm, shelter, selection, environment, Mars24 and sol tests pass there (60 tests). No Windows setting was changed.
- **Tests:** H1 to H5 pass locally (pipeline on Windows and WSL; 100 Vitest tests; the replay test in Chromium) and in CI (run 43766622316 on `0eb6a9d`: Python 3.12, Python 3.13 and web green). The Pages deploy after commit `d723a68` (run 43767821489) serves `replay.json` and the replay control (H6).

## Phase 9 evidence: submission

- **2026 rules read** (Project Submission Guide and Judging & Awards Guide, both dated November 13, 2026; docs/SOURCES_LOG.md). Changes that affect ARIADNE, all reflected in docs/SUBMISSION.md, AI_USE.md and README:
  - The AI question is now **"Use of Super Intelligence (SI)"**. SI may not be used to come up with the idea; SI use must be shown clearly, for code and data "in descriptive text and metadata", and SI-generated images or video need a visible watermark. The answer to the form question is not shown to judges, but judges see the SI indicators inside the project and weigh originality, intent and execution. So the source headers, commit trailers and AI_USE.md stay; the packaged manifest now carries an `ai_assistance` field; the app footer and the video's end card say the concept was generated with Claude and the software written with Claude Code; nothing in the app or video is AI-generated.
  - The demo is a video of **30 seconds or less** (English subtitles required) or a deck of **at most seven slides** with the team name, members and challenge; longer demos are not eligible for global judging.
  - Form fields: Project Name, High-Level Project Summary, Link to Project Demo, Link to Final Project, Detailed Project Description, Use of SI, NASA Data, Space Agency Partner Data and Other References. All external resources must be listed (the "original work" checkbox says so).
  - Five criteria scored 1 to 5: Impact, Creativity, Validity, Relevance, Presentation. No content showing anyone under 18. Teams of at most six.
- **Documents:** docs/SUBMISSION.md (every form field, with a pre-submission checklist), AI_USE.md (who did what: Claude generated the concept and plan and proposed most decisions, Claude Code built and tested, the team chose, directed and approved; corrected 2026-11-15), README (finished state, the app's surfaces, data and partner data, SI split), docs/VIDEO_SCRIPT.md and docs/video_subtitles.srt (30 s, the guide's beats, real NASA imagery and screen recordings only), docs/SLIDES.md (seven slides).
- **Video hook verified:** NASA's Apollo 14 mission details: on Feb. 6, 1971 Shepard and Mitchell turned back an estimated 50 to 75 m short of Cone Crater's rim when told to collect samples and return; the page says nothing of navigation, so the script does not claim it. Picture: AS14-66-09305 (NASA).
- **Footage:** `make footage` records five 1280 × 720 clips and stills (planner, rehearsal, visor, storm replay, tablet and card; about 16 MB) into `footage/`, which is not committed.
- **Second site:** Phase 8 (a generator for a new site) was not built, by the final-sprint decision. The second site is Murray Buttes, built by the same pipeline for the shielding calibration and the held-out walkability check.

## UI comfort pass (2026-12-04, branch `ui-comfort`)

The team asked for the app to be easier on the eyes and cleaner, with styling and layout only, after judging had begun. Main deploys to the link the judges use, so the work is on branch `ui-comfort` as a draft pull request; nothing is pushed or merged to main.

- **Submission recorded:** tag `space-apps-2026-submission` on `6eb65ee`, the last push before the deadline, pushed to GitHub. Checked first in `.github/workflows/`: CI runs on pushes to main, pull requests and manual dispatch, and the deploy runs only after a successful CI run of a push to main, so neither a tag push nor this branch's pull request deploys.
- **What changed** (no data, number, label value, check, threshold or claim):
  - Themes in `web/src/tokens.css`: dark and light, following the system setting, with a System, Light and Dark switch in the mission bar (remembered in localStorage inside try/catch). One muted accent (dark #7FC8D6, light #0E7490) only for the selected route, the primary action, the active navigation marker and focus; softened status colours always paired with an icon or a word; no glow, gradient or texture outside the ARIADNE mark; one soft shadow on floating panels.
  - Type: Inter for all interface text (tabular figures on numbers only), Space Grotesk for the wordmark and page titles; JetBrains Mono dropped (CREDITS.md updated). Scale 12, 14, 16, 20, 24 and 32 px; sentence case with one tier of small section labels; reading text at most 72ch.
  - Labels: drawn once per panel or column ("All values: MODELED"), with exceptions marked by small shapes (filled dot measured, half dot derived, ring modeled, dashed ring placeholder) in the muted text colour, each with an accessible name and a tooltip; a one-line legend in each panel. At most 9 marks show on any surface (was 39 on the planner).
  - Shell: the mission bar holds the wordmark, site, sol and local time, Earth light time, the theme switch, Storm replay and Judge tour; the project links moved into one menu. The footer is one short line that keeps "SI-assisted" visible and links to the credits; the About tab gained a "License and limits" panel with the text the old footer carried.
  - Planner: the map is the hero. Imagery, Curiosity's path, the route, stations, relay sites and the hatched over-cautious cells show by default; every other analysis layer is off and only one shows at a time; layer rows are one line with details in a disclosure; the legend, scale bar and north arrow are docked together; routes are a comparison table (metrics as rows, presets as columns, the selected column tinted), with the price of safety in one sentence. The first view now fits the selected route and its relay sites into the part of the map the panels leave open (before, half the route sat under the Timeline and Routes panels).
  - Map palettes (`pipeline/ariadne/package/run.py`, boxwork re-packaged): walkability shows only where you cannot go (go clear, caution a light warm tone at alpha 90, no-go a dark scrim at alpha 140); shielding, confidence and both minutes layers use 8 cividis steps from 0 to 0.875, so the light end stops short of white; ridges and hollows are light against dark; area fills at most 60% alpha and default layer opacity 0.5; the route is a 3 px accent core on a 1.5 px dark casing; stations are dark discs with light numbers; relay sites are hollow light diamonds with labels on dark plates.
  - 3D and visor: a darker, duller dusty sky (zenith #847060, horizon #998574) with matching fog; visor text in Inter semibold on soft plates (rgba(10, 12, 16, 0.55)); the four-element rule, shapes and colours unchanged.
  - Tablet calmer (fewer borders, 64 px controls kept); cuff card previewed at most 900 px wide on a paper tone, printing black on white on one page; Validation and About at 16 px in 72ch columns, the failed check still framed in red with its word and icon. At 390 px the planner's panels become bottom sheets.
- **Checks recomputed by updating their inputs, never their thresholds:** the visor's colour-blind and contrast check now measures each symbol against its plate over every ground grey, the packaged ground percentiles and the new sky (more than 1,600 checks, Machado et al. 2009 matrices); a new palette test checks every map layer's legend and PNGs (alpha, ramp order under each vision type, class separation, walkability order, the route at 3:1 or better against every layer).
- **New tests:**
  - `e2e/comfort.spec.ts`, every surface in both themes at 1440 × 900: visible text 12 px or more and on the scale; no text-shadow, coloured box-shadow or CSS gradient; dark-theme primary text between 10:1 and 14:1; axe (WCAG 2.1 A and AA) on every surface; at most 15 label marks; the visor's plates never overlap; with canvases masked, OKLCH chroma above 0.12 on at most 1.5% of the screen (measured 0.05% to 1.21%); each map layer, proven drawn, keeps such pixels to at most 15% of the map (measured at most 1.85%, the fracture lines). The visor frame and the printed card keep their own fixed styles and are left out of the type checks, and nothing else is.
  - The label audit (`tests/support/labelAudit.ts`): there was no automated audit before; one now runs in Vitest and in Chromium on every surface with its disclosures open, every map layer and preset, the storm replay mid-alert and the intro. Every visible number needs a label shown to the reader on it or on its container, or an exemption with a reason. Negative tests plant a bare number and a label that is not shown, and both must fail.
- **What the checks caught:** pressed toggles at 9.2:1 in the dark theme (now a lighter wash, 10.5:1); the light theme's primary button at 4.19:1 where its translucent tint sat on the page background (now opaque, 4.7:1); and, from looking at every screenshot, the route under the panels, relay labels of about 10 px, and the visor's alert plate running under the centre plate.
- **Tests:** 123 Vitest tests (19 files), tsc and the license check (196 packages) pass; the pipeline's 344 tests and ruff pass under WSL; guardrails (headers, secrets, trailers) pass. In Chromium the full run passed 40 tests with 2 failures, both fixed and re-run green (the light primary button contrast and the Tab test, see above), plus the comfort test (17, now with axe) and the label audit (3).
- **First map** (judge tour, 1366 × 768): on this machine today the branch took 2.75, 2.92, 2.78, 3.45 and 3.23 s, and main, built and measured the same way the same day, 3.18, 3.12 and 3.48 s; at 4× CPU slowdown the branch made the 5 s budget in two of six runs (3.3 and 4.0 s), main in none of three. The 3 s target is not met reliably today by either build (Phases 4 and 5 measured 2.0 to 2.4 s on this machine in November); the branch does not make it slower.
- **Not done:** Murray Buttes cannot be packaged: it has no plan (`plan/c_home.tif` is missing; it was never a web site), so `make package SITE=murray-buttes` stops, as on main, and only the boxwork was re-packaged. The UI work went into two commits (shell, planner, 3D, HUD, tablet, card, Validation and About together) rather than one per surface, because the stylesheet was rewritten in one pass and renaming the label badge touched every component.
- **Screenshots:** `docs/ui/before/` (main at `c360e1d`, which had only the dark theme), `docs/ui/after/dark/` and `docs/ui/after/light/` (every surface at 1440 × 900, 1366 × 768 and 390 × 844, plus the planner with walkability on, the routes panel and the storm replay mid-alert), and `docs/ui/compare.png`.

## Next steps

1. The team decides whether and when to merge the draft pull request from `ui-comfort` (after judging: merging deploys it to the judges' link). The submission itself is recorded by the tag `space-apps-2026-submission`.
2. After the hackathon: the ridge labels (tune under WSL), REMS ground temperature, the Earth backroom view, and the site generator for a frontier site.

## Open issues

- The Photojournal boxwork link now redirects to a generic page (needed in Phase 4).
- Still to wire in: image positions for the uncertainty layer (PLACES `observations.csv` or the raw-image API; `view_metadata.csv` turned out to describe database views) and the team's ridge labels. The drill sites and the Ehresmann et al. 2021 quantities are now verified.
- Team name and README credits: not given yet; README shows them as "to be added".
- The georeferencing check is not an independent test of height: PLACES records the DEM pixel of each localization, so its elevations are tied to an orbital DEM. The horizontal shift search is the real alignment test. An independent height check would need ground data, such as rover stereo; this is not planned.
- HiRISE coverage edges are uncertain by about 30 m, because ODE rounds footprint vertices. It makes no difference at these two sites, which are fully covered, but it matters for the uncertainty layer elsewhere.
- The orthophoto shows mosaic seams (one is visible in the Murray Buttes quicklook). The dark-object density compares each pixel with a local median, so a brightness step moves the reference with it (tested), but a seam can still show in the texture-based sand proxy.
- The 1 m DEM has a straight north-south seam at Murray Buttes that shows faintly in slope-based layers (walkability, ridges). It does not affect the parking spot's horizons, which the sky check confirms.
- RAD's albedo radiation from the butte is not modeled (the paper could not separate it), and the model treats the whole omnidirectional dose as arriving from the sky. A larger RAD shielding dataset, or the paper's figure data (Ehresmann 2021), would let n be tested rather than fitted.
- Murray Buttes has no boxwork, so its ridge and fracture layers are only a code check.
- The boxwork rover check fails (79.8%) beside the Murray Buttes PASS (99.8%); no more re-runs (team decision). It can only measure false alarms. The boxwork ridges sit at the DEM's resolution limit and seams add false alarms; the planner stays conservative and the surfaces will mark the over-cautious cells.
- Seams between the CCDs inside one HiRISE image are not mapped.
- The walker model is a stand-in: Minetti et al. 2002 (Earth, unsuited) with PLACEHOLDER suit, gravity and pace settings, because NASA/TP-2010-216125 publishes no coefficients. A suited, reduced-gravity source with published coefficients would replace it.
- Comms is line of sight only (no radio model), from a 3 m antenna on the rover at the staging point or one of three relay sites.
- The SUITS 2023-2024 mission description cited in docs/PLAN.md (in-suit display, local console, 20-minute delay) now returns 404; the 2026-2027 edition is a lunar scenario. The station steps and the delay figure need a confirmed source.
- The rover relay assumes contact from the rover's destination while it drives during the first leg. The buddy's walk to the overwatch point is not timed.
- Balanced and Most science share their limits and still choose similar transects (7 each); only Safest's limits separate it. Relay sites are still chosen for comms coverage alone; choosing them for walking distance as well (now that the rover is the shelter) might give Safest more usable transects.
- The shelter check while the rover drives during the first leg takes the larger of two rover positions half a minute apart, an approximation within about 15 seconds of driving. While it drives during a station visit, the check takes the farthest point of its drive (conservative).
- **This machine's Windows Application Control policy blocks the DLLs of numba, OR-Tools and pyproj** (since 2026-11-11). The pipeline now runs under WSL (`~/.venvs/ariadne`, team decision of 2026-11-13); the Windows venv still runs the steps that need none of them (package, validate, timemachine).
- The ridge map is not validated: no labels were saved before the deadline. Its thresholds stay PLACEHOLDER.
- DONKI's CCMC host times out from this machine; the gateway at api.nasa.gov serves CMEs, SEP events and notifications, but its flare list answered 404 and 429. DONKI lists no Mars SEP entry for May 20, 2024, and JPL gives no time of day or duration, so the replay's alert time is the eruption's onset and the event length is a PLACEHOLDER.
