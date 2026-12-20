# Lab Studio

A bench companion that runs entirely in the browser. Protocols with timers, a
notebook, and analysis for the data a molecular biology lab produces daily:
flow cytometry, qPCR, Sanger traces, gel and microscopy images, plate maps.
Turkish and English.

## What it does

- **Protocols** — a built-in library with per-step timers, scalable reagent
  tables and a literature note where a step is worth a second thought. Your own
  protocols sit alongside them.
- **Notebook** — runs, notes and photographs, kept on the device and exportable
  as a single JSON file.
- **Flow** — reads FCS 3.x, applies the spillover matrix from the file or builds
  one from single-stain controls, and gates on logicle, log or linear scales.
  Polygon, quadrant and interval gates; chained plots, so a live-cell gate opens
  the next panel and a histogram interval on that gives the final positivity.
- **qPCR** — ΔΔCt and Pfaffl efficiency-corrected ratios from an exported run,
  with SD propagation and warnings for NTC signal, late amplification and an
  unstable reference gene.
- **Sanger** — reads `.ab1`, finds the guide, and decomposes the trace into an
  indel spectrum in the manner of TIDE.
- **Images** — gel lane quantification and fluorescence positivity against a
  brightfield or phase total-cell channel, with a confluence warning.
- **Plate** — 96 and 384 well maps that fill a qPCR sample list, plus MOI and
  titre arithmetic.
- **Learn** — short lessons on compensation, scale choice, gating, ΔΔCt and
  trace decomposition, for when the method matters more than the button.

## How the numbers are made

Compensation inverts the spillover matrix by Gauss–Jordan elimination; when it
is built from single stains, positive and negative populations are split by
Otsu's method on the logicle axis and a tube with no real positive population is
rejected rather than silently contributing a row. Logicle follows Parks 2006,
with the linear width taken from the most negative data value.

ΔΔCt is Livak & Schmittgen 2001; the efficiency-corrected ratio is Pfaffl 2001.
Indel decomposition is non-negative least squares over a window of indel sizes,
following Brinkman 2014, with the pre-cut region used as a quality check.

## Running it

Open `index.html` in a browser, or serve the folder over HTTP. There is nothing
to build and no dependencies to install.

The app is one program split across `lab-01.js` … `lab-10.js`, loaded in order,
with `style.css` alongside. The split exists only so that no single file is
awkwardly large; edit the modules, not a bundle. `build-single.sh` concatenates
them back into one self-contained `lab-single.html` when a single file is what
you need.

Served over HTTPS it installs as an app and works offline.

Nothing leaves the device. Protocols, notes and photographs live in the
browser's own storage on that machine, which is also why the export exists.
## A note on the protocols

The library includes protocols taken from lab records and rewritten for this
app, with their sources named. They are working documents, not validated
methods, and the literature notes are an assessment rather than a citation.
Check anything against the original before you rely on it.
