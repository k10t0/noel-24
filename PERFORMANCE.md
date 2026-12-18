# Performance notes

The page was optimised after real-world feedback that scrolling and interactions felt heavy. The visuals are the same story, but the rendering path is much lighter.

## What was slowing it down

Profiling under CPU throttling showed two clear groups of problems:

1. **Continuous CSS animation inside the SVG scene** — 55 light bulbs each had looping animations, plus the star rays, tree star, chapel star, house smoke, hero icons, hero card marquee and dozens of tiny decorative highlights. Chrome had to recompute style and re-rasterise parts of the large SVG on every frame, even when the visitor was only scrolling.
2. **Expensive filters and per-frame writes** — full-screen `backdrop-filter` on cards/header, large blurred ambient orbs, blur filters on 70+ SVG ornaments and lights, a full-viewport animated grain layer, and writing the scene's `transform` every frame whether or not the pointer had moved.
3. **Full-resolution canvas work** — the aurora was drawn with three large `ctx.filter = blur(...)` fills every animation frame at up to 1.5× device pixel ratio, even on phones.

## What changed

- Removed all infinite CSS animations. What remains are short, one-shot transitions (lighting burst, popover, card flip, wish confirmation).
- Turned the tree lights into one static, GPU-friendly SVG layer; the "lighting" moment is carried by the star burst, sleigh, shooting stars, snow flurry and the aurora's smooth intensity ramp in canvas.
- Removed `backdrop-filter` from the header, wish cards, wish bar, popover, toast and celebration overlay; replaced blurred decoration with soft radial gradients that cost nothing to animate. The grain layer is static and hidden on touch/small screens.
- Removed costly SVG Gaussian filters from the 55 bulbs and 16 baubles, using layered translucent circles for glow instead.
- The aurora is now rendered into an offscreen canvas at 34–45% of the CSS resolution, refreshed at 14–20fps, and smoothly upscaled over the star layer. The sky layer itself runs at 24–30fps while snow stays at up to 60fps.
- Added an automatic **lite pipeline** for phones, tablets, coarse pointers and low-core/low-memory machines: 1× canvas DPR, fewer snowflakes/stars, no pointer trail or scene parallax. High-end desktops keep the full parallax and star-dust trail.
- Capped the canvas pipeline at 60fps on 90/120Hz displays, paused it when the hero leaves the viewport or the tab is hidden, and skipped idle `fx` and sky redraws.
- The "light the whole street" sequence switches windows on as an instant ripple instead of 24 concurrent 3D flips, with fewer synth notes and without 24 sets of DOM sparkles. Individual windows keep their full flip animation.
- Header state and active-nav classes are only written to the DOM when they actually change.

## Measured results

Environment: Microsoft Edge (headless Chromium), Windows, page served from disk, with DevTools CPU throttling to simulate slower machines. Measurements are from `requestAnimationFrame` intervals after clicking "点亮极光雪国", plus an automated smooth scroll. Throttled runs are intentionally pessimistic; results vary between runs.

| Scenario | Before | After |
| --- | --- | --- |
| Desktop 1440×900, 4× CPU slowdown — lit hero | ~18fps, median 50ms, p95 83ms | **~60fps**, median 16.7ms, p95 16.8ms |
| Desktop, 4× slowdown — scrolling | ~18fps, p95 117ms | **~60fps**, p95 16.8ms |
| Desktop, 4× slowdown — main-thread busy (lit hero) | 99% (incl. ~20% style recalc) | ~63% (style recalc ~4%) |
| Phone 390×844, 6× slowdown — lit hero | ~13fps, median 67ms, p95 133ms | **~55–59fps**, median 16.7ms |
| Phone 390×844, 6× slowdown — scrolling | ~15fps, p95 100ms | **~51–60fps**, median 16.7ms |
| Light ceremony — phone 6× slowdown | heavy stutter during the burst | ~53fps over the 2.3s burst |
| "Light the whole street" — desktop 4× slowdown | mid-sequence stutter | ~56fps, p95 33ms |

Functional regression tests also pass after the optimisation: sending a wish, viewing it on the tree, opening individual and all windows, resetting, persistence after reload, mobile layout without overflow, reduced-motion mode, keyboard focus and the celebration dialog.

## Try it on your device

On a phone/tablet the page automatically switches to the lite pipeline (the hero gets `data-fx-quality="lite"`). To compare on a desktop, use DevTools → Performance → CPU: 4× slowdown while on the hero; the snow, aurora and scroll should remain responsive. If you still see a specific stutter on a particular device/browser, note the device model, browser version and where it happens (hero / wish office / windows / opening transition) — that is enough to target the next optimisation pass.
