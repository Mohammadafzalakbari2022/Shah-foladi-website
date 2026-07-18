# Peace Hope media archive

Downloaded from [peacehope-af.com](https://peacehope-af.com/) for Shah Foladi reference photography.

## Layout

- `archive/` — full scrape of WordPress uploads found on destination, package, gallery, and tour pages (~120 images)
- `destinations/` — curated province covers (mapped 1:1)
- `packages/` — curated package covers
- `hero/` — homepage hero slides
- `upcoming/` — dated group-tour covers
- `source-urls.json` — all discovered source URLs
- `mapping.json` — public path map used by the site

## Site usage

Curated JPEGs are also copied to `public/media/peace-hope/` and referenced in Supabase as `/media/peace-hope/...`.

Re-run:

```bash
node scripts/pull-peace-hope-images.mjs
```
