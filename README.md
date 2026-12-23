# multisite-theme-default

Default starter theme for the [multisite-cms](https://github.com/oomercakir/multisite-cms-platform) platform.

Pure-Liquid theme — every section/block carries its `{% schema %}` JSON block inline,
following the Horizon (Shopify) convention.

## Structure

```
asset/theme.css      # All styles, in ten numbered parts (tokens first)
asset/js/theme.js    # Small interactions; the site works without it
asset/js/motion.js   # Scroll motion. The only file that uses GSAP
block/               # Reusable blocks
config/              # Theme settings, colour schemes
layout/              # Page layout
partial/             # Header/footer, icons, buttons, media box, placeholder drawings
section/             # Page sections (each with {% schema %})
blueprint.json       # Starting pages, collections and sample records
```

## Placeholder drawings

An empty image field shows a drawing made from the site's own colours (`partial/media` → `partial/art`).
In the editor the box also says which image belongs there; visitors never see that note.

## Motion

The theme setting "Hareket" has three values: `full`, `calm`, `off`. GSAP is loaded only on the public site and
only when motion is on. Visitors who ask their device for less motion get none of it.

## Usage

The platform `pnpm pull-themes` script clones this repo into a local
`.theme-cache/default/` and bundles the file contents into
`starter-themes.data.ts`. New tenants get a per-site copy on signup;
existing tenants see a "Tema güncellemesi mevcut" banner when this
repo gets new commits.

## Authoring rules

- Every section/*.liquid + block/*.liquid MUST have a `{% schema %}` block
- Schema field types: see the platform repo's `packages/cms/src/types/field.ts`
- Color variables: use `var(--color-*)` so sections inherit color schemes
