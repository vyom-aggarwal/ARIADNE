# Credits

Everything ARIADNE uses that we did not make, with its license or credit line. Each item is added when it is first used (CLAUDE.md rule 4). Only openly licensed or public-domain material is used (rule 13).

ARIADNE's own code is licensed under [Apache-2.0](LICENSE).

## Data

Sources move here, with their credit lines, when the pipeline first uses them. What was checked about each is in [docs/SOURCES_LOG.md](docs/SOURCES_LOG.md).

| Data | Use | Source and credit | License or terms |
| --- | --- | --- | --- |
| IERS leap-second table (`Leap_Second.dat`, through Bulletin C 72) | TT − UTC for Mars time; bundled verbatim in `pipeline/ariadne/models/data/` | International Earth Rotation and Reference Systems Service (IERS), https://hpiers.obspm.fr/iers/bul/bulc/Leap_Second.dat | Public reference data, credited to IERS; the file states no license |
| Mars24 algorithm and worked examples | Mars solar time and sun position (`pipeline/ariadne/models/mars24.py`) and its tests | NASA Goddard Institute for Space Studies, Mars24 Sunclock, https://www.giss.nasa.gov/tools/mars24/help/algorithm.html; Allison and McEwen (2000), Planet. Space Sci. 48, 215-235 | US government work (NASA) |
| MSL mission-clock definition | Sol 0 and the 137.42° E mission clock | Mars24 notes, https://www.giss.nasa.gov/tools/mars24/help/notes.html | US government work (NASA) |
| MSL LMST clock kernel `msl_lmst_ops120808_v1.tsc` | Touchdown time; independent check of sol starts in tests | NASA/JPL NAIF, https://naif.jpl.nasa.gov/pub/naif/MSL/kernels/sclk/ | NASA public data |
| MSL REMS daily report feed, 93-sol sample | Test cross-check only (dates and Ls), never app data | NASA/JPL-Caltech/CAB (CSIC-INTA), https://mars.nasa.gov/rss/api/?feed=weather&category=msl&feedtype=json | Provider marks it for outreach purposes only |
| MSL Gale Merged DEM 1 m (v3) | Elevation crops for each site (`data/sites/<site>/dem.tif`) | USGS Astrogeology (Parker and Calef III), https://astrogeology.usgs.gov/search/map/mars_msl_gale_merged_dem_1m; built from HiRISE (NASA/JPL-Caltech/University of Arizona), CTX (NASA/JPL-Caltech/MSSS) and HRSC (ESA/DLR/FU Berlin) stereo, tied to MOLA | US government work (USGS), public domain; credit the authors |
| MSL Gale Merged Orthophoto Mosaic 25 cm (v3) | Image crops for each site (`ortho.tif`) | USGS Astrogeology, https://astrogeology.usgs.gov/search/map/mars_msl_gale_merged_orthophoto_mosaic_25cm; HiRISE images NASA/JPL-Caltech/University of Arizona | US government work (USGS), public domain |
| MSL Gale HiRISE LRGB color mosaic | Color crop for the boxwork (`color.tif`; it does not cover Murray Buttes) | USGS Astrogeology; HiRISE images NASA/JPL-Caltech/University of Arizona | US government work (USGS), public domain |
| MSL PLACES localizations (`localized_interp.csv`) | Curiosity's positions: site boxes, the rover path, the georeferencing check; a 3,781-row extract is a test fixture | NASA/JPL-Caltech, PDS Cartography and Imaging Sciences Node, https://planetarydata.jpl.nasa.gov/img/data/msl/msl_places/ | NASA PDS archive data, public domain |
| HiRISE image and DTM footprints | DEM source-class mask and coverage report | PDS Geosciences Node Orbital Data Explorer (Washington University in St. Louis), https://oderest.rsl.wustl.edu/; HiRISE NASA/JPL-Caltech/University of Arizona | NASA PDS archive metadata, public domain |
| USGS list of the 12 HiRISE stereo pairs in the merged DEM | Which images count as HiRISE stereo | USGS Astrogeology product page for the merged DEM | US government work (USGS), public domain |
| MGS MOLA DEM 463 m (MEGDR), global mosaic | Far-field horizons from 2 km to 100 km (`regional_dem.tif`, the site box plus 102 km) | MOLA Science Team (NASA/GSFC); mosaic by USGS Astrogeology, https://astrogeology.usgs.gov/search/map/mars_mgs_mola_dem_463m | CC0 (public domain), per the USGS product page |
| THEMIS night IR controlled mosaic 100 m (v2, Oct 2018) | Relative sand proxy at the boxwork (`themis_night_ir.tif`) | THEMIS, NASA/JPL-Caltech/Arizona State University; tiles from NASA Mars Trek, https://trek.nasa.gov/ | NASA data, public domain |
| MSL ChemCam LIBS oxide tables (MOC), sols 4489 to 4843 | Curiosity's prior targets for the science novelty score (`chemcam_targets.csv`) | NASA/JPL-Caltech/LANL/IRAP, MSL ChemCam team; PDS Geosciences Node, https://pds-geosciences.wustl.edu/msl/msl-m-chemcam-libs-4_5-rdr-v1/ | NASA PDS archive data, public domain |
| NASA Curiosity blog posts, sols 4563 to 4803 | Sols of the four boxwork drill holes (Altadena, Valle de la Luna, Nevado Sajama, Nevado Sajama2) | NASA/JPL-Caltech, Mars Science Laboratory mission team, https://science.nasa.gov/blog/ (posts listed in docs/SOURCES_LOG.md) | US government work (NASA) |
| NASA NSSDCA Mars Fact Sheet | Atmospheric scale height (11.0 km), surface gravity (3.69 m/s²) and flattening (0.00589) | NASA Goddard Space Flight Center, https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html | US government work (NASA) |

## Published values used in models

| Value | Use | Source | License |
| --- | --- | --- | --- |
| Murray Buttes dose drop (3.8% ± 0.4%), baseline sols 1440 to 1455 and 1468 to 1480, parked sols 1456 to 1467, 19% blocked sky, 7.5% neutral drop, 23 g/cm² column | Shielding calibration and its checks | Ehresmann, B., Hassler, D. M., Zeitlin, C., Guo, J., Wimmer-Schweingruber, R. F., Khaksari, S. and Loeffler, S. (2021), Natural Radiation Shielding on Mars Measured With the MSL/RAD Instrument, JGR Planets 126, e2021JE006851, https://doi.org/10.1029/2021JE006851 | Values cited, no text reused; free to read on Wiley |
| Dose-pressure coefficient κ (upper limit 0.21 µGy/day per Pa) and the matching mean dose (about 300 µGy/day) | The pressure factor f(p) | Guo, J. et al. (2021), Radiation environment for future human exploration on the surface of Mars, Astron. Astrophys. Rev. 29:8, https://doi.org/10.1007/s00159-021-00136-5 | CC BY 4.0; values cited |
| Curiosity's size: 10 ft long, 9 ft wide, 7 ft tall, not counting the arm | The rover's footprint for slope (3.05 m) | NASA Science, Mars Science Laboratory: Curiosity Rover, https://science.nasa.gov/mission/msl-curiosity/ | NASA public information; value cited |
| DTM posts at about 4 image pixels; HiRISE DTM artifacts (boxes, CCD seams) | The DEM's resolution and seams | HiRISE team (University of Arizona), Overview of Digital Terrain Models, https://www.uahirise.org/dtm/about.php | Values cited, no text reused |
| HiRISE DTM grid of 1 m (3–4 image pixels) | The DEM's resolution | Kirk, R. L. et al. (2008), Ultrahigh resolution topographic mapping of Mars with MRO HiRISE stereo images: Meter-scale slopes of candidate Phoenix landing sites, JGR, https://doi.org/10.1029/2007JE003000 | Abstract cited |
| Stereo DTM resolution of 10 to 20 image pixels (USGS products at the finer end); blocky DTMs overstate slopes; vertical discontinuities in the Gale HiRISE mosaic | The slope scale (r_eff = 2.5 m) and the seam map | Kirk, R. L. et al. (2021), Further adventures in Mars DTM quality: smoothing errors, sharpening details, ISPRS Archives XLIII-B3-2021, 659–666, https://doi.org/10.5194/isprs-archives-XLIII-B3-2021-659-2021 | CC BY 4.0; values cited |
| Cost of walking against gradient, Cw(i) polynomial and Table 2 means | The walker model's slope dependence (pace and metabolic rate) | Minetti, A. E., Moia, C., Roi, G. S., Susta, D. and Ferretti, G. (2002), Energy cost of walking and running at extreme uphill and downhill slopes, J Appl Physiol 93:1039–1046, https://doi.org/10.1152/japplphysiol.01177.2001 | Values cited, no text reused |
| Tested ranges (speed, grade, gravity, suit pressure), the form of the predictive equation, 82 kg subject mass | EXTRAPOLATED flags and the suit profile | Norcross, J. R. et al. (2010), NASA/TP-2010-216125, https://ntrs.nasa.gov/citations/20110003409 | NASA technical publication; values cited |
| Color vision deficiency simulation matrices (protan, deutan, tritan; severity 1.0) | The HUD colorblind check (test G3) and the map palette check | Machado, G. M., Oliveira, M. M. and Fernandes, L. A. F. (2009), A Physiologically-based Model for Simulation of Color Vision Deficiency, IEEE TVCG 15(6):1291-1298, https://doi.org/10.1109/TVCG.2009.113; matrices from the authors' page, https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html | Published numbers cited; no license stated on the page |
| Cividis colour map (8 of its steps, from 0 to 0.875) | The shielding, confidence and minutes-to-the-rover map layers (UI comfort pass) | Nuñez, J. R., Anderton, C. R. and Renslow, R. S. (2018), Optimizing colormaps with consideration for color vision deficiency to enable accurate interpretation of scientific data, PLOS ONE 13(7):e0199239, https://doi.org/10.1371/journal.pone.0199239; values from matplotlib's `_cm_listed.py`, https://github.com/matplotlib/matplotlib/blob/main/lib/matplotlib/_cm_listed.py | Paper CC BY 4.0; matplotlib under its BSD-style license (PSF-based), https://matplotlib.org/stable/project/license.html |
| Relative luminance and contrast ratio formulas | The HUD and accessibility checks | W3C, Web Content Accessibility Guidelines (WCAG) 2.1, https://www.w3.org/TR/WCAG21/ | Formulas cited (W3C Document License) |
| Dose an astronaut beside Curiosity would have received in the May 20, 2024 storm (8,100 µGy), the X12 estimate and the "tens of minutes" arrival | The storm replay | JPL news release 2024-080 (June 10, 2024), https://www.jpl.nasa.gov/news/nasa-watches-mars-light-up-during-epic-solar-storm/ | Values cited; NASA/JPL public information |
| May 2024 CMEs, SEP events and notifications | The storm replay's space-weather snapshot | NASA CCMC DONKI, through https://api.nasa.gov/DONKI/ ; DONKI holds preliminary NASA research products | NASA public data; values cited |
| Earth-Mars one-way light time | The Time Machine light-time table | JPL Horizons System, https://ssd.jpl.nasa.gov/horizons/ (API https://ssd.jpl.nasa.gov/api/horizons.api) | Values cited; JPL Horizons, courtesy NASA/JPL-Caltech |
| Field geology means observing and describing what you see in detail and recording it | The Cuff Tablet's station steps | Ross, A. and Eppler, D. (2015), Exploration Space Suit Architecture and Critical Science Operations for Mars, NASA JSC, NTRS 20150003504, https://ntrs.nasa.gov/citations/20150003504 | Work of the US Government, public use permitted |

## Images

Curiosity Navcam frames shown as 3D billboards in the Habitat Planner (web/public/sites/boxwork/photos/), from NASA's raw-image API. Only the upper part of each frame is shown, so the rover deck and any hardware markings stay out of view. No images from AI image generators are used, and no NASA logos, flags, insignia or mission patches appear as graphics. The one drawing made with AI help is the ARIADNE mark (web/public/favicon.svg, web/public/apple-touch-icon.png and web/src/brand/): Claude Code wrote it as SVG code from two straight strokes and a dot, at the team's request; it copies no third-party artwork and is licensed Apache-2.0 with the code.

| Image | Camera and time | Source | Credit and terms |
| --- | --- | --- | --- |
| NLB_826010399EDR_F1202366NCAM00255M_ | Navcam, sol 4827 (site 120, drive 2366) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04827/opgs/edr/ncam/NLB_826010399EDR_F1202366NCAM00255M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |
| NLB_826010375EDR_F1202366NCAM00255M_ | Navcam, sol 4827 (site 120, drive 2366) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04827/opgs/edr/ncam/NLB_826010375EDR_F1202366NCAM00255M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |
| NLB_826276424EDR_F1202726NCAM00258M_ | Navcam, sol 4830 (site 120, drive 2726) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04830/opgs/edr/ncam/NLB_826276424EDR_F1202726NCAM00258M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |
| NLB_826276393EDR_F1202726NCAM00258M_ | Navcam, sol 4830 (site 120, drive 2726) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04830/opgs/edr/ncam/NLB_826276393EDR_F1202726NCAM00258M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |
| NLB_826010430EDR_F1202366NCAM00255M_ | Navcam, sol 4827 (site 120, drive 2366) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04827/opgs/edr/ncam/NLB_826010430EDR_F1202366NCAM00255M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |
| NRB_826010430EDR_F1202366NCAM00255M_ | Navcam, sol 4827 (site 120, drive 2366) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04827/opgs/edr/ncam/NRB_826010430EDR_F1202366NCAM00255M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |
| NRB_826633542EDR_F1210000NCAM00262M_ | Navcam, sol 4834 (site 121, drive 0) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04834/opgs/edr/ncam/NRB_826633542EDR_F1210000NCAM00262M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |
| NLB_826276448EDR_F1202726NCAM00258M_ | Navcam, sol 4830 (site 120, drive 2726) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04830/opgs/edr/ncam/NLB_826276448EDR_F1202726NCAM00258M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |
| NLB_826633459EDR_F1210000NCAM00262M_ | Navcam, sol 4834 (site 121, drive 0) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04834/opgs/edr/ncam/NLB_826633459EDR_F1210000NCAM00262M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |
| AS14-66-09305 (demo video only, not in the app) | Apollo 14, first EVA, February 5, 1971: the lunar module with Cone Crater behind | https://images-assets.nasa.gov/image/as14-66-09305/as14-66-09305~large.jpg | Credit: NASA (NASA imagery, no copyright) |
| NRB_826633459EDR_F1210000NCAM00262M_ | Navcam, sol 4834 (site 121, drive 0) | https://mars.nasa.gov/msl-raw-images/proj/msl/redops/ods/surface/sol/04834/opgs/edr/ncam/NRB_826633459EDR_F1210000NCAM00262M_.JPG | Courtesy NASA/JPL-Caltech (JPL image use policy) |

## Design inspiration

| Item | Source | Use |
| --- | --- | --- |
| Space-interface design patterns (dark canvases, hairline panels, small uppercase labels with monospace readouts, one glowing accent, floating panels, icon rails) | Dribbble, "Space UI" tag, https://dribbble.com/tags/space-ui | Inspiration only, studied on 2026-11-15; no layouts, images, icons or fonts were copied from it. The UI comfort pass (2026-12-04) dropped the glow, the monospace readouts and most uppercase labels |

## Text

| Item | Source | License |
| --- | --- | --- |
| Apache License 2.0 text in [LICENSE](LICENSE) | https://www.apache.org/licenses/LICENSE-2.0.txt | Published by the Apache Software Foundation for use as a license |

## Software: pipeline (Python)

Versions confirmed on Python 3.13 on 2026-11-08; `pipeline/pyproject.toml` sets minimum versions.

| Package | Use | License | Link |
| --- | --- | --- | --- |
| NumPy | Arrays and math | BSD-3-Clause (bundled parts: 0BSD, MIT, Zlib, CC0-1.0) | https://numpy.org |
| SciPy | Filters, interpolation, optimization | BSD-3-Clause | https://scipy.org |
| scikit-image | Image and terrain processing | BSD-3-Clause | https://scikit-image.org |
| rasterio | Reading and writing GeoTIFFs | BSD-3-Clause; its wheels bundle GDAL (MIT) | https://rasterio.readthedocs.io |
| pyproj | Map projections | MIT; its wheels bundle PROJ (MIT) | https://pyproj4.github.io/pyproj |
| shapely | Geometry | BSD-3-Clause; its wheels bundle GEOS (LGPL-2.1) | https://shapely.readthedocs.io |
| numba | Fast compiled loops | BSD-2-Clause | https://numba.pydata.org |
| llvmlite | Compiler backend for numba | BSD-2-Clause and Apache-2.0 with LLVM exception | https://llvmlite.readthedocs.io |
| Google OR-Tools | Reference route and station planning | Apache-2.0 | https://developers.google.com/optimization |
| jsonschema (with referencing, rpds-py, jsonschema-specifications, attrs) | Checks each plan.json against its schema | MIT | https://python-jsonschema.readthedocs.io |
| astroquery | JPL Horizons ephemerides | BSD-3-Clause | https://astroquery.readthedocs.io |
| pandas | Tables | BSD-3-Clause | https://pandas.pydata.org |
| PyYAML | Site config files | MIT | https://pyyaml.org |
| pytest | Tests | MIT | https://pytest.org |
| Ruff | Linting | MIT | https://docs.astral.sh/ruff |

## Software: web app (JavaScript and TypeScript)

Exact versions are in `web/package-lock.json`. `npm run licenses` checks every package in it (138 on 2026-11-08) against the allowed list of open licenses.

| Package | Use | License | Link |
| --- | --- | --- | --- |
| React and React DOM | User interface | MIT | https://react.dev |
| lucide-react | Interface icons (the rail, buttons and status chips) | ISC | https://lucide.dev |
| @fontsource/space-grotesk | Space Grotesk, for the wordmark and page titles only (weight 700), self-hosted (latin woff2) | OFL-1.1 | https://fontsource.org/fonts/space-grotesk |
| @fontsource/inter | Inter, for all interface text, numbers (tabular figures) and the Visor HUD (weights 400 and 600), self-hosted (latin woff2) | OFL-1.1 | https://fontsource.org/fonts/inter |
| Vite and @vitejs/plugin-react | Build and dev server | MIT | https://vite.dev |
| TypeScript | Type checking | Apache-2.0 | https://www.typescriptlang.org |
| Vitest | Unit tests | MIT | https://vitest.dev |
| Ajv | Checks each plan.json against its schema in the web tests | MIT | https://ajv.js.org |
| deck.gl (@deck.gl/core, layers, react) | The planner's 2D map in site metres | MIT | https://deck.gl |
| three.js | The 3D rehearsal | MIT | https://threejs.org |
| jsdom | Browser environment for unit tests | MIT | https://github.com/jsdom/jsdom |
| Testing Library (DOM and React) | Component tests | MIT | https://testing-library.com |
| Playwright | Browser tests | Apache-2.0 | https://playwright.dev |
| axe-core and @axe-core/playwright | Accessibility checks | MPL-2.0 | https://github.com/dequelabs/axe-core |
| DefinitelyTyped type packages (@types/node, @types/react, @types/react-dom) | Type definitions | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |

## Build and hosting

| Item | Use | License or terms | Link |
| --- | --- | --- | --- |
| GitHub Actions: checkout, setup-python, setup-node, configure-pages, upload-pages-artifact, deploy-pages | CI and deployment | MIT | https://github.com/actions |
| GitHub Pages | Hosting the static site | GitHub terms of service | https://pages.github.com |
