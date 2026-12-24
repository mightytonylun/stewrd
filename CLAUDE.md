# STEWRD

A static site and browser tools that help people look after heritage places. No build step, no server, no
accounts: every file is served as it is by GitHub Pages from `main`, so **merging publishes**.

Read before changing things:
- `docs/PRODUCT.md` for who it's for and what it must never do (any feature or wording change)
- `docs/DESIGN.md` for how it looks and reads (any visual change)
- `docs/SECURITY.md` for what we protect and what we don't worry about (keys, photos, saved records)

## Working here
- Yilun is a heritage consultant, not a software engineer. Explain changes in plain words, by what a custodian
  would notice.
- Work on a branch and open one pull request for Yilun to review. Never push to `main` or merge.
- Run the `verify` skill before every commit that touches a page, tool, style or script. Before opening the
  pull request, run `/code-review medium` and fix what it finds.
- When you change a shared style or script, bump its `?v=` on every page that loads it. When you change a file
  listed in `agent-2/sw.js`, bump `CACHE` there too, or people offline keep the old one.
- Never change the shape of saved data (`stewrd_logbook_v1` and the report sessions) without reading old
  records correctly. People's only copy is in their browser.
- Third-party material goes in `ATTRIBUTION.md`. `archive/` is history: don't edit it.
- STEWRD Skills is a separate repo, `stewrd-skills`. Condition levels and their wording must match across both.
