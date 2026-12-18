# Kavin Sankar, portfolio

A cinematic, dark portfolio: "The Night Studio". Scrolling moves a film camera
through a single lit set:

1. **Cold open.** The 000 to 100 loader, then the runway lamps light in sequence,
   a glass slab rises from a wet floor, and Kavin's name resolves behind it,
   seen through the glass.
2. **About.** The camera orbits the monolith while tool tiles circle it. The
   snap-to-grid mini game sits beside the text.
3. **The hall.** Six projects stand as lit installations down a long gallery.
   Each screen renders from wireframe to colour as you arrive, under its own
   spotlight. Drag a screen to spin it; click it and the camera dives into the
   screen and the case study opens (its address is `/work/<slug>/`).
4. **Experience.** A row of plinths, one per role, lit in order.
5. **Writing.** Two paper pages in a pool of light.
6. **Finale.** A crane shot rises over the whole hall for the contact details.

The hall is a building: concrete colonnades with lit slots, lighting trusses with
lamp cans whose shafts fall through drifting ground fog. Press and hold on the
scene to bring the house lights up. A cursor torch, act title cards and light
cuts between acts complete the film. With sound on, the score changes chord with
each act, bells sit across the stereo field, and each project screen hums from
its side of the hall; all of it is synthesised, nothing is downloaded.

Built with Next.js (static export), React Three Fiber, three.js and
postprocessing (bloom, chromatic aberration, film grain, vignette).

## Fill in your details

Everything you can edit lives in **`content/site.ts`**. Search for
`TODO(kavin)`:

| What | Field |
| --- | --- |
| Email (hidden until set) | `contact.email` |
| LinkedIn, Dribbble, Behance, résumé | `contact.*` |
| Your real domain (SEO tags) | `url` |
| Project screenshots | `projects[].thumbnail`: put images in `public/work/` and use `"/work/name.webp"`. Until then the site draws a preview of each project. The 3D screens, flat previews and case studies all use it. |
| Case studies | `projects[].story` (short sections such as The brief, Approach, Outcome) and `projects[].gallery` (extra images). Empty until you add them; nothing is invented. |
| Fix flagged inconsistencies | "1+ years", the overlapping Brainbric roles, and the Niha Shopping link that points to a smart-home project |
| Blog wording | `posts[].sections` hold condensed versions of your two posts. Paste your originals if you prefer them. |

## Run and build

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
npm start          # serve ./out locally
```

Checks: `npm run lint`, `npm run typecheck`.

## How it adapts

- **3D (full)**: desktop with a capable GPU.
- **3D (lite)**: phones, tablets and low-memory devices. Lower resolution, fewer objects.
- **Flat**: no WebGL, a software renderer, or `prefers-reduced-motion`. The same content as an editorial page, light by default with a **Dark theme** switch (remembered).
- **Adaptive quality**: if the frame rate cannot hold, the 3D view drops its costliest extras (multisampling, a fog layer, glass quality), then resolution. The gallery uses three travelling spotlights instead of one per screen, and rendering pauses while a case study is open.
- Visitors can switch with the **Flat view / 3D view** button, and the choice is remembered.
- All content is real HTML in every mode, so screen readers, keyboard users and search engines get everything.
- If the 3D world fails to start within 9 seconds, or the GPU drops the context, the site switches to flat view.
- **Testing hook**: if a test script sets `window.__ksSnap = true` before load, the camera skips its easing and the scene state is exposed as `window.__ks`. Normal visitors never set it.

## Hosting

Upload the `out/` folder to any static host. `public/_headers` sets security
headers on Netlify and Cloudflare Pages. On nginx, add the same headers:

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'" always;
add_header X-Content-Type-Options nosniff always;
add_header Referrer-Policy strict-origin-when-cross-origin always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
```

The site makes no third-party requests at runtime. Fonts are self-hosted at
build time, textures are generated in the browser, and sound is synthesized,
so there are no audio files.

## Structure

```
content/site.ts            all copy and links
app/                       page, blog posts, global styles
components/world/          3D set (camera rig, stage, monolith, installations, chapters, dust, beams)
components/hud/            loader, header, cursor, smooth scroll, scroll tracking
components/sections/       snap game, flat-view previews
lib/                       layout maths, texture drawing, audio, device detection
```
