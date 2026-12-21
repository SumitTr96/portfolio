# Project screenshots

Each project can show several screenshots in the **Selected work** section as a
stacked deck of browser windows (click a window to bring it forward, click the
front one to open the full-screen lightbox; arrow keys browse, Esc closes).

## Add yours

1. Drop the images in this folder (webp or png, about 1200x750 / 16:10;
   dark UI shots look best).
2. In `config/site.ts`, list them under `projects[].images`:

```ts
images: [
  { src: '/images/projects/crm-1.png', caption: 'Dashboard' },
  { src: '/images/projects/crm-2.png', caption: 'Lead pipeline', alt: 'Kanban board of leads by stage' },
],
```

- `caption` appears on the window title and in the lightbox.
- 3 to 6 images per project works best (the deck shows 4 layers at a time).
- A path that doesn't exist yet renders a labelled placeholder window, so you
  can build the list first and add the files later.
- The captions in `site.ts` right now are placeholders. Rename them to match
  your real screens.

Expected filenames for the current config:

| Project                    | Files                                           |
| -------------------------- | ----------------------------------------------- |
| Enterprise CRM Platform    | `crm-1.png` ... `crm-4.png`                     |
| Healthcare HRMS Platform   | `hrms-1.png` ... `hrms-3.png`                   |
| Enterprise Utility Project | `util-1.png` ... `util-3.png`                   |

## Editing a blueprint

Each project also has `tiers`, `metrics` and `accent` in `config/site.ts`:

- `tiers`: the architecture, one entry per layer, drawn left to right. Every
  node connects to the next layer. Use `|` in a label to break it onto two
  lines (`'Duplicate|detection'`). 1 to 3 nodes per layer looks best.
- `metrics`: the headline numbers under the diagram.
- `accent`: the highlight colour on the dark stage.