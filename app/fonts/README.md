# App font

Target font: Thmanyah Sans (خط ثمانية), requested by Ahmed.
License: files must be downloaded from the official https://font.thmanyah.com
(email-gated) and must not be redistributed or hosted for download; embedding
is allowed only as part of the compiled site. Do not use npm/CDN copies.

Needed from Ahmed: Thmanyah Sans OTF files — Regular, Medium, Bold, Black.
Place them here, then in app/layout.tsx replace the Cairo `next/font/google`
fallback with `next/font/local` using these files and variable `--font-app`.
