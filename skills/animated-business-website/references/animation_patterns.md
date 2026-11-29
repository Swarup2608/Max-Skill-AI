# Motion Pattern Library

Reference snippets for the animated business site skill. These are
starting points, not a template to paste unmodified — adapt timing,
easing, and triggers to the specific design plan for each site. All
patterns assume the CDN stack below is loaded.

## CDN reliability — mandatory defensive pattern

CDN scripts occasionally fail to load (network hiccup, ad blocker, corporate
proxy, regional CDN issue). If your code assumes a library loaded and it
didn't, you get an uncaught `ReferenceError` — and because browsers run a
`<script>` block's statements in order, **everything after that line in the
same block stops executing**. In practice this means: the preloader never
gets hidden, reveal animations never fire, and the page looks broken/stuck
even though the HTML/CSS is fine. This has actually happened (Lenis loaded
from `unpkg` failed silently for a user and froze the page on the preloader).

Two changes are mandatory in every site this skill produces, not optional
hardening:

1. **Prefer jsDelivr over unpkg for npm-hosted libraries** (`Lenis` isn't on
   cdnjs). jsDelivr has historically been more consistently reachable:
   ```html
   <script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
   ```
   GSAP and ScrollTrigger are on cdnjs (Cloudflare-backed, very reliable) —
   keep using cdnjs for those.

2. **Always wrap animation setup so a missing/failed library degrades to a
   visible, usable page instead of a stuck/broken one:**

```javascript
let fallbackApplied = false;
function showFallbackState() {
  if (fallbackApplied) return;
  fallbackApplied = true;
  document.getElementById('preloader')?.style.setProperty('display', 'none');
  // set every animated element to its final, visible state here
  // (remove transforms, set opacity: 1, fill in counter target values, etc.)
}
setTimeout(showFallbackState, 2500); // hard ceiling — never stuck longer than this

const gsapReady = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !gsapReady) {
  showFallbackState();
} else {
  try {
    gsap.registerPlugin(ScrollTrigger);
    // Lenis is an enhancement — guard it separately so the rest of the
    // animation (which only needs GSAP) still runs if only Lenis failed:
    if (typeof Lenis !== 'undefined') {
      const lenis = new Lenis({ /* ... */ });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    // ... rest of the animation setup (preloader timeline, reveals, etc.) ...
    fallbackApplied = true; // preloader is now handled by your own timeline
  } catch (err) {
    console.error('Animation setup failed, showing static fallback:', err);
    showFallbackState();
  }
}
```

The pattern: (a) one function that puts the page in a correct static state,
(b) a hard timeout as a last resort, (c) a `gsapReady` check before touching
GSAP at all, (d) each *optional* enhancement (Lenis specifically) individually
guarded so its failure doesn't take down GSAP animations that don't need it,
and (e) a try/catch around the whole setup so any other unexpected error
still resolves to a visible page rather than a stuck one.

## CDN stack (put in `<head>`/before `</body>`)

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
```

No build step, no bundler — everything runs from CDN, plain `<script>` tags,
vanilla JS. This is "basic HTML" in the sense of no framework/compiler, not
in the sense of unanimated.

## Smooth scroll (Lenis) + GSAP ScrollTrigger sync

Always wire these two together or ScrollTrigger's scroll position will
drift from Lenis's smoothed position:

```javascript
const lenis = new Lenis({ duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 3) });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

## Respecting reduced motion (mandatory — not optional)

Check this before registering any scroll/parallax animation. Quality floor,
not a nice-to-have:

```javascript
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReduced) {
  // Skip Lenis entirely, skip ScrollTrigger parallax registration,
  // just show content in its final state (no opacity:0 starting states
  // left unresolved). Simple fades at most, short duration.
}
```

## Preloader / intro sequence

One orchestrated moment on load, not scattered effects. Example: brand
mark scales in, hairline draws, then reveals hero via clip-path or
translateY. Keep under ~1.5s total — a slow preloader is a bounce risk.

```javascript
const tl = gsap.timeline();
tl.to('.preloader-mark', { scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' })
  .to('.preloader', { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }, '+=0.2')
  .from('.hero-headline .word', { yPercent: 120, stagger: 0.05, duration: 0.9, ease: 'power4.out' }, '-=0.5');
```

## Parallax layers (background moves slower/faster than scroll)

```javascript
gsap.utils.toArray('[data-parallax]').forEach((el) => {
  const speed = parseFloat(el.dataset.parallax) || 0.3; // 0.1–0.5 subtle, 0.6+ dramatic
  gsap.to(el, {
    yPercent: speed * 100,
    ease: 'none',
    scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true },
  });
});
```

Use on background images/shapes, never on body text (text that drifts
while scrolling is hard to read — keep parallax to decorative/background
layers).

## Scroll-triggered reveal (the workhorse — use for most sections)

```javascript
gsap.utils.toArray('.reveal').forEach((el) => {
  gsap.from(el, {
    y: 60, opacity: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 80%', toggleActions: 'play none none reverse' },
  });
});
```

Stagger children with `gsap.from(el.children, { ..., stagger: 0.08 })`
instead of animating each child as its own ScrollTrigger — cheaper and
tighter-feeling.

## Split-text headline reveal

Don't rely on a paid SplitText plugin (GSAP Club plugin, not free CDN).
Do it manually: wrap each word in a `<span class="word"><span>word</span></span>`
(outer clips with `overflow:hidden`, inner translates) at template-build
time, then:

```javascript
gsap.from('.hero-headline .word > span', {
  yPercent: 120, stagger: 0.04, duration: 0.9, ease: 'power4.out', delay: 0.3,
});
```

## Marquee / infinite ticker (services, taglines, category list)

CSS-driven, GSAP only for pause-on-hover:

```css
.marquee-track { display: flex; width: max-content; animation: marquee 22s linear infinite; }
@keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
```
Duplicate the track content once (`<div class="marquee-track">A B C A B C</div>`
as two copies concatenated) so the loop is seamless at -50%.

## Magnetic buttons

```javascript
document.querySelectorAll('[data-magnetic]').forEach((btn) => {
  btn.addEventListener('mousemove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.4, ease: 'power2.out' });
  });
  btn.addEventListener('mouseleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' }));
});
```
Skip on touch devices (`if (matchMedia('(pointer: coarse)').matches) return;`).

## Image reveal mask (photo slides into view from behind a curtain)

```css
.img-reveal { position: relative; overflow: hidden; }
.img-reveal::after { content:''; position:absolute; inset:0; background: var(--accent); transform-origin: left; }
```
```javascript
gsap.to('.img-reveal::after', { scaleX: 0, transformOrigin: 'right', duration: 1, ease: 'power4.inOut',
  scrollTrigger: { trigger: '.img-reveal', start: 'top 75%' } });
```
(Pseudo-elements aren't directly GSAP-animatable — use a real `.curtain`
div overlay instead of `::after` in the actual build; kept as `::after`
here only to describe the visual concept.)

## Animated counters (rating, review count, years in business)

```javascript
gsap.utils.toArray('[data-count]').forEach((el) => {
  const target = parseFloat(el.dataset.count);
  const obj = { val: 0 };
  gsap.to(obj, {
    val: target, duration: 1.6, ease: 'power2.out',
    onUpdate: () => el.textContent = Number.isInteger(target) ? Math.round(obj.val) : obj.val.toFixed(1),
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
  });
});
```

## Pinned/horizontal scroll section (optional — use sparingly, one per page max)

Good for a services list or gallery. Expensive and disorienting if
overused — at most one such section per site.

```javascript
const track = document.querySelector('.h-scroll-track');
gsap.to(track, {
  x: () => -(track.scrollWidth - window.innerWidth),
  ease: 'none',
  scrollTrigger: { trigger: '.h-scroll-section', start: 'top top', end: () => `+=${track.scrollWidth}`, scrub: 1, pin: true },
});
```

## Custom cursor (optional signature element — use only if it fits the brief)

```javascript
const cursor = document.querySelector('.cursor');
window.addEventListener('mousemove', (e) => gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.15 }));
document.querySelectorAll('a, button').forEach((el) => {
  el.addEventListener('mouseenter', () => cursor.classList.add('cursor--hover'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('cursor--hover'));
});
```
Hide the native cursor (`* { cursor: none; }`) only on non-touch;
never remove focus outlines for keyboard users even with a custom cursor.

## Performance guardrails

- Animate only `transform` and `opacity` (GPU-accelerated) — never
  animate `top`/`left`/`width`/`height` in scroll-driven loops.
- `will-change: transform` on elements with heavy parallax, sparingly
  (it costs memory — don't blanket-apply to every element).
- One `ScrollTrigger.refresh()` call after all images/fonts load (fonts
  loading late shifts layout and desyncs trigger positions).
- Test the page at 60fps mentally: if a section has 5+ simultaneous
  scroll-driven animations, that's usually too many — consolidate into
  one timeline.
