# orlinis.com

Personal website for Orlinis. A single minimal homepage — no blog, no photo,
no social buttons, no personal name; just "Orlinis".

## Design

The layout, proportions and motion follow a minimal personal-site style
(warm paper background, 780px column, Lora headlines, DM Sans body,
DM Mono labels, quick hover transitions), with a dark green accent and
all-original text. It includes:

- Light/dark ("hell-dunkel") toggle with an animated sun/moon icon, smooth
  colour transitions across the whole page, and a no-flash theme script in
  `<head>` (theme is set before first paint; the choice is saved in
  `localStorage` and the OS preference is followed until a choice is made).
- Micro-interactions: growing underline on the logo, colour/opacity hover
  states, subtle scale press feedback on clickable things, gentle
  fade-and-rise on load, smooth scrolling, `prefers-reduced-motion` support.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Static site (HTML/CSS/JS, no build step). Import the repo into Vercel as a
new project with the "Other" (static) framework preset — no build command
needed. The custom domain `orlinis.com` is intentionally **not** attached
yet; that switch happens separately, after the preview is approved.
