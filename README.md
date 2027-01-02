# adampeleback.com

Personal portfolio of **Adam Peleback**, web developer and software tester in Stockholm.

Live at [www.adampeleback.com](https://www.adampeleback.com).

## What's on it

- **/** — hero, favourite projects, a view of the 3D village, the three freelance offers, contact band
- **/projects** — all projects grouped as client work, products, own sites and employers; each has a page under `/project/[slug]`
- **/about**, **/services**, **/contact**
- **/experience** — career chart and the full list, both drawn from `experience` in `constants/data.js`
- **/webbkonsult**, **/testkonsult** (Swedish) and **/discord-bots** — landing pages for the freelance offers
- **/3d** — *The Village by the River*: the portfolio as a walkable 3D village built with react-three-fiber, with NPCs that narrate career chapters and ten places to find in the valley around it. A written version is always in the markup for crawlers, screen readers and devices without WebGL.

## Stack

- [Next.js](https://nextjs.org) 16 (Pages Router, Turbopack) + React 19, versions pinned exactly
- [Tailwind CSS](https://tailwindcss.com) 3. Familjen Grotesk (SIL OFL) for headlines and Inter for text, both self-hosted through `next/font/local`
- [three.js](https://threejs.org) via [@react-three/fiber](https://github.com/pmndrs/react-three-fiber) 9 and [drei](https://github.com/pmndrs/drei) 10, with [zustand](https://github.com/pmndrs/zustand) for UI state; all code-split so 3D only loads on `/3d`
- [next-themes](https://github.com/pacocoursey/next-themes) for dark mode

## Where things live

| What | File |
|---|---|
| Name, email, social links | `constants/profile.js` (kept small so every page can import it) |
| Projects, about text, experience | `constants/data.js` (`group` sorts /projects, `featured` picks the home page six) |
| Case studies (the only indexed project pages) | `constants/caseStudies.js` |
| Services | `constants/services.js` |
| Colours, buttons, marker strokes | CSS variables and classes in `styles/globals.css`, mapped to Tailwind names in `tailwind.config.js` |
| Shared headings, marker, tags | `components/ui.js`; the three landing pages share `components/landing.js` |
| The village: villagers, stalls, houses, road, dialogue | `constants/worldData.js`, `constants/dialogues.js` |
| The valley: places, trails, signposts | `constants/places.js`, drawn by `components/3d/places/` |
| The land and where the water is | `lib/3d/terrain.js` (shape), `ground.js` (colours), `habitat.js` and `scatter.js` (what grows where) |
| Light, haze and water | `lib/3d/light.js`, `lib/3d/atmosphere.js`, `lib/3d/water.js` |
| Project screenshots | `public/projects/<name>.jpg` (1440×900, JPEG, also used as og:image) |
| CV | `public/Adam_Peleback_CV.pdf`, rendered from `docs/cv-source.html` |

The marker colours follow the share card and each has one meaning: amber for web work, lime for testing, blue for esports, green for Discord bots. Everything else stays ink on paper.

In the 3D world everything asks `lib/3d/terrain.js` how high the ground is and where the water starts, so a hill or the river can be moved there and the rest follows. Static things are merged by `StaticBatch`, one batch per place, so places out of view cost nothing. Each place lists its own colliders in `constants/places.js`; after moving something, walk its trail. In development `window.__village` can move the player and pin the camera (see `DevHook.jsx`).

A job added to `experience` needs its title in `LANE_BY_TITLE` in `components/CareerChart.js`; the build stops with a message if it's missing. The chart ends at the month the site was last built.

A new version of a project screenshot needs a new file name, because optimized images are cached for a month.

Copy rules: only claims the code or a live page can back up, and no Search Console figures on the site.

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # regenerates public/sitemap.xml (scripts/generate-sitemap.js), then next build
```

The local npm config only installs package versions at least seven days old (`min-release-age`), so pick the newest release that passes when upgrading.

Deployed on [Vercel](https://vercel.com); pushes to `main` go to production.

To roll back the October 2026 redesign, revert `5f4d431` and `5f07ee9` together: the earlier one carries file deletions the later one depends on, so it doesn't build on its own.
