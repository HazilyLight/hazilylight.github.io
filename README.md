# Hazily Light — website

The portfolio site of Abood Salahat (Hazily Light). It is a plain static site,
with no build step and nothing to install. Open `index.html` in a browser and it works.

## Folder map

| Path | What it is | Edit it when… |
|---|---|---|
| `index.html` | Page structure: sections, headings, layout | you add or remove a whole section |
| `css/style.css` | All colours, fonts, sizes and animations | you change how things look |
| `js/content.js` | **All the content**: name, bio, projects, photos, tracks, services | you add, remove or rename work (most edits) |
| `js/main.js` | Behaviour: grids, lightbox, lab, type play, music player, cursor | you change how something works |
| `assets/work/` | Portfolio images (design, posters, photography, motion stills) | |
| `assets/photos/` | Other stills | |
| `assets/video/` | Videos (MP4) | |
| `assets/audio/` | Music (MP3 / MP4) | |

## Common edits (all in `js/content.js`)

- **Add a photo:** put the JPG in `assets/work/`, then copy one of the Photography lines in `WORKS` and change the title, file and caption.
- **Add a project with several images:** give it a `gallery: [ ... ]` list of image paths.
- **Change section order:** reorder `GROUPS`.
- **Add a track:** put the file in `assets/audio/` and add a line to `TRACKS`.
- **Add a sound-design loop:** put the MP4 in `assets/video/` and add a line to `SOUND_DESIGN`.
- **Change what a service tag opens:** edit `to:` in `SERVICES` (`g-` plus the section name, for example `g-photography`).

Keep images around 1600–2000 px on the long side and under about 1 MB.
Every file must stay under 100 MB to go on GitHub.

## Preview on your Mac

Double-click `index.html`. Or, for the full experience (live music visualiser), run this in the folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish

The site is hosted with GitHub Pages: every change pushed to the `main` branch goes live in about a minute.
