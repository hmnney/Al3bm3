# App font — خط ثمانية (Thmanyah Sans)

Ahmed's chosen font. License (font.thmanyah.com): free for personal and
commercial use including websites, and embedding in the compiled site is
allowed — but font files must NOT be redistributed, hosted for download, or
committed to this public repo. Do not use npm/CDN community copies.

## How it works

- The 4 woff2 files (Regular/Medium/Bold/Black) live in a PRIVATE Supabase
  Storage bucket, never in git (`.gitignore` blocks `app/fonts/*.woff2`).
- At build time, `scripts/fetch-fonts.mjs` (npm `prebuild`) downloads them
  into this folder using signed URLs from the server-only env var
  `THMANYAH_FONT_URLS` (JSON: `{"Regular":"https://…","Medium":"…",…}`),
  then generates `app/font.ts` with `next/font/local`, variable `--font-app`.
- If the env var is missing and no local files exist, the build falls back
  to Cairo so nothing breaks. Locally, private copies placed in this folder
  are used as-is.
- Signed URLs expire eventually; if a build starts failing in the fonts
  step, regenerate signed URLs in Supabase Storage and update the Netlify
  env var (all scopes, including deploy previews). Never use a
  `NEXT_PUBLIC_` prefix for it.
