# PinkRyno Studios

Static website for [pinkrynostudios.com](https://pinkrynostudios.com). GitHub Pages serves the files in this repository. There is no build step on Pages and no change to Pages settings. The pages are generated locally and committed.

The old browser build at `games/space-maze/` (about 52 MB) was removed on October 28, 2026, with Cassie's approval. Its URL, `/games/space-maze/`, now returns the 404 page. No generated page links any browser build (see [Add a new game](#add-a-new-game), step 7). The `Disallow: /games/space-maze/` rule is gone from `robots.txt`, so crawlers fetch the URL, see the 404, and drop it. `robots.txt` keeps only `Disallow: /games/tiny-trails-beta/` and the `Sitemap` line. `scripts/render-site.mjs` still treats `space-maze` as a reserved path and refuses to write under `games/space-maze/`, so a new game cannot reuse the old URL by accident. Do not edit `games/tiny-trails-beta/` or `CNAME` from the website work.

## Build the pages

```bash
node scripts/render-site.mjs              # normal build
node scripts/render-site.mjs --release    # store-launch build
```

- **Normal build** (no flag, or `--preview`, which means the same thing): renders every page. Anything that needs a studio field that is still `null` in `site.json` is left out cleanly. Today that is the legal name and mailing address on the privacy page.
- **`--release`**: use this for the build that goes with the App Store and Google Play launch. It refuses to run, exits with an error that lists the missing fields, and writes nothing until `studio.legalName`, `studio.address`, and `studio.supportEmail` are all set.
- **`--lastmod=YYYY-MM-DD`**: the date written to `sitemap.xml`. It defaults to the day you run the script.
- **`--site=FILE`** and **`--games=FILE`**: read the data from another copy of `site.json` or `games.json`, for example a copy in a temp folder with some art set to `null`, to preview a page without that art. The pages are still written into this repo, so run the plain build again afterwards.

The script writes the pages, `assets/css/themes.css` (each [game world](#game-worlds-themes)'s colours), and `sitemap.xml`. It overwrites the generated HTML and `themes.css`, so edit `games.json`, `site.json`, or the script, then run it again. Do not hand-edit the generated files. After a build it prints a warning that lists the [art slots](#art-slots-swapping-art) that are empty.

Before it writes anything, the script checks its own output. If any check fails, it stops with a list of problems and writes nothing:

- Every entry in the art maps (`site.json` `art`, each theme's `art` in `site.json` `themes`, and each game's `art` in `games.json`), and a game's `play_url` when it has one, is either `null` or points to a file that exists. This check runs in every mode, `--release` included.
- Every theme is complete and readable: known keys only, `#RRGGBB` colours, its decor kinds exist, its critters are cut to one frame (the same pixel height), and its `skyInk` and `skyInkSoft` reach 4.5:1 on every `sky` colour. A game may use only an enabled theme. See [Game worlds](#game-worlds-themes).
- `assets/css/site.css` loads only fonts. Pictures come from the art maps and render as markup.
- Every link, image, stylesheet, and share-image URL in the generated pages points to a local file, and uses an absolute path such as `/assets/...`. GitHub Pages serves `404.html` at any missing URL, at any depth, so a relative path would break there.
- Links that leave the site (email and app stores) carry `data-parent-gate`, so nothing loads from another site. No other URL to another site appears anywhere in a page; the one exception is the JSON-LD vocabulary name `https://schema.org`, an identifier that is never fetched.
- The privacy line (`site.json` `privacyLine`) appears exactly once, on the home page, and no page but `/privacy/` makes any other privacy or no-ads claim.
- Every `<use href="/assets/.../sprite.svg#id">` points to a `<symbol>` that exists in that sprite.
- No page has a `style` attribute or `<style>` block. The CSP (`style-src 'self'`) would block them, so styling goes in `assets/css/site.css`.
- No page's CSP allows `'unsafe-inline'`. The one inline script (Rosie's wave swap on the home page) runs because the script adds its `sha256` hash to `script-src`, computed from the text it writes. The build checks the hash against the final page, so it always matches.
- Rosie's animated wave files appear only in `data-wave-srcset`, never in a `src`, `srcset`, `<source>`, or preload, so they are never part of the first load. `data-wave-srcset` must mirror her still `srcset` 1:1 (the same widths in the same order), so the swap never lowers her resolution.
- No page contains TODO text, placeholders, or internal notes (for example "art director", "slot", "marked", or a "Pictures" section).

Commit the data files, any new images, and the regenerated files together.

## Look and feel: Sunny Storybook

The site reads like a warm picture book. The colours are tokens at the top of `assets/css/site.css`:

| Token | Colour | Used for |
| --- | --- | --- |
| `--cream` | `#FFF8EA` | Every page, with a faint paper speckle |
| `--butter` | `#FFEDB5` | The home game band, icon blobs, the parental gate |
| `--sun` | `#FFC93C` | The sun, sparkles, the "Coming soon" tag, FAQ toggles |
| `--coral` / `--coral-ink` | `#FF7F61` / `#C2412B` | Buttons (ink text on coral) / italic accent words |
| `--teal-soft` / `--teal-ink` | `#CDEFE6` / `#0D6F67` | Hills characters stand on / links |
| `--ink` / `--ink-soft` | `#3A2833` / `#66505C` | Text (12.9:1 and 6.9:1 on cream) |
| `--meadow` | `#0F5C56` | The footer's evening hills |

- **Type.** Fraunces (SOFT 100, WONK 1: a rounded storybook serif) for every heading, with its italic for accent words and taglines. Baloo 2 for buttons, menus, tags, signposts, and critter names. Nunito for reading.
- **Shapes.** No cards, panels, or boxed sections. Characters stand directly on the page, on soft hills, never framed. Sections meet with hand-drawn waves and hills (the home landscape's `ridge()` hills, `WORLD_HILLS`, `WAVE_DOWN`, `FOOTER_RISE`), icons sit on painted blobs, and lists are separated by dotted trails.
- **Motion.** Gentle and slow (see the sky notes under [Art slots](#art-slots-swapping-art)). `prefers-reduced-motion: reduce` stops all of it: Rosie keeps her still, the critters stand still, the stars stop twinkling, the shy friend rests in its peeking pose (pressed, it only peeks up a little, still), the home landscape's far layers scroll with the ground, and the camera jumps to a character instead of walking there.

The studio look is the same on every page: the cream header, the evening-meadow footer, About, Support, Privacy, the games index, and 404. A game page shares that chrome and carries its own world on top (below).

### The home page: one wide landscape

Under the headline, the home hero (`.home-world`) opens onto one wide, continuous landscape of rolling hills (`.land`, built by `homeLand` in `scripts/render-site.mjs`). It runs edge to edge, wider than the screen, with no frame, and it scrolls sideways: swipe or drag it on a phone, use a trackpad, or drag it with a mouse. Back to front: clouds, far hills, and near hills (each drifting slower than the ground: parallax), the butter ground with a dotted trail, flowers and grass, and everyone standing on the ground. Along the trail, left to right, with a meadow between each station (`--meadow`, about 30% of the screen width, so the scene stays wider than the screen):

- **Rosie** at the start, the studio's host (not a game character). She is the original approved Rosie (the Rosie AB set in `assets/mascot/`, the same files as on `main`): her still first, then her wave right after the page loads (see `rosie.animated`). Her sign leads to About.
- **One stop per game** in `games.json` (in `order`): **exactly one character per game** standing at the game's painted signpost. The signpost links to the game's page and carries the theme's emblem (a little Earth for Tiny Trails: Space) and an underline in its accent. The character is the game's `art.trail` picture (see [Game slots](#game-slots-gamesjson-art)); for Tiny Trails: Space it is **Astro**, the game's hero. The full explorer crew stays on the game's own page. A game without an `art.trail` gets its signpost alone.
- **One shy Easter-egg friend** at the far end (`site.json` `homePeeker`: `"giraffe"`, or `null` for none): a little giraffe half hidden behind a leafy bush, peeking over it, an inline SVG sticker in the explorers' style (`PEEK_GIRAFFE`). Now and then it ducks behind the bush and peeks up again. It has no name, no game, no date, and no promise. Pressing it only makes it wiggle while the bush rustles, and the live region says "Peekaboo!"; it never walks the camera, shows a sign, or links anywhere. Under reduced motion it skips the wiggle and peeks up a little, still.

Adding a game adds its stop (signpost and trail character), and the hills are drawn to the new length (`ridge()` makes the far, near, and ground hills from the stations and meadows, and the clouds and flowers repeat along it), so the landscape simply grows.

**Walking.** Rosie and each game's character are buttons. Tap or click one and the camera walks along the hills to it (`assets/js/hills.js`): an eased pan of about 1.05 to 1.8 s depending on the distance, with a gentle pull-back zoom (to 94%, never far enough to show an end of the strip) and the parallax layers drifting, so whatever is on the way passes by on screen. It lands on that character's stop, centred (or at the end of the strip), and the character hops. At a game's stop the signpost beside the character pops: it is the stop's link to the game page, and the next thing in the Tab order. At Rosie a sign rises on a post above her with her name and "Meet the studio" (About). Tapping another character walks on from there; a finger, a sideways wheel, or a mouse drag takes over at any time. A "Back to the start" button appears whenever the camera is away from the start and walks back. Before anyone moves, a small hint in its place says "Tap a friend to walk over and say hi."

**Keyboard.** One character at a time is in the Tab order (roving focus): Rosie, each game's character, then the shy friend. The arrow keys move focus to the previous or next one, and the camera glides only if it is off screen. End moves to the last (the shy friend). Enter or Space walks to the focused character (on the shy friend, it wiggles); Tab then reaches the stop's signpost, or Rosie's sign. Escape or Home walks back to the start and puts focus on Rosie. Every character shows a focus ring.

**Screen readers.** Each button's text names the character and its game ("Walk to Astro, from Tiny Trails: Space"); the shy friend's says "Say peekaboo to the shy friend peeking out from behind the bush". The pictures inside are decorative. On arrival a polite live region says where the camera is ("You walked to Astro, at the Tiny Trails: Space stop."), "Back at the start of the trail." on the way back, and "Peekaboo! …" when the shy friend is pressed. The DOM order is the trail's order. Under the landscape, "Stops on the trail" is a plain list of links to every game page, which works with or without JavaScript.

**Reduced motion.** Under `prefers-reduced-motion: reduce` every move is an instant jump: no pan, no zoom, no parallax, no hop, no sign animation, and the shy friend only peeks up, still.

**Without JavaScript** the character buttons (and the shy friend) stay `disabled` (so nothing pretends to work), the Back button and hint stay hidden, the landscape still scrolls (touch, trackpad, wheel, or the arrow keys once it has focus; its scrollbar shows), and the signposts in it and the plain list under it work as ordinary links. Phones get native horizontal scroll with gentle snapping to each spot (`scroll-snap-type: x proximity`), and the page itself never scrolls sideways.

**How it is built.** The scroller (`.land-scroller`) is a size container; the camera (`.land-camera`) holds the layers and the spots and clips them. The parallax is a scroll-driven animation (`animation-timeline: scroll(inline)`), so it runs on the compositor and follows touch scrolling exactly; where a browser lacks those animations, `hills.js` sets the same transforms on scroll. During a walk `hills.js` sets the scroll position every frame (snapping is paused) and scales the camera from the middle of the screen. Styles that change at run time go through the CSSOM, which the CSP (`style-src 'self'`) allows; the HTML still has no `style` attribute. Spot widths and heights are custom properties on `.land` (`--crew-h` for the game characters, `--rosie-h`, `--feet`, `--land-h`, `--meadow`) and on each `.spot` (`--spot-w`, `--spot-h`), set per screen size in `site.css`.

**The one privacy line** sits under "For grown-ups" (see [the privacy line](#studio-details-and-the-privacy-line)). The "Meet Rosie" section below shows her head beside the text.

`site.css` styles every generated page, including each game page, so a change to shared classes (`.world-*`, `.feature-*`, `.plays`, `.split`, the header, footer, and gate) shows on all of them.

## Game worlds (themes)

The studio makes many kinds of games, so each game's page can carry its own world while the site stays Sunny Storybook. A world is one entry in `site.json` `themes`, and a game picks it with `"theme": "<id>"` in `games.json`. Adding a world never means writing CSS.

A themed game page opens on its **world band**: the theme's sky (night to dusk for Space) with its decor (twinkling stars, little planets), the breadcrumb, title, and tagline on the left, the game's standing cutout (`games.json` `art.stand`) on the right (above the title on tablets and phones), the theme's two hills, and the theme's critters standing in a row on the cream page that rises in front, each with its name. Below that, the page is the shared storybook (summary, How it plays, What's free, Questions). The same theme gives the game's home stop its emblem and accent, and gives its games index row its hill colour; the game's one character on the home trail is its `games.json` `art.trail`. A game without a theme gets the plain storybook title block, with its `art.hero` scene beside the title.

### What a theme defines

| Key | Meaning |
| --- | --- |
| `enabled` | `true` (the default) or `false`. A disabled theme is an example or a draft: the build checks it but writes it into `themes.css` only as a comment, and no game may use it |
| `note` | Optional text for people editing `site.json`. Never shown on a page |
| `sky` | 2–4 `#RRGGBB` colours, top of the band down to where the hills begin. The title, tagline, and breadcrumb sit on these, so `skyInk` and `skyInkSoft` must reach 4.5:1 on every one (the build checks) |
| `horizon` | 1–3 colours for the glow low on the sky, behind the hills and critters, where no text sits (dusk for Space) |
| `skyInk`, `skyInkSoft` | Text colours on the sky: the title and breadcrumb, then the tagline and breadcrumb link |
| `hills` | `{ "far": "#…", "near": "#…" }`, the band's two hills |
| `ground` | The soft hill colour under a character on the cream pages (the games index row) |
| `accent` | The painted smile under the game's title, and the underline on its home signpost. A game's own `accent` in `games.json`, if set, overrides it |
| `emblem` | `null` or a key of the theme's `art.decor`: the little picture stuck on the game's home signpost |
| `crewTitle` | The critters list's heading on the game page (read by screen readers), like "Meet the explorers" |
| `decor` | Up to 10 sky pieces for the world band, each `[kind, depth]` (a site star or doodle kind) or `[kind, depth, width]` (a key of the theme's `art.decor`, drawn `width` CSS px wide). Depth is `far`, `mid`, or `near`. Pieces go in the band's ten places, `.wd1` to `.wd10` in `site.css`, which are the same for every theme and stay clear of the text and the cutout at every width. 7 and 8 sit low on the horizon, behind the hills (Space's setting Sun is 7) |
| `art.decor` | The theme's own sky pictures, keyed by name: `{ "src", "src2x" }` transparent WebP or PNG, decorative |
| `art.critters` | The characters who live in the world, in order, shown on the game page: `{ "name", "src", "src2x", "alt" }`. All cut to one frame (the same pixel height), so drawn at one CSS height they keep their sizes relative to each other. `name` shows under each on the game page. `"home": false` keeps one off the home hills (Space's mystery explorer) |

`scripts/render-site.mjs` writes each enabled theme into `assets/css/themes.css` as custom properties scoped to its id, for example `[data-game-theme="space"] { --accent; --world-sky; --world-night; --world-ink; --world-ink-soft; --world-hill-far; --world-hill-near; --world-glow; --world-ground }`. Pages put `data-game-theme="<id>"` on the game page, its home stop, its home game band, and its games index row, and `site.css` draws every world from those properties. `--world-sky` is one gradient: the `sky` colours down to `--world-glow-h` above the band's foot (set per screen size in `site.css`), then the `horizon` glow.

### Add a world for a new game (a zoo, the ocean, ...)

1. Copy the disabled `ocean` example in `site.json` `themes` (or the `space` entry) to a new id, like `zoo`. Remove `note`, and set `enabled` to `true` once its art is in.
2. Pick the colours. Keep the `sky` colours deep enough for cream text (the build tells you the ratio if one is too light; move a light colour to `horizon`).
3. Put the world's pictures in `assets/games/<game-id>/`: its critters (cut to one shared frame, transparent, with the cream sticker edge) and any sky decor. List them in the theme's `art`. Set `emblem` to one decor key, or `null`.
4. Fill `decor` with up to 10 pieces, then look at the game page at 1440 px and 390 px.
5. In the game's `games.json` entry, set `"theme": "zoo"`, add its `art.stand` cutout if it has one, and pick its one home trail character in `art.trail` (usually one of its critters, cut to the same frame as Astro). Run `node scripts/render-site.mjs`. The game gets its world band, its home stop (signpost and trail character), and its themed games index row.

The disabled example, as it is in `site.json` (no game uses it, so no page shows it, and `themes.css` holds it only as a comment):

```json
"ocean": {
  "enabled": false,
  "note": "Example only: no game uses it and no page shows it. ...",
  "sky": ["#0E4A6B", "#135A7A", "#1A6782"],
  "horizon": ["#5FBFC9", "#A9E5E0", "#E2F7EF"],
  "skyInk": "#FFF8EA",
  "skyInkSoft": "#FFE7A8",
  "hills": { "far": "#3E9DAA", "near": "#1F7A88" },
  "ground": "#D3F1EE",
  "accent": "#2BB3A3",
  "emblem": null,
  "crewTitle": "Meet the sea friends",
  "decor": [["dot-lg-glow", "mid"], ["dot-md", "far"], ["dot-sm", "far"], ["cloud-sm", "far"], ["dot-md", "mid"]],
  "art": { "decor": {}, "critters": [] }
}
```

### The Tiny Trails: Space world

- **Sky** `#1E1745` → `#2C2160` → `#43357F` → `#6A4F98` (night to evening; the cream title is 6.2:1 or more on each, the butter tagline 5.4:1 or more), **horizon** `#C9809F` → `#F4AE9C` → `#FFD6A8` (dusk), **hills** `#8A6CB0` / `#5B4790`, **ground** `#E6DEF8`, **accent** `#8B7CFF`.
- **Decor:** sparkles and dots from `art.stars` that twinkle in place, the game's Moon planet high in the sky, and its Sun setting behind the far hill. The cutout (`art.stand`, from TT-HERO) brings Astro on his trail with his own Earth, Saturn, and moon.
- **Critters:** the seven explorers in the game's order (Astro, Zog, Zippy, Rover, Bolt, Comet, Luna), then the mystery explorer, shown only as the game shows it before the reveal: Ziggy's silhouette with its question mark, named "Mystery". The home trail shows only Astro (`games.json` `art.trail`). Ziggy's own art is not on the site, so the surprise stays a surprise.
- **Where the art comes from.** Every explorer and planet file was made by `docs/site-redesign/tools/stickers.py` from the game's approved masters in `tt-characters/packs/space/source/` (`characters/<id>_idle.png`, `characters/ziggy_silhouette.png`, `worlds/{earth,moon,sun}/planet.png`), read only. Each keeps every painted pixel. The script adds a cream (`#FFF8EA`) die-cut edge outside the silhouette (1.3% of the canvas height, 2.1% for planets), like the edge on TT-HERO, so the plum outline still reads on the night sky and the hills; the edge stays outside the outline, so helmet glass stays see-through. Ziggy's soft glow is trimmed at the edge. Explorers share one frame (the canvas from its top to 96% of its height, because the game draws every explorer canvas at one size with the feet at about 94%), exported at 180 and 360 px tall (`assets/games/tiny-trails-space/explorers/<id>-180.webp`, `-360.webp`, 6–26 KB each). Planets are square at 120 and 240 px (`planets/<world>-120.webp`, `-240.webp`). Mars is left out: its art is still pending approval.

## Studio details and the privacy line

`site.json` holds the studio details:

```json
"studio": { "legalName": null, "address": null, "supportEmail": "support@pinkrynostudios.com" }
```

- `supportEmail` is the only place the support address lives. It appears in the footer, once on the support page, in the privacy policy's Contact section, and in the Organization structured data. Every email link goes through the parental gate. If it is `null`, those spots are left out.
- `legalName` and `address` appear in the privacy policy under "Who we are" when set. Fill them in before the store launch, then run `--release`.

`privacyLine` ("No ads, no tracking, just calm play.") is the site's one short, friendly line about privacy. It appears exactly once, on the home page, under "For grown-ups", followed by a "Privacy policy" link. It is not in the footer or on any other page, and no page carries privacy badges or jokes. The full details live only on `/privacy/`. The footer keeps a plain "Privacy" link. Keep privacy and no-ads claims out of `games.json`: the script stops with an error if it finds them there, and it stops if any generated page other than `/privacy/` makes such a claim outside the home page's one line.

## Art slots: swapping art

Every picture on the site comes from an art map, and nothing else in the site build names an image file:

- **`site.json` → `art`**: site-wide art (Rosie, her small head, her 404 picture, favicons, the logo, the default share image, the About scene, stars, doodles, and icons).
- **`site.json` → each theme's `art`**: that world's critters and sky decor (see [Game worlds](#game-worlds-themes)).
- **`games.json` → each game's `art`**: that game's hero art, standing cutout, games index card, icon, share image, and screenshots.

`scripts/render-site.mjs` reads only these maps, and `site.css` loads only fonts. Swapping art never means editing code or CSS. The home trail's shy friend (behind its bush) and the hills are drawn as inline SVG shapes in the script, like the waves. `site.json` `mascot` holds only Rosie's text: `name` (used in most sentences), `fullName` (the About introduction), `pronouns`, and `species`.

**Approved art.** The Tiny Trails key art with Astro (TT-HERO) is `assets/games/tiny-trails-space/astro-hero.webp` (2400×1350) and `astro-hero-1200.webp` (1200×675), copied as delivered, in the game's `art.hero`. The Tiny Trails world band and the games index stand Astro directly on the page with `astro-stand.webp` (1128×1194) and `astro-stand-564.webp` (564×597), the game's `art.stand`: a cutout of Astro, his trail, and the planets from the right half of `astro-hero.webp`. Only the navy sky and its violet glow were made transparent (edge pixels un-mixed from the sky colour, so no dark fringe shows on cream), and the small pale background stars were dropped because they vanish on cream. Every other pixel is the approved art. The share cards are in `assets/og/`: `og-tiny-trails.jpg` (OG-TINY-TRAILS, final), re-encoded from the delivered 1200×630 PNG as baseline JPEG quality 87 (116 KB, down from 197 KB, and visually identical), and `og-home.jpg` (OG-HOME, with the Rosie AB Rosie waving beside Astro), re-encoded from the delivered 1200×630 PNG (214 KB) as progressive JPEG quality 85 with 4:2:0 chroma (113,050 bytes; no quality from 85 to 92 reached 100 KB, and this one keeps the wordmark and outlines crisp).

**Rosie art.** Every Rosie file is the final approved **Rosie AB set**, copied as delivered from the art handoff folder (`art-for-site/rosie/`): the wave and its stills (`assets/mascot/rosie-wave-386*.webp`, `rosie-wave-260*.webp`), the full-body Rosie on About (`rosie-full-512.webp`, `rosie-full-1024.webp`), the puzzled 404 pose (`rosie-puzzled-512.webp`, `rosie-puzzled-1024.webp`), the head set in `assets/mascot/head/` (the small heads, the PNG favicons, the apple-touch icon, and the logo), and `/favicon.ico` at the site root. The original Rosie files that are also on `main` were removed from the `site-redesign` branch as unused. They remain on `main` until the branch is merged. The icons and stars are the current art and will be redone in the new sticker style.

### Swap a picture

1. Export the new files at the sizes in the tables below and drop them in `assets/` (for example `assets/mascot/` for Rosie, `assets/icons/`, `assets/twinkle/`, `assets/og/`, or `assets/games/<id>/` for a game). Use new file names. Leave the old files where they are until the new ones are live.
2. Point the slot's entry at the new files: `site.json` `art` for site-wide art, or the game's `art` in `games.json`. Update `alt` when the picture changes.
3. Run `node scripts/render-site.mjs`. The build checks every file and lists the slots that are still empty.
4. Look at the pages, then commit the new files, the JSON, and the regenerated pages together.

Rules the build enforces:

- **`null` (or a missing key) means the slot is empty.** Its element or section is left out completely, with no placeholder, no empty box, and no gap. The build lists every empty slot in a warning.
- **A slot that is set must point to a real file**, in every mode, or the build stops and writes nothing. Paths start with `/`, like `/assets/mascot/rosie-new.webp`.
- `width` and `height` are optional. When they are set, they must match the file, and the error message shows the real size. `src2x` must be twice the size of `src`.
- `alt` is required wherever the picture means something (Rosie, game hero, a game's `stand`, a theme's critters, screenshots, share images, About scene). Heads, icons, stars, doodles, theme decor, cards, and game icons are decorative, and so are the pictures inside the home trail's buttons (each button's text names its character, so `art.trail` needs only a `name`) and a `stand` in the games index row (the title beside it names the game).
- `srcSmall` on a game's `art.hero` or `art.stand` must be a smaller copy of `src` with the same shape. For a hero scene, phones always get `srcSmall` and wider screens choose between the two by size (a 1x desktop gets `srcSmall`, a 2x one gets `src`). For a standing cutout, every screen chooses by drawn width and density.
- Unknown keys stop the build, so a typo like `srcsmall` can't empty a slot without anyone noticing.
- `art.retired` lists files that stay in the repo but no entry may use. Today that is the off-model `tt-hero-astro-3` art (`assets/games/tiny-trails-space/hero.webp` and its source PNG).

### Site-wide slots (`site.json` `art`)

Display sizes are CSS pixels.

| Slot | Shows on | Display size | Deliver | Current file |
| --- | --- | --- | --- | --- |
| `rosie.animated` | The home landscape: Rosie stands at the start of the trail, as her character button (the button's text names her, so her picture's alt is empty there). The page loads only the stills. The wave swaps in once the page has loaded, and never under reduced motion or without JavaScript | 220 px tall (200 from 961 to 1199 px, 172 on tablets, 140 on phones), about 170 px wide (108 on phones). Keep in step with `HOME_ROSIE_HEIGHT` and `--rosie-h`. The stills are picked by screen density: 1x screens get `stillSmall`, 2x desktops and 2x/3x phones get `still`. The wave always matches the still on screen: `srcSmall` where the browser chose `stillSmall`, `src` where it chose `still` | Animated WebP `src` plus a still WebP `still` of exactly the same pixel size, at least 220 px tall. Optional smaller pair: `srcSmall` + `stillSmall`, also exactly the same size as each other, a smaller copy with the same shape, at least 140 px tall (the build checks both heights, so Rosie is never drawn larger than her file at 1x). Each wave and its still have the same pose framing, and the still is the wave's first frame. `width`/`height` and `widthSmall`/`heightSmall` are optional and checked. `alt`. Each wave file at most about 100 KB (the build warns above 102,400 bytes), ideally about 60 KB or less for `srcSmall`: it loads right after the home page loads. The full spec is in [PLAN.md's Rosie art handoff](docs/site-redesign/PLAN.md#rosie-art-handoff) | Rosie AB: `assets/mascot/rosie-wave-386.webp` + `-386-still.webp` (386×500), `rosie-wave-260.webp` + `-260-still.webp` (260×337). The waves are 89,074 and 60,158 bytes, within budget |
| `rosie.static` | About (340 px wide, 240 on phones), standing on a little hill with her doodles. Also the home landscape (220 px tall, 140 on phones) when `animated` is empty | At least 300 px wide and 300 px tall | Transparent WebP or PNG `src` at 1x, optional `src2x` at 2x, `alt` | Rosie AB: `assets/mascot/rosie-full-512.webp` (512×512), `src2x` `rosie-full-1024.webp` |
| `rosie.lost` | The 404 page, above "This page floated off" | 240 px wide (56% of the screen on phones) | Transparent WebP or PNG `src` at 1x, optional `src2x`, `alt` | Rosie AB puzzled pose: `assets/mascot/rosie-puzzled-512.webp` (512×512), `src2x` `rosie-puzzled-1024.webp`, alt "Rosie Ryno looking puzzled" |
| `rosie.head` | Header 48 px (44 on phones), footer 64 px, support title 88 px (64 on phones). Also the home "Meet Rosie" section (128 px, 104 on phones) | 44–128 px square | Square WebP or PNG files keyed by pixel size: `64`, `128`, `256`. Each spot loads only the files that cover 1x and 2x | Rosie AB: `assets/mascot/head/rosie-head-64.webp`, `-128.webp`, `-256.webp` |
| `faviconIco` | Browser tab icon, and browsers that ask for `/favicon.ico` on their own | 16, 32, and 48 px | ICO with at least the 16, 32, and 48 px images. Its `<link rel="icon" sizes>` lists every size in the file | Rosie AB: `/favicon.ico` at the site root |
| `favicon32`, `favicon48` | Browser tab icon | 32 and 48 px | PNG, exactly 32×32 and 48×48 | Rosie AB: `assets/mascot/head/favicon-32.png`, `favicon-48.png` |
| `appleTouch` | Home-screen icon on phones | 180 px | PNG, exactly 180×180 | Rosie AB: `assets/mascot/head/apple-touch-icon-180.png` |
| `logo` | Organization `logo` in the home page's structured data (not shown on the page) | n/a | PNG, JPEG, or WebP, at least 112×112 | Rosie AB: `assets/mascot/head/rosie-head-256.png` |
| `og.default` | Share image (`og:image`, `twitter:image`) for every page without its own | 1200×630 | PNG or JPEG, `alt` (also used for `og:image:alt` and `twitter:image:alt`). When empty, pages have no image tags | `assets/og/og-home.jpg` (OG-HOME, with the Rosie AB Rosie) |
| `aboutScene` | Full-width picture below the About text | Up to 1120 px wide | WebP, PNG, or JPEG `src` (for example 1120×630), optional `src2x`, `alt` | Empty (ABOUT-SCENE pending) |
| `stars` | Sparkles in the page skies (home hero, home game band, around Rosie on About, around a standing cutout on the games index, page tops, 404, and a world band's sky, where they twinkle) and the fireflies over the footer hills | 6–78 px, set per kind in `STAR_SIZES` | One entry per star kind: `"/sprite.svg#symbol-id"` or a plain SVG, WebP, or PNG file | `assets/twinkle/twinkle-sprite.svg` (TWINKLE-SET, recoloured to sunshine with the warm ink outline) |
| `doodles` | Storybook doodles in the same skies and along the home landscape: `cloud`, `cloud-sm`, `sun`, `heart`, `flower`, `tuft` (grass), `trail` (the dotted path), and `bird` (decorative) | Drawn at the sizes in `DOODLE_SIZES` (site.css may scale one, never stretch it) | One entry per kind: `"/sprite.svg#symbol-id"` or a plain SVG, WebP, or PNG file, drawn at the shape in `DOODLE_SIZES` | `assets/doodles/doodles-sprite.svg` |
| `icons` | Sticker icons beside the home "For grown-ups" facts (`gift`, `key`, `hand`) and the game page lines (`trace`, `planet`, `helmet`, `replay`, `gift`, `key`) | 52 px on a 64 px painted blob (46 px on 56 px on phones) | One entry per name: `"/sprite.svg#symbol-id"` or a plain SVG file (or WebP/PNG at 112 px or more) | `assets/icons/icons-sprite.svg` (ICON-SET) |

Rosie stands at the start of the home landscape: `rosie.animated` if it is set (its still first, the wave right after the page loads), else `rosie.static`, else nothing, and the landscape then starts at the first game stop. The "Meet Rosie" section below shows her head (`rosie.head`) beside its heading, line, and link, or the text alone when the head is empty. She stays on About (`rosie.static`), Support (`rosie.head`), and 404 (`rosie.lost`). An empty `rosie.lost` leaves the 404 page text only. An empty `rosie.head` removes the small heads from the header, footer, support title, and Meet Rosie, and the text closes up. Every page links the favicons in this order: `/favicon.ico` (`sizes="16x16 32x32 48x48"`), the 32 and 48 px PNGs, then the 180 px apple-touch icon. Keep `/favicon.ico` at the site root even if `faviconIco` is emptied, because browsers ask for that path on their own.

On the home page, Rosie's `<img>` holds only her stills (`src`, plus a `srcset` of `stillSmall` and `still`), with her width and height. That is the whole picture without JavaScript and under reduced motion. The wave files sit only in `data-wave-srcset`, which mirrors the still `srcset` 1:1: the same widths in the same order, each wave in its own still's place, under the same `sizes`. Rosie's still is the hero's largest picture, so it loads first (`fetchpriority="high"`). A small inline script (`ROSIE_WAVE_SCRIPT` in `scripts/render-site.mjs`) waits for the page's `load` event, then watches Rosie with an `IntersectionObserver`. The first time she comes within 200 px of the screen (at once, since she stands in the hero), it stops watching and, once the still has loaded, finds the still the browser chose (`img.currentSrc`) in the still `srcset` and sets `srcset` to the wave at the same position. So the wave is always the same width as the still on screen, at every screen density, and never a smaller file. It does nothing under `prefers-reduced-motion: reduce` or without `IntersectionObserver`, never swaps if reduced motion turns on later, and puts the still back if it turns on after the swap. The script is emitted only when `rosie.animated` is set, without its indentation, because with `assets/js/site.js` it counts toward the 5 KB JS budget. The build stops if a wave and its still differ in pixel size, if `data-wave-srcset` does not mirror the still `srcset`, or if one wave or still path ends with another (the script matches `img.currentSrc` by its end). It warns, and still builds, for each wave file over 100 KB (102,400 bytes). The Rosie AB waves are 60,158 bytes (260 px) and 89,074 bytes (386 px), so the build does not warn.

A sprite entry draws the symbol with `<svg><use href="/assets/icons/icons-sprite.svg#icon-gift"/></svg>`, so a sprite is one request for the whole site. Don't inline a sprite inside a `display: none` element, because some browsers then drop the glow filters. The build checks that the symbol exists in the sprite.

The skies are lists of `[kind, depth]` in `scripts/render-site.mjs`, where a kind is a star (`art.stars`) or a doodle (`art.doodles`): `HERO_SKY` (the home sky around the headline, `.hs1`, `.hs2`, ...; the clouds, flowers, and grass of the home landscape are made by `homeLand` and spaced along it by `site.css`), `BAND_SKY` (home game band, `.fb…`), `ROSIE_SKY` (around Rosie on About, `.ab…`), `ROW_SKY` (around a standing cutout on the games index, `.gr…`), `TOP_SKY` (page tops, `.ts…`), `LOST_SKY` (404, `.ls…`), and `FOOTER_STARS` (`.f…`). A theme's `decor` is the world band's sky (`.wd1` to `.wd10`, see [Game worlds](#game-worlds-themes)). `site.css` positions each piece by its class. The CSP forbids `style` attributes, so positions can't go in the HTML. Every piece stays clear of the text and the characters at every width, over its whole motion. The corner sun needs 1400 px; narrower screens move it down. Stars drift out and back over 60–120 s (in a world band they twinkle in place instead), clouds drift, the sun rocks, hearts bob, flowers and grass sway, birds glide, critters bob gently, a world's planets float, the home landscape's clouds and hills drift slower than its ground as it scrolls, and the shy friend ducks behind its bush and peeks back up. All of it stops under reduced motion. An empty star or doodle kind drops those pieces and leaves the rest in place.


The Rosie files come from the art handoff folder, `art-for-site/rosie/`. Its README documents the wave markup, the srcset pairs (the 260 pair for 1x screens, the 386 pair for 2x), and the reduced-motion still. The script that re-exported the temporary wave was removed when the final wave arrived.

### Game slots (`games.json` `art`)

Each entry is `null` or an object like `{ "src": "/assets/games/<id>/hero.webp", "alt": "..." }`. `screenshots` is a list of those objects.

| Slot | Shows on | Display size | Deliver |
| --- | --- | --- | --- |
| `hero` | The game's key art scene. On a game page without a theme it sits beside the title in a soft round crop, and it is the games index row's picture (a soft round crop around its right side) when the game has no `card` or `stand`. A themed game page shows its `stand` instead | Beside the title: up to 460 px wide. Games index: half the row | A wide WebP, PNG, or JPEG `src` (2400×1350, 16:9) plus `srcSmall` (the same picture, 1200 wide), `alt`. Put the subject on the right |
| `stand` | A transparent cutout of the key art, standing on the page: on the right of the game's world band (above the title up to 960 px), where it is the page's largest picture and loads first, and on its own little hill in the theme's `ground` colour in the games index row when the game has no `card`. Decorative in the row | World band: 500 px wide (440 from 961 to 1199 px, 420 up to 960 px, 78vw on phones). Games index: 440 px (78vw on phones). Keep in step with `WORLD_STAND_SIZES` and `ROW_STAND_SIZES` | A transparent WebP or PNG cutout, `src` at least 1000 px wide plus `srcSmall`, a half-size copy with the same shape, `alt`. Keep the top corners light, because sparkles sit near them |
| `trail` | The game's **one character on the home trail**, standing at the game's signpost; a button ("Walk to Astro, from Tiny Trails: Space") that walks the camera to the game's stop. Every game gets exactly one, so a zoo or ocean game adds its one character the same way. Without it, the stop is the signpost alone | `--crew-h` tall: 150 px (140 from 961 to 1199 px, 124 on tablets, 100 on phones) | `{ "name", "src", "src2x" }`: a transparent WebP or PNG cutout, `src` at 1x and `src2x` at 2x (at least 360 px tall), cut to the same frame as every other game's trail character (the build checks they are all the same pixel height), feet at the bottom edge. `name` is required (the button says "Walk to <name>"); `alt` is optional, because the button's text names it. Tiny Trails: Space uses Astro's explorer sticker, `explorers/astro-180.webp` and `astro-360.webp` |
| `card` | Games index row picture | Half the row, up to 536 px wide | WebP, PNG, or JPEG, 1280×800 (16:10). Decorative |
| `icon` | Above the game title in the home game section, on the game page, and in the games index row | 72 px | Square WebP or PNG, `src` 72×72 and `src2x` 144×144. Decorative |
| `og` | Share image for the game page, and for the games index while it lists only this game | 1200×630 | PNG or JPEG, `alt`. Without it, the page uses `og.default` |
| `screenshots` | "A look inside" strip on the game page. It appears only when the list has at least one picture | 400 px wide each | WebP, PNG, or JPEG, 1200×750 (16:10), `alt` each |

Tiny Trails: Space has `hero` (TT-HERO, Astro design #2), `stand` (`astro-stand.webp` and `astro-stand-564.webp`, cut out of TT-HERO), `trail` (Astro, its home trail character), and `og` (`assets/og/og-tiny-trails.jpg`, OG-TINY-TRAILS). Its explorers and planets are its theme's art (see [Game worlds](#game-worlds-themes)). `card`, `icon`, and `screenshots` are empty: TT-CARD and the sticker build's screenshots are pending.

## Add a new game

Adding a game is one entry in [`games.json`](games.json), plus its images. You do not redesign the pages.

1. Copy the Tiny Trails: Space object in `games.json`.
2. Set a new `id` (lowercase letters, numbers, and hyphens). `page` must be `/games/<id>/`. `short_title` is the name on the home hero button ("Play Tiny Trails", shown only while the game has a linked browser build: `play_enabled` is `true` and `play_url` is set).
3. Set `status` to `live`, `coming-soon`, or `hidden`.
   - `live` and `coming-soon` get a page, a row on the games index, and a sitemap entry.
   - `hidden` is left out of the site and the sitemap.
4. Write the copy for parents: `tagline`, `summary`, `description` (the meta description), `ages` (like `3–6`), `free_content`, `unlock`, `trial`, and `web_note`. `price` is the one-time unlock price, like `$0.99`, or `null`.
5. `highlights` are the "How it plays" lines. Each one has `text` and an `icon`: `trace`, `planet`, `helmet`, `replay`, `gift`, `key`, or `hand` (the names in `site.json` `art.icons`). An icon whose entry is empty is left out and the text stays.
6. Leave `stores.ios` and `stores.android` as `null` until the real listing exists. Use a plain `https://` URL with no tracking parameters. The store buttons stay off the page until then. A live game with no store link and no browser build shows a peach "Coming soon" tag and the line "Coming soon to phones and tablets."
7. **Browser build.** The site links no browser build today. Tiny Trails: Space has `play_enabled: false` and no `play_url` or `play_label`, so no page shows a play button, a size note, or other browser-play wording. The old build in `games/space-maze/` was removed on October 28, 2026, with Cassie's approval, and its URL now returns the 404 page. A new game build gets its own `games.json` entry and `play_url` later, when it is ready.
   - `play_url` is the browser build's page on this site, such as `/games/<folder>/`. It must exist, and it cannot point to `/games/tiny-trails-beta/`. Leave it out (or `null`) when there is no browser build. **It is the single setting for every play button.**
   - `play_enabled` must be `true`, `false`, or left out (which counts as `false`); the build stops on anything else. The play button renders only when `play_enabled` is `true` and `play_url` is set. A game with no `play_url`, or with `play_enabled: false`, renders no play button and no size note, and the build runs normally. `play_enabled: true` without a `play_url` stops the build with an error.
   - `play_label` is the button text. It is optional and defaults to "Play in browser".
   - `play_size_note` (for example `about 24 MB, best on Wi-Fi`) shows under the play button on the game page and in the support page's "Playing in the browser" answer. `web_note` shows under "What's free" on the game page and in the support page's unlock answer. Both show only while the play button does.
   - While there is no play button, everything else that talks about playing in the browser is left out too: the home hero button reads "See Tiny Trails: Space" instead of "Play Tiny Trails", the game page's "Questions?" line skips "Playing in the browser", and the support page's "Playing in the browser" question and the `Web Browser` platform in the structured data are hidden.
8. Fill in the game's `art` map (`hero`, `stand`, `trail`, `card`, `icon`, `og`, `screenshots`) with files under `assets/games/<id>/`. Each entry carries its own `alt`, like `"hero": { "src": "/assets/games/<id>/hero.webp", "alt": "..." }`. Every picture is optional: leave the entry `null` (or `screenshots` empty) and that picture is left out, with no placeholder. A path that is set must point to a real file, or the build stops. The slots, sizes, and formats are in [Game slots](#game-slots-gamesjson-art). `assets/games/tiny-trails-space/hero.webp` and its source `tt-hero-astro-3.png` are off-model and listed in `site.json` `art.retired`, so the build refuses them.
9. Give the game its world: set `"theme": "<id>"` to a theme in `site.json` `themes`, adding one if the world is new (see [Add a world](#add-a-world-for-a-new-game-a-zoo-the-ocean-)). The theme brings the accent colour (the little painted smile under the title), the sky band, the critters, and the home stop's emblem. A game without a theme gets the plain storybook page, the coral accent, and a signpost alone on the home hills; an optional `accent` (`#RRGGBB`) in the game's entry overrides either.
10. Run `node scripts/render-site.mjs`, then commit `games.json`, `site.json`, the new images, and the generated files (`games/<id>/index.html`, the home page with its new stop and critters on the landscape, the games index, `assets/css/themes.css`, and `sitemap.xml`).

`/games/tiny-trails-beta/` is staging. It is not linked, it is omitted from `sitemap.xml`, and `robots.txt` disallows it. Do not add it to `games.json`.

## Privacy

The site does not use analytics, cookies, or third-party fonts. Fraunces, Baloo 2, and Nunito are self-hosted in `assets/fonts/` under the SIL Open Font License. Links that leave the site (email, and store links once they exist) go through a parental gate in `assets/js/site.js`. The menu works without JavaScript. The home page also loads `assets/js/hills.js` (the landscape walk; it fetches nothing and stores nothing) and the inline Rosie wave swap, allowed by its hash in the CSP. JavaScript size: `site.js` 4,374 bytes on every page; the home page adds the 740-byte inline wave swap and `hills.js` (9,170 bytes, 3,059 gzipped). The old 5 KB budget covered the menu and gate only; the landscape walk is the home page's one addition to it.

The privacy policy covers this website only. No game is playable on the site today; every game is coming soon to phones and tablets, and the policy must be updated before any game launches as an app. The explanation of device storage (a game that runs in the browser saves progress on the device, in the browser's storage, and nothing is sent anywhere) appears once, in the policy's "Cookies and device storage" section. The support page's "Deleting data" answer gives only the steps and links to the policy. The no-ads and no-tracking statement appears once in the policy body, in "Ads, tracking, and SDKs", plus the home page's one `privacyLine`. When you change the policy text in `scripts/render-site.mjs`, update `POLICY_EFFECTIVE` at the top of the script so the date on the page changes too.
