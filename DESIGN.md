---
name: Hendrik Sommerhoff
description: A bilingual engineering portfolio with original paper figures, interactive comparisons and short research studies.
colors:
  teal: "#006a60"
  teal-dark: "#004c45"
  paper: "#f9faf7"
  ink: "#171f1e"
  text: "#414c4a"
  secondary: "#566461"
  hairline: "#cbd4ce"
  white: "white"
  label-overlay: "#000c"
  divider-rim: "rgb(0 0 0 / 24%)"
  evidence: "#eaf1ec"
  evidence-rule: "#c1d0c8"
  baseline: "#657d75"
  track: "#d3ded7"
typography:
  display:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(3.35rem, 6.15vw, 5.65rem)"
    fontWeight: 550
    lineHeight: 1.01
    letterSpacing: "-.019em"
  study-title:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(3rem, 4.64vw, 4.34rem)"
    fontWeight: 550
    lineHeight: 1.07
    letterSpacing: "-.019em"
  headline:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(2.15rem, 3.15vw, 3rem)"
    fontWeight: 540
    lineHeight: 1.15
    letterSpacing: "-.017em"
  study-heading:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(1.62rem, 2.08vw, 2rem)"
    fontWeight: 540
    lineHeight: 1.15
    letterSpacing: "-.017em"
  title:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(1.45rem, 2.06vw, 1.94rem)"
    fontWeight: 540
    lineHeight: 1.15
    letterSpacing: "-.017em"
  body:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(1.02rem, 1.26vw, 1.155rem)"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-.008em"
  study-body:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(1.065rem, 1.29vw, 1.2rem)"
    fontWeight: 400
    lineHeight: 1.64
    letterSpacing: "-.006em"
  label:
    fontFamily: '"IBM Plex Mono", ui-monospace, monospace'
    fontSize: ".86rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: ".86rem"
    fontWeight: 400
    lineHeight: 1.5
  reference:
    fontFamily: '"IBM Plex Mono", ui-monospace, monospace'
    fontSize: ".85rem"
    fontWeight: 400
    lineHeight: 1.5
  scale-guide:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  action:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "1rem"
    fontWeight: 570
    lineHeight: 1.3
    letterSpacing: "-.008em"
  navigation:
    fontFamily: '"DM Sans", "Helvetica Neue", Arial, sans-serif'
    fontSize: "1rem"
    fontWeight: 490
    lineHeight: 1.5
    letterSpacing: "-.012em"
rounded:
  figure: "3px"
  field: "4px"
  button: "5px"
  handle: "50%"
spacing:
  gutter: "clamp(32px, 7vw, 112px)"
  section-pad: "clamp(3.5rem, 6vw, 5.75rem)"
  work-row: "clamp(1.9rem, 2.7vw, 2.6rem)"
  evidence: "clamp(1.7rem, 2.8vw, 2.7rem)"
  study-figure: "clamp(2.5rem, 4.5vw, 4.2rem)"
  preview-gap: "4px"
  panel-gap: "8px"
  small-gap: ".5rem"
  gap: "1rem"
  group: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
    padding: ".93rem 1.35rem"
  button-primary-hover:
    backgroundColor: "{colors.teal-dark}"
  text-link:
    textColor: "{colors.teal}"
    typography: "{typography.action}"
  text-link-hover:
    textColor: "{colors.teal-dark}"
  contact-link:
    textColor: "{colors.ink}"
    typography: "{typography.action}"
  section-links:
    textColor: "{colors.ink}"
    typography: "{typography.navigation}"
  section-links-active:
    textColor: "{colors.teal}"
  language:
    textColor: "{colors.secondary}"
  language-current:
    textColor: "{colors.teal}"
  work-title:
    textColor: "{colors.ink}"
    typography: "{typography.title}"
  work-title-hover:
    textColor: "{colors.teal}"
  venue:
    textColor: "{colors.secondary}"
  tools:
    textColor: "{colors.teal}"
    typography: "{typography.label}"
  figure-caption:
    textColor: "{colors.secondary}"
    typography: "{typography.caption}"
  figure-source:
    textColor: "{colors.teal}"
    typography: "{typography.reference}"
  figure-title:
    textColor: "{colors.ink}"
    typography: "{typography.study-heading}"
  scale-guide:
    textColor: "{colors.text}"
    typography: "{typography.scale-guide}"
  panel-label:
    textColor: "{colors.text}"
    typography: "{typography.label}"
  panel-label-overlay:
    backgroundColor: "{colors.label-overlay}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.figure}"
    padding: ".23rem .55rem"
  divider:
    backgroundColor: "{colors.white}"
    width: "2px"
  divider-handle:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.handle}"
    size: "40px"
  divider-handle-hover:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.white}"
  evidence:
    backgroundColor: "{colors.evidence}"
    rounded: "{rounded.field}"
    padding: "{spacing.evidence}"
  comparison-select:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: ".8rem 2.45rem .8rem .85rem"
    width: "100%"
---

# Design System: Hendrik Sommerhoff

## Overview

**Creative North Star: "The Engineering Article"**

Hendrik’s name sits beside two Stanford Dragon renders from his dissertation. Readers can move a divider to inspect the same detail in each image. The work index below uses panels from the papers themselves.

Each study reads like a short paper. A pale results panel brings the measurement, comparison and source together while the surrounding text explains the work and its limits.

**Key Characteristics**

- Charcoal type on off-white paper with generous margins.
- Teal links and monospaced dates, measurements and threshold labels.
- Published figures with their original colors, scales and linked figure numbers.

## Colors

### Primary

Deep teal marks actions, focus, dates and the last bar of a comparison. Dark teal deepens button hovers and highlights numeric results.

### Neutral

Use ink for headings, softer charcoal for paragraphs and muted grey-green for captions. Fine rules divide rows. Pale sage groups evidence, with stronger rules inside it and a muted green baseline on a lighter track. White threshold labels sit on translucent black over the opening image.

**The Figure Color Rule.** Keep each source panel’s colors, annotations and scale intact. Apply the interface palette to the surrounding controls.

## Typography

Both typefaces load locally. DM Sans sets the name, headings, prose and controls. Both languages use Dr. Hendrik above the surname at the same size. Study titles balance across a measure of up to 26ch.

Study sections and figure explanations share a heading size. Keep figure references compact and set the scale explanation at the base page size so it stays legible when the printed legend shrinks.

**The Measurement Rule.** Use IBM Plex Mono for dates, project tools, study venues, threshold labels and summary values. Align numeric columns to the right and use tabular figures for dense DM Sans score tables. Bold the best measurement within each comparable group. Higher mIoU, PSNR and SSIM win. Lower MAE and RMSE win. Emphasize both FlowADMM totals separately from the individual method comparisons.

## Layout

Center the page within 1260px. Side margins narrow to 5vw at 1120px. At 760px and below, margins range from 20px to 38px and most sections use 3.15rem vertical padding.

- **Home.** The opening uses a 46:54 split with a 2% gap. The comparison spans up to 530px. The first three studies highlight machine learning. Show tools and the venue below each summary. Set the biography and timeline on a pale green background before publications and contact. At 760px and below, place both actions before the figure and each thumbnail group above its text.
- **Studies.** Start with the problem, contribution and result. Link to the method, results, paper and any public code. Set the method and discussion beside a slightly wider results panel. At 900px and below, show results between the method and discussion. Give the panel extra horizontal room on phones (0.7rem into each margin at 650px and below).
- **Figures.** Match the adjoining explanation and figure to the results grid (46.5:53.5 split with a 7% gap). At 900px and below, stack text above the images. For the three point-cloud scenes place the image just after the opening paragraph and the experiment notes below it. Put the caption and linked figure number on the first line. Give each scale explanation its own row.
- **Publications.** Show the five most recent records and put the rest in an expandable list. Show the year, title with authors, and venue in three columns. At 760px and below, group year and venue above the citation. Link each title to its source. Give only first-author papers an additional link to a study.

## Elevation & Depth

**The Flat Page Rule.** Separate sections with space and fine rules (1px). Use a change of background for evidence and keep page surfaces free of shadows.

The white divider and handle have a thin translucent black rim so their edges remain visible over light image regions.

## Shapes

Keep paper thumbnails rectangular. Slightly round the overlay, threshold labels, results panels and primary actions. The divider handle is circular. Arrows and controls use thin SVG strokes with rounded ends.

## Components

### Navigation

The name and dotted mark lead home. The current language stays teal and bold. Changing languages preserves the study. A teal underline marks the active work section and responds to hover or keyboard focus. At 960px and below a menu button reveals the links. Without scripts they remain visible.

### Actions and rows

Pair a filled primary action with an unboxed link. The introductory contact link uses ink with a teal arrow. Keyboard focus draws a teal outline (2px, usually offset by 5px). Extend each work title’s link across its row, including the thumbnails. Hover or focus turns the title teal and shifts the arrow in its direction of travel.

### Published comparisons

The opening uses the fixed T = 0.5 and T = 2.0 panels from dissertation Fig. 7.8. The divider starts halfway across. Drag or use the arrow keys to reveal more of either image. The handle turns teal on hover, focus or press. Threshold labels hide when space runs out. Without scripts, the divider stays at 50% and the handle stays hidden.

Use aligned panels of identical dimensions. Keep the original file as the largest image candidate and preserve the aspect ratio in smaller copies. On study pages, keep method names above the comparison. Where a color scale applies, keep it alongside both views. State what it measures, its endpoints, colors and tick interval in the caption.

The rendering study opens with links to Table, Method, Results, Memorial, Dragon and the paper. Table pairs color with absolute depth error. Memorial pairs color with depth. Preserve the divider position across views of one scene. Keep the two scenes independent. Show all four Stanford Dragon thresholds in a two-by-two grid with the original values under the images.

### Figure references

Keep Outlier Removal in English in both opening captions. Explain the threshold in the visible caption and link to the rendering study. The figure number links to the original experiment. Use the same small reference below each study figure. The sensor teaser uses the curvilinear grid from Fig. 6. The 2019 workshop study reproduces the original deblurring plot from the dissertation.

The sensor study opens with the street-scene comparison followed by the full-width simulation pipeline from dissertation Fig. 3.2. Preserve the legend and the original arrows. The enlarged view supports horizontal scrolling on narrow screens.

### Results

Keep test conditions and sources beside the figures. Use ruled tables or bars with text values and a common zero. The rendering study shows PSNR by scene and depth errors for Fireplace Room by noise level. A radio group switches between MAE and RMSE. The sensor table gives mIoU for all three layouts. Its bars show each learned layout’s gain over the uniform grid on a fixed scale of 0 to 4 percentage points. The depth chart compares the same backbone before and after refinement on a 0 to 5 cm scale. A labelled select changes the displayed resolution or backbone. With scripts off, each chart shows a table for every setting and the radio group still works.

## Do's and Don'ts

### Do

- **Do** retain units, denominators, baselines and source notes alongside measurements.
- **Do** localize controls and number formatting while preserving original paper titles.
- **Do** honor reduced motion by disabling transitions and smooth scrolling.

### Don't

- **Don't** filter, recolor or generate substitutes for the published panels.
- **Don't** interpolate research results as the divider moves.
- **Don't** make reading the studies or navigating the site depend on scripts.
