# Index Design Guide

This document captures the design thinking behind the home page (`index.html`, `ambient-field.js`) and the rules to follow when changing it or building anything that sits beside it. Read it before touching layout, colour, or motion.

## 1. Core idea: a personal gallery

The page is a quiet gallery, not a product landing page. A visitor walks through a few rooms, and each room holds a small number of well-lit pieces.

- **Pieces, not widgets.** Every block (portrait, architecture diagram, project card, credential, contact panel) is a framed object on a calm wall. Frames are thin 1px lines on a slightly lifted surface.
- **Labels like a museum.** Monospace eyebrows (`01 / Selected work`, `Tech Lead · Aug – Nov 2025`) play the role of wall labels: small, uppercase, low contrast.
- **Typography carries the voice.** `Instrument Serif` is used only for large display moments (the name, the lead statement, the closing question). `TikTok Sans` handles reading text. Monospace handles metadata.
- **Restraint is the style.** One accent colour, generous space, and very few things happening at once. If something is not helping a visitor look at the work, remove it.
- **The background is atmosphere.** The contour field behind the page is part of the room, not a decoration on top of the content.

## 2. Wave: the thread through index and lab

The wave is the shared element that makes `index` and `lab` feel like one place.

- On **index** it is a quiet contour field (`ambient-field.js`): fine lines in a single hue that breathe slowly, lean slightly toward the pointer, and slow down as the visitor leaves the hero.
- On **lab** it is the same idea taken further: layered, light-aware waves behind frosted acrylic (`lab/wave-scene.js`). See [lab.md](lab.md) for the lab side of the guidance.
- Both share the same character: **slow, fluid, low-contrast, never in competition with text.** The wave is something you notice after a moment, not something that announces itself.

Rules for the wave:

- Keep it in the page's accent hue, using light and dark values that follow the active theme and transition with it.
- Text is never drawn over, sampled by, or blurred against the wave in a way that hurts legibility. The vignette keeps the field soft behind content.
- Motion is time-based and eased (no sudden speed changes), pauses when the tab is hidden, and holds still under `prefers-reduced-motion`.
- Any new page that wants to feel part of the site should reuse the wave motif (contour lines, soft swell, slow phase), not invent a new background.
- Cost matters. Cap the pixel ratio, avoid per-frame allocations, and prefer fewer, cheaper strokes over more effects. See `docs/discovery/lab-wave-performance.md` for the lab-side lessons.

## 3. Visual system

| Area | Rule |
| --- | --- |
| Colour | Use the CSS variables (`--bg-color`, `--text-main`, `--text-secondary`, `--accent-color`, `--surface`, `--line`, `--tag-bg`, `--shadow`). Never hard-code colours in components. Every new colour needs a light and a dark value. |
| Surfaces | `--surface` for framed pieces, `--bg-color` for the wall. Borders are 1px `--line`. |
| Radius | Cards 6px, controls 3px, tags 2px. Do not introduce pill shapes or large radii. |
| Type scale | Serif for display only. Body text stays small and calm (`.76rem`–`.95rem`). Metadata in monospace, `.58rem`–`.72rem`. |
| Spacing | Sections breathe (`85px` vertical on desktop, `55px` on mobile). Do not tighten sections to fit more in. |
| Icons and glyphs | Never use Unicode arrows or symbol glyphs as icons or in labels (`↗ ↘ ↔ → ← ↑ ↓ ↵ ↺ ↳ › ＋ ◐ ▷ Ⅱ`). Many of them have an emoji variant, and iOS can swap in a colour emoji or a fallback font with different size and weight. Use inline SVG with the shared `.i-arrow` class: 16×16 viewBox, 1.5px stroke, `currentColor`, sized `.86em` so it follows the text. Mark it `aria-hidden="true"` and `focusable="false"`; put meaning in the visible text or an `aria-label`. Filled shapes (play) add `.i-fill`. Typographic punctuation such as `·`, `—`, `–` and `/` is fine. The same rule applies to text set from JavaScript: swap `innerHTML` with SVG, not `textContent` with a glyph. |
| Themes | Light and dark are equal citizens. Colour changes are driven by registered `@property` variables so they transition together. |

## 4. Motion principles

Motion on this page is **short arrivals and slow ambient cycles**. It should feel like light moving in a room, not like an interface performing.

1. **One easing language.** Use `--ease` (`cubic-bezier(.2,.65,.3,1)`), a soft deceleration. Durations come from `--t-fast` (.25s, small controls), roughly .3–.5s (hover on cards), and `--t-slow` (.9s, arrivals). Do not add new curves for one-off effects.
2. **Arrive, then rest.** Content fades up a short distance (about 28–32px) and stops. There is no bounce, overshoot, or looping on content.
3. **Sequence, don't scatter.** Items that appear together are staggered (hero lines about 90ms apart, grouped cards 90ms apart via `--d`). The order should follow reading order.
4. **Lines draw, then content settles.** Section rules draw in from the left (`scaleX`) as a section arrives. This is the page's signature gesture; reuse it for new sections.
5. **One hover language.** Cards and badges share the same response: border turns to the accent colour, a soft `--shadow` appears, and the card lifts about 3px (via the `translate` property so it does not fight the arrival `transform`). Links and arrows nudge a few pixels in the direction the arrow points.
6. **Ambient motion is slow and conditional.** Diagram signals and the wave run slowly, only while visible, and pause when the tab is hidden.
7. **Only animate cheap properties.** `opacity`, `transform`, `translate`, and registered colour variables. Never animate layout (`width`, `height`, `top`, `margin`).
8. **Content is visible by default.** Anything already in view on load is never hidden for an animation. Pending states apply only to off-screen elements.
9. **Always respect reduced motion.** The `prefers-reduced-motion` block removes transitions, animations, and hover movement. New motion must be covered by it.
10. **Mobile navigation enters and leaves as a pair.** Fade and move the panel 8px over `.35s` with the shared easing in both directions. Hide it only after the closing transition, disable pointer interaction as closing starts, and allow quick toggles to reverse the current transition. Desktop navigation stays visible; reduced motion opens and closes immediately.

## 5. Do

- Start from the gallery metaphor: one idea per frame, plenty of wall around it.
- Reuse existing tokens, classes, and patterns (`.project-card`, `.section-heading`, `.i-arrow`, arrival classes) before writing new ones.
- Add new off-screen blocks to the arrival target list in the page script so they join the same sequence and rule-drawing behaviour.
- Test every change in light, dark, desktop, and a ~375px mobile width.
- Check keyboard focus (`:focus-visible` outlines) and that `aria-hidden` is set on decorative arrows and diagrams.
- Keep the page working without JavaScript: content must remain visible and readable.
- Document significant motion or visual decisions in `docs/discovery/` or this folder.

## 6. Don't

- Don't add parallax, scroll-jacking, cursor trails, tilt cards, marquee text, or auto-playing carousels.
- Don't use gradients as fills on cards, glows on text, or heavy drop shadows. Shadows are soft and only appear on hover.
- Don't add a second accent colour or saturated colours outside the palette.
- Don't introduce bounce, spring overshoot, or looping animation on content (the lab uses a soft spring for liquid wave response only, not for page UI).
- Don't make the wave brighter, faster, or more detailed to "add life". If it draws attention away from the work, it is too much.
- Don't put important information only inside an animation or only on hover.
- Don't hard-code colours, durations, or easing curves in new components when a token exists.
- Don't use Unicode arrows or symbol glyphs (`→ ↓ ↗ ↔ ↺ ＋ ▷`) anywhere, including diagram labels and JS-set text. Use `.i-arrow` SVG (see the Icons and glyphs rule).
- Don't ship a motion without a reduced-motion fallback.
- Don't let the index and the lab drift apart. The lab is published; the nav link and the Lab section (06) point to it. If the lab is ever taken down, remove both and add `lab` back to `_config.yml` `exclude` in the same commit.

## 7. Checklist before merging a design change

- [ ] Does it still feel like a gallery: calm, framed, uncluttered?
- [ ] Are colours, easing, and durations taken from the existing tokens?
- [ ] Do light and dark both look right, including during the theme transition?
- [ ] Does it work at ~375px with no horizontal scroll?
- [ ] Is motion limited to `opacity` / `transform` / `translate`, and disabled by `prefers-reduced-motion`?
- [ ] Is anything already visible on load left visible?
- [ ] Are all arrows and icons inline SVG, with no Unicode arrow or symbol glyphs left? (`grep -nP "[↑↓←→↗↘↔↵↺↳›＋◐▷Ⅱ]" index.html lab/*`)
- [ ] Is the wave still quiet, readable-behind, and consistent with `lab`?
- [ ] No console errors; keyboard focus still visible.

## 8. Where things live

| File | Role |
| --- | --- |
| `index.html` | Page markup, all CSS (tokens at the top, "Refinement layer" near the end), and page scripts (theme, nav, arrival, active section). |
| `fonts/` | Self-hosted Instrument Serif and TikTok Sans (woff2, latin and latin-ext) and their `@font-face` rules. Shared by `index.html` and `lab/`. Icons are inline SVG; there is no icon font or CDN. |
| `og-image.jpg` | 1200×630 link preview (name in the serif with the italic accent, portrait, quiet contour lines). Regenerate it when the name, role line, or portrait changes. |
| `ambient-field.js` | Contour-field wave behind the index page. |
| `lab/` | The lab (`/lab/`): homelab, builds, field notes and trade-offs, with its own components. Linked from the nav and from section 06. |
| `docs/discovery/` | Notes on lab design and performance decisions. |
| `design/` | Design guidance (this folder). |

## 9. Featured projects (more than one on the page)

Featured projects are the large, two-column cards at the top of `Selected work`. AU Job Board appears first (01), followed by the Instagram Influencer Verification System (02). The supporting grid continues at 03.

### Template

Every featured project is an `article.featured-project` with a media side and a copy side. The copy side has two parts, `.featured-intro` and `.featured-detail`. Use the two existing cards in `index.html` as the template.

| Part | Rule |
| --- | --- |
| Media | `.featured-media` for a screenshot or still (an `img` with `width`, `height`, `alt`, `loading="lazy"`), or `.system-visual` for an animated diagram. Both share the same tinted panel and 1px divider. On desktop the media is on the left and the copy on the right. Below 760px the card stacks as intro, then media, then detail, so a phone visitor reads what the project is before the diagram. |
| Copy order | `.featured-intro`: topline (`Featured project / YEAR` and the project number) → `h3` title → `.project-subtitle` (role · dates) → `.project-desc` (one or two sentences). `.featured-detail`: `.contribution` (what I did, then an optional `.outcomes` list) → `.tech-stack` → `.card-actions`. Do not reorder or drop parts; leave out only the links that do not exist. |
| Outcomes | Two to four `li` items in `.outcomes`, inside `.contribution`. Each is a verifiable result or delivered artefact (tests passing, pipelines, handoff), not a duty. Bold only the number or noun that carries the claim, in one or two items of the list, never every item; say "in a local run" when a figure is not from CI. No invented metrics. |
| Visual weight | A featured card carries real media. Use a screenshot or a readable system diagram tied to the project; do not pad the media side with invented metrics or decorative interface controls. |
| Spacing | Featured cards are 24px apart (`.featured-project + .featured-project`), the same gap as the grid below. |
| Actions | One primary `.action-btn` (the repository) and at most one `.text-link` (demo). |

### Numbering

Projects are numbered in one continuous sequence, in page order, as a two-digit mono number at the right of the topline.

- Featured cards come first: `01`, `02`, ...
- Grid cards (`.project-card`) continue the sequence: `03`, `04`, ...
- When a project is added, renumber everything after it. The number is decorative (`aria-hidden`); the order of the page is the meaning.
- The type badge says the kind of project and the year (`Featured project / 2025`, `Geospatial / 2025`). Featured cards use the fixed prefix `Featured project`.

### Supporting grid

The supporting grid fills every row on its own, so adding or removing a card needs no layout change. It runs on six tracks: three cards a row on wide screens, two on medium, one on phones. When the count does not divide evenly, the last cards widen to close the row (four become 2+2, five become 3+2 on wide screens; an odd count ends with a row of three on medium). The rules are the `.supporting-projects` block in `index.html`.

### Motion

Several featured projects may each have a looping diagram, so loops follow these rules.

1. **One loop at a time.** Only the most visible `.system-visual` (at least 20% in view) gets `.is-flowing`; all others rest. This is handled by the single observer in the page script, so a new diagram only needs the `.system-visual` class and a paused-by-default animation that `.is-flowing` sets to `running`.
2. **Rest in a readable state.** A paused diagram must still be complete and legible (nodes, labels, links). Animation only adds the signal; it never reveals information.
3. **Slow cycles.** A full cycle is 12s or longer, and signals travel at a calm pace. Do not shorten cycles to make a diagram feel busier.
4. **Do not synchronise.** Give each diagram its own `--flow-cycle` and delays, so two diagrams never pulse together if both are partly in view.
5. **Signals use the accent colour only**, as a small dot or line with the existing soft glow. No second colour, no trails.
6. **Pause when it cannot be seen**: tab hidden, `prefers-reduced-motion`, or off-screen. Reduced motion shows the diagram at rest.
7. **Media cards that are not diagrams do not loop.** Screenshots and stills use the normal arrival motion and hover language only.
8. **No carousel.** Featured projects stack vertically; they are not rotated, paged, or auto-advanced.

### AU Job Board card

- **Source:** Fact v1, dated 2026-10-09. Copy selects delivered capabilities and the maintainer's product direction, AI-assisted implementation, and review responsibilities. No accuracy, time-saving, adoption, or application-success metrics are implied.
- **Composition:** reuse the two-column featured frame and system-node vocabulary. Three source labels feed original listings, offline analysis, and a review panel. A separately framed records area makes the distinction between recomputable analysis and persistent human decisions visible.
- **Motion:** a 16-second cycle uses the shared visibility controller; only one project diagram runs at a time. New signals animate opacity and transform with `--ease`, and the complete workflow remains readable at rest, with JavaScript disabled, or under reduced motion.
- **Actions:** the public repository and 30-second video supplied by Fact v1. The diagram is a conceptual workflow, not a product screenshot or live demo.
- **Integration:** the Instagram callback path is selected by `.result-loop`, independently of card order. Placeholder styles and the height observer were removed with the empty card.

## 10. Lab section (06)

A single framed piece between Credentials and Contact that points to the lab. It follows the gallery rules rather than the lab's: one `article.lab-teaser` with the same frame, radius, hover and arrival as the project cards.

- **Media**: the lab's own wave poster (`lab/assets/wave-poster-light.webp` / `-dark.webp`), in a window with a small monospace wall label. Keep the light poster opaque underneath and fade the dark poster over it using the theme's `.45s ease-in-out` timing, so the window never fades through its background. Enable the fade only after `theme-ready` to preserve the initial theme; reduced motion switches immediately. Both posters retain the hover zoom. These are still images that keep the index quiet; the live wave belongs to the lab.
- **Copy**: topline, a one-line title taken from the lab's theme, and a short numbered index of what is inside (Homelab, Builds, Field notes), then one `.action-btn` to the lab. Keep the index to three rows and in step with the lab's sections.
- **Navigation**: the section is in the active-section list with no nav target, so no nav item lights up while it is in view; the nav's "Lab" link leaves the page.

