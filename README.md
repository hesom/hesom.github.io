# Hendrik Sommerhoff’s portfolio

Astro and TypeScript build a home page and five research studies in each language, twelve pages in all. English starts at `/` and German at `/de/`. The site runs from static files, with no server API, analytics, third-party embeds or remote fonts.

## Run locally

Use Node.js 24 and npm. The minimum Node version is in [package.json](package.json). From the repository root, install the locked dependencies and start the development server.

```sh
npm ci
npm run dev
```

Open [English](http://127.0.0.1:4321/) or [Deutsch](http://127.0.0.1:4321/de/). Use the address printed by Astro if the default port is busy. To edit while a production preview is running on port 4321, use `npm run dev -- --port 4323`.

For a production preview, run the checks and serve the resulting `dist/` locally.

```sh
npm run test
npm run preview
```

- `npm run check` checks TypeScript and Astro components.
- `npm run build` regenerates the static pages, responsive images, sitemap and sharing cards in `dist/`.
- `npm run check:site` inspects an existing build. It checks localized routes, language links, anchors, assets, metadata, sitemap coverage, structured data, sharing images, PDF paths and allowed outbound links. It compares the bibliography, first-author links, results, chart scales and figure references with the source data. Confirm live external links and PDF contents separately.
- `npm run test` runs all three commands in order.

Both servers bind to the local machine. Use `npm run preview -- status` and `npm run preview -- stop` for a background preview. The equivalent development commands use `dev` in place of `preview`. For a foreground process, use Ctrl+C. Rebuild after changing content or configuration to update the production preview.

The npm overrides are scoped to SVGO 4.1.0, which Astro uses at build time. They select patched versions of its CSS selector dependencies. Recheck `npm audit` and the SVG output when upgrading Astro or SVGO.

## Edit the site

| What to change | Where |
| --- | --- |
| Introductions, biography, timeline, contact and navigation | [src/data/copy.ts](src/data/copy.ts) |
| Study order, slugs, contributions, figure explanations and results discussions | [src/data/studies.ts](src/data/studies.ts) |
| Method steps, equations, bilingual explanations and paper sections | [src/data/methods.ts](src/data/methods.ts) and [src/components/Method.astro](src/components/Method.astro) |
| Shared publication metadata, author order and approved links | [src/data/publications.ts](src/data/publications.ts) |
| Experimental values used by both languages | [src/data/measurements.ts](src/data/measurements.ts) |
| Published panels, pairings, alt text and captions | [src/data/media.ts](src/data/media.ts) and [src/assets/papers](src/assets/papers) |
| Comparative tables, controls and localized explanations | [src/components/evidence](src/components/evidence) |
| Page frame, typography and layout | [src/layouts/Page.astro](src/layouts/Page.astro) and [src/styles](src/styles) |
| Canonical URLs, language links, structured data and social metadata | [src/components/Metadata.astro](src/components/Metadata.astro) |
| Sharing card layout and figures | [src/social/card.ts](src/social/card.ts) |
| Sitemap entries | [src/pages/sitemap.xml.ts](src/pages/sitemap.xml.ts) |

### Update the publication list

The bibliography follows Hendrik’s supplied [Google Scholar](https://scholar.google.com/citations?user=1EsFebAAAAAJ&hl=en) export. Its 14 records include five first-author papers, seven other papers and two theses. The same records feed both languages. Original titles and author order stay intact. The website makes no requests to Scholar.

Add a record to `publications.ts` in descending year order. Give it a stable ID, the published title, the full author sequence, the venue, year and public URL. Spell out Hendrik Sommerhoff for the author highlight. Use `shortVenue` if a workshop name is too long for the work index. A citation alone is enough for a paper led by another author or for a thesis.

The title page of the 2019 Lipschitz work identifies it as a master’s thesis, although the exported BibTeX type is `phdthesis`. The site links to the [University of Siegen catalogue](https://www.uni-siegen.de/department-elektrotechnik-und-informatik/lehrstuhl-fuer-computergraphik-und-multimediasysteme/publications#:~:text=Training%20of%20Lipschitz%20Continuous%20Deep%20Neural%20Networks). The 2018 lens paper links to the [proceedings PDF](https://dspace.zcu.cz/bitstream/11025/34634/1/Lambers.pdf) because the DOI record gives a different title.

### Add a first-author study

1. Add the publication as above and include its ID in `StudyId`. Add a public code link only with the author’s approval. The point-cloud implementation stays unlinked.
2. Add the matching ID, one shared slug and both translations to `studies.ts`. Array order controls the work list and the next-study link. Keep individual implementation work separate from the team’s findings. Add the method under the same ID in `methods.ts`. Each step shares one TeX equation across both languages. Use `$...$` for inline math in the body and note. Link the source and identify the relevant paper section.
3. Store measurements once in `measurements.ts` with a paper and table reference. Add a localized results component under `src/components/evidence/` and register it in the `Evidence` map in `src/pages/[...lang]/work/[slug].astro`. The same route generates both languages. Include the baseline, dataset, units, scope and an accessible static view.
4. Register the original figure in `figureSources`, then add the image or comparison and `workImages` entry in `media.ts`. Only compare aligned views with a known source and permission. For a single figure, follow the plot in the 2019 study. Register the appropriate figure count and data checks in `scripts/check-site.mjs`.
5. Add the study to `figures` in `src/social/card.ts`. Choose a single figure or two aligned views for a split comparison. The build generates both sharing cards and both sitemap entries automatically.
6. Run `npm run test`. Inspect the new page and sharing card in both languages, switch languages from the detail route, test the controls by keyboard and check the page without scripts.

## Research sources and interpretation

The site summarizes the work. Personal contributions and biographical details come from the owner’s handoff. The results are transcribed from the cited papers. The website does not train models, run benchmarks or reproduce experimental output.

The method walkthroughs follow the notation of the linked papers. FlowADMM separates the mean operator in equations 19–21 from the sampling approximation in equation 26. The sensor derivation uses equations 6 and 10–17 of the linked preprint, then specializes the normalized derivative to unit sensitivity. The energy example expands the half-space projection in equation 7 using the unit gradient. [Projection.astro](src/components/Projection.astro) illustrates it with a fixed margin of one and a horizontal gradient. This is a geometric example, independent of the experiment settings.

- **FlowADMM** is labelled as a 2026 preprint. [Tables 1 and 2, version 1](https://arxiv.org/html/2605.08640v1#S5.T1) are the source of truth. They cover five tasks on each of CelebA and AFHQ-Cat. The site compares FlowADMM with the best other score for each metric, task and dataset. The detailed table names both comparison methods when they tie. Counting the highest printed values gives 7 of 10 for PSNR and 5 of 10 for SSIM.
- **Sensor layouts** use the [ICCP 2024 publication record](https://doi.org/10.1109/ICCP61108.2024.10644474) for the citation and [dissertation Table 3.3, p. 65](https://dspace.ub.uni-siegen.de/bitstreams/9c5e56c1-e65e-4d3c-8efe-d9d036a9c356/download#page=81) for the three resolutions and nine Cityscapes mIoU scores. The earlier preprint uses different resolution labels. The author confirmed 128 × 64, 256 × 128 and 512 × 256 pixels.
  - Each bar measures the difference from the uniform grid at that same resolution. The common scale runs from 0 to 4 percentage points. At 256 × 128, the uniform, curvilinear and rectangular layouts score 50.76%, 52.39% and 54.08%, giving gains of 1.63 and 3.32 percentage points. The other resolutions use the same calculation.
  - [Section 5 of the preprint](https://arxiv.org/pdf/2304.14736#page=7) describes the ResNet-50 backbone and 200 training epochs. The first ten epochs use a fixed uniform grid.
- **Point-cloud rendering** uses [the journal article, §§4–5](https://link.springer.com/article/10.1007/s00371-023-02888-w). The 2024 date refers to the journal issue.
  - [Tables 1 and 2, p. 1834](https://www.researchgate.net/publication/371572866_Hashed_binned_A-buffer_for_real-time_outlier_removal_and_rendering_of_noisy_point_clouds) supply all 33 reconstruction scores. Table 2 reports color PSNR in dB for Livingroom1, Office1 and Table. Table 1 gives MAE and RMSE in cm at four noise levels in Fireplace Room. Each pair in `renderingDepth` is ordered `[MAE, RMSE]`. The column headed “Ours” in both tables is labelled “A-buffer” on the site.
  - Memorial and Stanford Dragon illustrate the method separately. The Memorial section retains the test conditions from Table 4. The paper reports real-time rendering of 654,083 points at 1024 × 848 pixels on a GeForce GTX 1080 Ti. The site makes no frame-rate or speedup claim.
- **Depth reconstruction** uses the five neural backbones in [Table 2 and its accompanying discussion](https://www.mdpi.com/2313-433X/8/5/138). The chart shows mean RMSE in centimetres over 654 NYU Depth v2 test images with and without refinement. The paper describes an approximate 3%–20% relative reduction by backbone. Recomputing percentages from the rounded cells gives slightly different endpoints. DLapSRN uses depth alone and DKN also uses RGB for super-resolution.
- **Energy dissipation** uses the [2019 workshop paper](https://openreview.net/forum?id=SJxRjQncLH) and [dissertation Tables 5.1 and 5.2](https://dspace.ub.uni-siegen.de/bitstreams/9c5e56c1-e65e-4d3c-8efe-d9d036a9c356/download#page=102). The table selects the House column and the two prox rows at β = 1 and 0.9. The deblurring and 4× super-resolution scores are PSNR in dB for that image. The plotted example comes from the adjacent figure.
- **Dissertation** metadata is available from the [University of Siegen](https://doi.org/10.25819/ubsi/11046).

## Published figures

The site uses 19 published image panels, one pipeline diagram, one original plot and two original color scales. The homepage compares fixed Stanford Dragon renders at T = 0.5 and T = 2.0. Dragging reveals different portions of two aligned images. The point-cloud study keeps each divider in place when switching between views of the same scene. Without JavaScript, the divider stays in the middle, the pipeline links directly to the full-size figure, all chart settings are visible and the scene and error metric controls still work.

The author supplied permission to use these figures. Each figure number links to the source below. Compact previews reuse the same material. Crop coordinates are zero-based pixels measured from the top left in the order `x, y, width, height`. Full-resolution panel pixels were checked against the originals. The build also supplies smaller sizes for responsive display.

| Files in `src/assets/papers/` | Source and selection |
| --- | --- |
| `dragon-00/05/10/20.jpg` | [Dissertation, Fig. 7.8, p. 123](https://dspace.ub.uni-siegen.de/bitstreams/9c5e56c1-e65e-4d3c-8efe-d9d036a9c356/download#page=139). The four original 341 × 256 JPEGs in reading order on PDF page 139 show T = 0, 0.5, 1 and 2. The rendering study shows all four. The journal paper presents the comparison in Fig. 3. |
| `flow-input.png`, `flow-reconstruction.png` | [FlowADMM v1, Fig. 2](https://arxiv.org/html/2605.08640v1#S5.F2). Individual images from the third row, AFHQ-Cat super-resolution, columns Degraded and FlowADMM. |
| `sensor-pipeline.png` | [Dissertation, Fig. 3.2, p. 52](https://dspace.ub.uni-siegen.de/bitstreams/9c5e56c1-e65e-4d3c-8efe-d9d036a9c356/download#page=68). The entire diagram with its original legend, rendered from PDF page 68 with `pdftocairo` at 432 dpi, crop `717,395,2040,634`. The network in the bird example is the identity function. |
| `sensor-uniform.png`, `sensor-learned.png` | [Dissertation, Fig. 3.6, p. 62](https://dspace.ub.uni-siegen.de/bitstreams/9c5e56c1-e65e-4d3c-8efe-d9d036a9c356/download#page=78). First row, PSPNet at 256 × 128. For image quality the site uses the same two panels from [the original high-resolution PNG](https://arxiv.org/html/2304.14736v1/Image/qualitative_cityscapes_results.png). Crops `971,0,943,472` and `1941,0,943,472` retain the annotations. |
| `sensor-curvilinear.png` | [Sensor preprint v1, Fig. 6](https://arxiv.org/pdf/2304.14736#page=8). The homepage teaser uses the learned curvilinear grid. The paper shows fewer pixels for legibility. |
| `table-{color,error}-{ewa,a-buffer}.jpg` | [Dissertation, Fig. 7.5, p. 120](https://dspace.ub.uni-siegen.de/bitstreams/9c5e56c1-e65e-4d3c-8efe-d9d036a9c356/download#page=136). Columns two and three of the Table experiment from journal Fig. 5. The 460 × 381 JPEGs are unchanged from `pdfimages -f 136 -l 136 -all`. Images 002 and 004 show color with the original fruit bowl inset. Images 008 and 010 show absolute depth error against the ground truth mesh. |
| `memorial-{color,depth}-{ewa,a-buffer}.png`, `memorial-scale.png` | [The Visual Computer, Fig. 7](https://media.springernature.com/full/springer-static/image/art%3A10.1007%2Fs00371-023-02888-w/MediaObjects/371_2023_2888_Fig7_HTML.png). Color and depth in columns two and three. Each panel measures 598 × 496, at x = 625 or 1247 and y = 3 or 517. The depth scale is `1851,517,84,496`. |
| `depth-backbone.png`, `depth-refined.png`, `depth-scale.png` | [Journal of Imaging, Fig. 4](https://www.mdpi.com/2313-433X/8/5/138#jimaging-08-00138-f004). Second row of [the original PNG](https://mdpi-res.com/jimaging/jimaging-08-00138/article_deploy/html/images/jimaging-08-00138-g004.png), DLapSRN with and without refinement. Crops `1839,725,873,657` and `2745,725,873,657`, with the error scale at `3643,713,130,679`. |
| `energy-deblurring.png` | [Dissertation, Fig. 5.2a, p. 85](https://dspace.ub.uni-siegen.de/bitstreams/9c5e56c1-e65e-4d3c-8efe-d9d036a9c356/download#page=101). The deblurring plot on PDF page 101, rendered from the vector figure with `pdftocairo` at 432 dpi, crop `852,432,948,678`. |

### Replace a comparison

1. Confirm the source version, figure number, rights, author order and any third-party credits. Keep original input files and private PDFs outside the site. Add only the approved panels to `src/assets/papers/`. Retain the source details in metadata and record any crop in the table above.
2. Update `figureSources` and `references` in [publications.ts](src/data/publications.ts). [FigureLink.astro](src/components/FigureLink.astro) links the localized figure number to the relevant paper, plot or PDF page.
3. Import the images into [media.ts](src/data/media.ts). A pair has a source ID, translated title and description, two frames with labels and alt text, and an optional shared color scale. [Home.astro](src/components/Home.astro) selects the opening pair and work thumbnails. [StudyFigures.astro](src/components/StudyFigures.astro) selects the detail views and supplemental panels.
4. [Comparison.astro](src/components/Comparison.astro) rejects mismatched sizes and duplicate paths. Verify that subject, viewpoint, registration, displayed scale and experimental conditions actually match. Test both divider endpoints with a pointer and a keyboard in both languages. Check the static view without scripts. Run `npm run test`.

KaTeX renders equations to HTML and MathML at build time. Readers need no JavaScript to see the equations. DM Sans, IBM Plex Mono and the KaTeX fonts are served locally. The licences are in [public/licenses](public/licenses).

## Publish to GitHub Pages

The portfolio is live at [hesom.github.io](https://hesom.github.io/). GitHub Pages serves the root of the [gh-pages branch](https://github.com/hesom/hesom.github.io/tree/gh-pages). Keep the Astro source and its commit history on local `main`. Back up that source separately.

Commit edits on `main`, then run `npm run deploy` to publish them. This runs the production checks, compares `dist/` with the published files and pushes a new site commit only when the files differ. It uses GitHub CLI credentials for `hesom` and a GitHub no-reply address. Check the [Pages deployment](https://github.com/hesom/hesom.github.io/actions) after pushing.

The local `pages` remote points to `https://github.com/hesom/hesom.github.io.git`. On a fresh copy of the source, restore it with `git remote add pages https://github.com/hesom/hesom.github.io.git`.

## Public URL and sharing previews

When GitHub Actions builds the site, it uses the repository owner and name to infer the default Pages URL. For example, `username/portfolio` builds for `https://username.github.io/portfolio/` and `username/username.github.io` builds for `https://username.github.io/`. This sets the URLs in the build. Publishing `dist/` is a separate step.

For a custom domain or a release built outside GitHub Actions, set `PUBLIC_SITE_ORIGIN` in the build environment to the full HTTPS URL, including any project path. It takes precedence over the inferred URL. To test a project deployment locally, run

```sh
PUBLIC_SITE_ORIGIN=https://username.github.io/portfolio/ npm test
```

Without either setting, local builds use localhost for the sitemap and previews and omit canonical and alternate links. Rebuild with the public URL before publishing.

The build writes `dist/sitemap.xml` and a 1200 × 630 PNG for each page under `dist/social/en/` and `dist/social/de/`. Each page includes Open Graph and Twitter Card tags, plus JSON-LD describing the profile or research article and its citations. After launch, check a public link in LinkedIn Post Inspector and submit the deployed sitemap URL to Google Search Console.

## Public contact and CV

Copy `.env.example` to `.env.local` for local configuration. Any configured value can be visible in the generated HTML.

- Leave `PUBLIC_CONTACT_EMAIL` empty to use LinkedIn as the primary contact link alongside GitHub. A single public address enables the email action. Never extract private contact information from a CV.

Only add website-approved exports with private details removed from the original source document before export. Inspect the PDF text and metadata as well as the visible pages. Covering text with a rectangle leaves the underlying information recoverable. Keep application originals outside the project. Every file under `public/` is copied into the build even if it is unlinked.

Git tracks one public Computer Vision & ML CV in two languages. Each home page links to the version in its own language.

- English uses `public/cv/Sommerhoff_Vision_EN.pdf`.
- German uses `public/cv/Sommerhoff_Lebenslauf_Vision.pdf`.

All other PDFs are ignored by Git. Keep them outside `public/` since Astro copies that directory into the build. Run `npm test` after replacing either CV. The site check requires both downloads and rejects extra PDFs.

## Before any public release

- [ ] Confirm the public contact route and any email address with Hendrik.
- [ ] Check both public CV translations for private details and verify the downloads.
- [ ] Recheck external destinations, especially Scholar, OpenReview and the Springer DOI, which may restrict automated access.
- [ ] Confirm figure and font permissions, captions, attributions and any separate third-party rights for the underlying datasets and models.
- [ ] Confirm the host, public URL, sitemap, sharing previews and language links. Review the host’s logging and data handling.
- [ ] Have the owner confirm the applicable German legal and privacy information, including any needed Impressum and Datenschutzerklärung.
- [ ] Run `npm run test` and review the final production preview in both languages on mobile and desktop.
