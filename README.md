# Amortizing Trajectory Diffusion with Keyed Drift Fields

Academic project page for Gokul Puthumanaillam and Melkior Ornik,
University of Illinois Urbana-Champaign.

- Paper: `paper.pdf`
- Code: https://github.com/gokulp01/KDP
- Project page: https://keyed-drifting.github.io/

## Local preview

This is a static website with no build step required for deployment or external
JavaScript dependencies in the browser.
From this directory, run `python3 -m http.server 8765 --bind 127.0.0.1`,
then open http://127.0.0.1:8765.

## Assets

The unmodified Illinois Block I logo is from the university's official brand CDN:
https://cdn.brand.illinois.edu/logos/block-i.svg
([source and usage documentation](https://web.brand.illinois.edu/logos/)).

The figures, result data, and ten experiment videos are retained from the original
project page. Video posters are frames extracted from those videos. The static
challenge frame supports visitors who request reduced motion. The paper PDF has
been updated with the authors and university affiliation; its scientific content
and pagination are unchanged.

## Algorithm transcription

Both algorithms are selectable HTML and mathematical notation, rendered from the
verbatim paper source in `scripts/algorithms.tex`. Their original wording,
punctuation, mathematical colors, numbering, and steps are preserved. The original
`alg1.png` and `alg2.png` remain available for comparison.

To regenerate the checked-in algorithm markup, run `npm ci`, then
`npm run render:algorithms`. KaTeX 0.16.22 is used only during generation; its
stylesheet, WOFF2 fonts, and MIT license are included in `assets/katex/`. The page
does not require JavaScript to display the algorithms.
