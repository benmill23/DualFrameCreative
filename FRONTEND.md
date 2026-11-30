# Frontend context

This file holds the UI patterns for this project.

## Stack

- Six static HTML pages in the root: `index.html`, `work.html`, `services.html`, `about.html`, `testimonials.html`, `contact.html`. Vercel serves them as static files. There is no build step and no framework.
- One shared stylesheet: `site.css`. One shared script: `site.js`, loaded with `defer`.
- One font: Archivo from Google Fonts (weight 400–900, width 62–125%). Headings use width 112%.
- Short posters: `shorts/<youtube-id>.jpg`, 540x960 copies of the YouTube Shorts thumbnails. `shorts/sm/<youtube-id>.jpg` are 270x480 copies for the home hero feed.
- Brand logos: `brands/<name>.jpg`, cut from `sponsors.png`. Each logo sits on its own dark ground (`--logo-bg`) and uses `mix-blend-mode: lighten`.
- Share card: `share/sharecard.mp4` (1920x1008, 8 s seamless loop of the light field with the home hero text) and `share/sharecard.jpg` (1200x630 still). No page links to them yet.
- No component library and no dependencies.

## Component conventions

- Each page repeats the same header, phone menu, footer, and player dialog markup. When you change one of them, change it on all six pages.
- Each page keeps its own `<head>`: title, meta, Open Graph, canonical, and JSON-LD. Do not remove these when you edit a page.
- Tokens live in `:root` at the top of `site.css`. Use the tokens, not new hex values.
- Colour blocks use `.on-purple`, `.on-black`, `.on-green`, `.on-lilac`, `.bg-paper`, `.bg-lilac`, `.bg-black`. On the dark theme they are tints of glass, not solid fills. `.dots` now draws nothing.
- Do not put colour tokens in inline `style` attributes. Use a class in `site.css`.
- Every script feature works without the script: a clip is a plain link to YouTube, and the form posts to formsubmit.

## State management

- There is no state library. `site.js` holds five small parts: the phone menu, the clip player dialog, the form confirmation, the light field, and the motion layer.
- The motion layer runs only when `prefers-reduced-motion` is not set. It adds `.motion` to `<html>`. All hidden start states in `site.css` sit under `.motion`, so without the script nothing hides.
- The contact form posts to `https://formsubmit.co/hello@dualframecreative.com`. Formsubmit redirects to `contact.html?submitted=true`, and `site.js` then shows the confirmation.

## Known patterns

- **Look**: dark only. Near-black ground (`--bg`), 1px hairlines (`--line`), 20px radius on cards, light type (headings weight 500, figures weight 400). One neon purple (`--purple`) and one neon green (`--green`), with glow (`--glow-p`, `--glow-g`) on lit things only: buttons, figures, rings, frames. Nothing chunky: no 2px borders, no hard shadows.
- **Light field** (`canvas.aurora`, all pages): `site.js` adds a fixed WebGL2 canvas behind the page. It draws slow purple and green light with fine contour lines and grain, at about 30 frames a second and 0.6 of screen resolution. It follows the scroll and the pointer, and stops when the tab is hidden. With reduced motion it draws one frame. Without WebGL2 the `html` background glows stay.
- **Glass** (cards): `--glass` background, a 1px edge, and a lit top edge. No backdrop blur on cards, because the light field moves and a blur would redraw each frame. Only the nav, menu, and small chips use `backdrop-filter`.
- **Edge light** (`.lift::before`): on hover the card edge lights up where the pointer is. `site.js` sets `--px` and `--py`.
- **Content edges**: `body::before` draws two faint vertical hairlines at the edges of the 1280px content width.
- **Lift** (`.lift`, all pages): on hover a card rises 4px, its edge turns purple (green on `.on-green`), and a soft glow shows under it.
- **Clip** (`.clip`, all pages): a 9:16 poster link with a play dot. `data-yt="<id>"` makes `site.js` play it in the `#player` dialog.
- **Page hero** (`.page-hero`, inner pages): each page has its own colour (Work black, Services purple, About white, Testimonials lilac, Contact green).
- **Ticker** (`.ticker`): a scrolling band of words with sparkle marks. `.purple-band` makes it purple.
- **Stats** (`.stats`, `.stats.three`): bordered cells, each can take an `.on-*` colour.
- **Bento** (`.bento` + `.tile-*`, `index.html`): the services as tiles of different sizes and colours.
- **Chapter** (`.chapter`, `work.html`): client name, goal card, a `.reel` of clips, and `.result` boxes. The reel scrolls sideways on phones.
- **Service row** (`.svc`, `services.html`): a sticky side with the name, a "What's included" card, and one proof card.
- **Frames** (`.frames`, Home and About): the founder photo with a thin lit frame offset behind it. `.green` makes the frame green.
- **CTA box** (`.cta-box`, all pages except Contact): a lit glass panel with two thin rings of light in the corner (`::before` purple, `::after` green). `.purple` and `.black` change the tint.
- **Phone menu** (`.menu-btn` + `#menu`): below 760px. Escape closes it and returns focus to the button.
- **Feed** (`.feed`, home hero): three columns of Short posters that scroll up and down without end. The stat cards float over it and lean toward the pointer.
- **Background frames** (`.deco` + `.deco-r` or `.deco-l`): the logo's two frames as thin lit outlines behind the section, one purple and one green. They part as the section scrolls. `.page-hero` draws the same pair with `::before`/`::after` and a spinning sparkle with `.wrap::after`. Each hero colour sets `--shape`, `--shape-2`, and `--star`.
- **Footer word** (`.foot-word`, all pages): "Dual Frame Creative" set to the full footer width with `cqi` units. "Frame" has a purple-to-green fill. If you change the weight or width of the font, measure the word again and change the `cqi` value.
- **Motion** (`site.js` + the motion block at the end of `site.css`):
  - Each `h1` rises in word by word. The script wraps each word in `.w` and puts the full text in `aria-label`.
  - Section parts get `.rv` and fade up in the order they enter the screen. The reveal uses the `translate` property, so it does not fight `transform` on `.lift` or rotated items.
  - Figures in `.stats`, `.figs`, `.result`, `.num`, `.case-figure`, and `.stat-card` count up from zero.
  - `.mark-green` and `.mark-purple` are neon text with a 1px underline. The underline sweeps in from the left.
  - The ticker speeds up with the scroll and runs backward when the visitor scrolls up.
  - Scroll-linked moves use CSS scroll timelines inside `@supports (animation-timeline: view())`: the founder frame parts, the CTA shadow and circle move, the work clips drift. Browsers without support show them still.
  - `prefers-reduced-motion` turns all of it off.
