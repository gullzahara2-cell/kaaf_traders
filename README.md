# KAAF TRADERS website

React single-page site built with Vite. Public images are in `public/assets/`, organized by brand and journal article.

## Development

```sh
npm install
npm run dev
```

Create a production build with `npm run build`. Preview it locally with `npm run preview`.

Journal image credits:
- Desi kitchen: Photo by Satyam Vishwakarma (Satya), WordPress Photo Directory, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), [source](https://wordpress.org/photos/photo/532674a9a3/).
- Spoon-set cover: a crop of the Desi kitchen photo above; the same CC0 license applies.
- Silicone utensils in the journal: user-provided photo; the original vector illustration is retained at `assets/journal/desi-kitchen/silicone-spoon-set.svg`.
- Wooden utensils: user-provided photo of wooden spoons.
- Smartwatch guide: user-provided photo of two smartwatches.
- Chopping board: user-provided photo of wooden cutting boards.
- Smartphone guide: user-provided photo.
- Laptop guide, journal introduction and KAAF Tech brand card: user-provided photo of a gaming laptop and controller.
- Headphones and earbuds: user-provided photo.
- Gaming setup: user-provided photo.

Store-card photo credits:
- KAAF Tech: user-provided photo of several laptops.
- KAAF Wood serving trays: WordPress Photo Directory, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), [source](https://pd.w.org/2026/04/42469dc2290e0f245.86399695.jpeg).

The market-guide article uses serving-tray and wooden-kitchenware photo copies in its own folder; both sources and licenses are listed above.

## Before going live
The `LINKS` object in `src/data.js` uses the supplied KAAF Tech and KAAF Wood destinations. The eBay button opens an example silicone-spoon search, not an official KAAF shop. Confirm the supplied destinations and replace the eBay search with the official shop link before publishing.

Also replace the gold placeholders in the company history section.

## Deploy on Vercel

Import the repository as a Vite project. Use `npm run build` as the build command and `dist` as the output directory.
