# Archana Cineplex · Payyanur

A bilingual Next.js static website with a demo film programme and a four-room seat explorer. Uses React, TypeScript, Motion, Three.js, React Three Fiber and Drei. Fonts are bundled locally. No server, database, accounts, analytics, payments or API keys are required.

## Run locally

Use Node.js 22.14+ or 24 and npm. In the extracted folder run

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The dev wrapper translates preview host flags for Next. Stop it with Ctrl+C before a production build.

```sh
npm test
npm run build
```

Serve the contents of **out/** at the root of an HTTPS site. Opening index.html directly from disk will break asset URLs. Rebuild and redeploy after editing source data. The site runs without the development tools once exported.

## Content guide

- **Venue** — Edit venue in data/cinema.ts for the phone, bilingual address, Google Maps query and BookMyShow venue URL prefix. The external booking link appends today's date in India. No demo show is passed to checkout. Check the entrance pin and confirm the phone with management before release.
- **Photography** — The five theatre images in public/ are supplied WebPs. Replace with approved 16:9 WebPs using the same filenames or edit photos and captions together in data/cinema.ts. Index 0 opens the hero. The gallery order and feature image references use the array indices in app/page.tsx. Use a centred subject for portrait crops. The geometric logo is a proposed identity.
- **Programme** — Edit films in data/films.ts. Duplicate a Film object, add a 2:3 image to public/, update poster with its root-relative path, and set title, language, genre, duration, rating, format, cast and story. Bilingual pairs are English first. Use soon: true for upcoming releases. The six examples, generated poster art, cast, certificate labels and times are illustrative. Replace before public use.
- **Shows** — Supply shows as an array such as `[{ date: "2027-01-02", time: "18:45", screen: 1 }]`. Times use 24-hour IST. Optional numeric price is in rupees. The slots helper repeats time and screen pairs on a list of dates. Keep shows sorted and check for overlaps. The auditorium supplies the technical label. Screens 2 and 3 have unverified audio. A 3D demo listing does not confirm support in a particular room.
- **CMS** — Use Film[] as the publishing contract. A CMS export job can replace data/films.ts at build time, download authorized artwork into public/ and trigger the same tests and build. For multiple dubbed versions use distinct entries and titles. The UI deliberately keeps demo labels. Remove them only after replacing demo entries, verifying the schedule and setting up a reliable refresh process.
- **Translations and styles** — app/page.tsx and app/Explorer.tsx use paired strings. app/style.css contains typography, colour variables and responsive rules. Metadata is in app/layout.tsx.

## Seating and simulation

data/maps.json is the original supplied transcription from 30 December 2026. Screen 1 has 278 displayed positions, Screen 2 has 196, Screen 3 has 131 and Screen 4 has 125. These numbers describe the map only. No inventory or booking status is inferred.

Row A is at the top of the map and farthest from the screen. Each seat uses its original column and number including leading zeros. With the screen at world Z = 0, X decreases as booking columns increase because the 3D camera looks toward the screen from behind the audience. Looking from the rear rotates the booking plan through 180 degrees. Gaps remain empty. Confirm the inferred second and third room assignments. Swap their source values in data/cinema.ts to exchange plans while retaining room settings. Update the provisional flag after confirmation.

Room parameters are estimates in metres. In data/cinema.ts adjust width, front (screen to nearest row), pitch (row spacing), rise, screen (image width), height (image height), chair spacing and eye offset. The back wall allowance and screen sill are model assumptions. Row depth sets the room length. Replace the linear elevation expression with surveyed row heights when available. Colours are illustrative, based on the supplied photographs. These views cannot certify sightlines or real dimensions. Recommendations rank the absolute off-axis angle and distance from a central viewing zone. No recommendations indicate availability.

- Choose a screen or open a film and select an IST time. Show-specific previews retain the assigned room. Close that preview to return to the film.
- Use 2D for the original booking orientation. Pinch, pan or use zoom buttons. Find seat supports direct keyboard selection. In 3D drag to orbit, right-drag to pan and scroll or pinch to zoom. Choose a seat and use Compare to select another in the same room. Reset restores the overview. Save stores a local preference for that plan and seat only.
- app/Scene.tsx uses instanced chair parts and on-demand rendering. app/Software.tsx uses the same Three.js perspective camera with Canvas drawing on devices without WebGL. Its simplified chairs and restricted orbit reduce rendering cost. data/geometry.ts contains the common camera and GPU instance placement functions.
- npm test checks 730 map entries, unique positions and IDs, Three.js ray hits on each seat cushion, camera origins and aim at three aspect ratios, all demo show references and artwork paths. Update the counts and total in test.ts only if the underlying maps change.
- Browser QA covered desktop, 820 × 1024 and 390 × 844 layouts. The test browser used software 3D. Confirm GPU rendering, performance and physical multitouch on target hardware before public launch. Confirm Malayalam copy, theatre details, image rights and booking redirects with the venue.

## Design references

The reference review informed the restrained opening reveal, generous title spacing and separation of venue photography from film discovery. No reference-site assets are bundled.

- [Awwwards mobile motion and performance](https://www.awwwards.com/brainfood-mobile-performance-vol3.pdf)
- [CSS Design Awards, Loro Labs](https://www.cssdesignawards.com/sites/loro-labs/49855/)
- [Everyman film listings](https://www.everymancinema.com/film-listing/)
- [IMAX experience storytelling](https://www.imax.com/the-imax-experience)
