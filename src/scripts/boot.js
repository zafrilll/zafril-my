/**
 * Phase 3 — Linux-style welcome terminal and shatter transition.
 *
 * Flow: boot log → typing challenge → local validation → grant → fracture the
 * sheet into irregular polygons → fly them outward → tear everything down.
 *
 * Constraints this file is built around:
 *  - No network calls, no logging of the visitor's input, no storage of it.
 *  - The homepage is never hidden; it is painted underneath the whole time.
 *  - Fail open: every path ends in teardown, and teardown is idempotent.
 */

import { fracture } from './fracture.js';
import { pickWord } from './words.js';

const SESSION_KEY = 'zafril:boot';
const HTML = document.documentElement;

const CONFIG = {
  typeDelay: 9,
  lineGap: 95,
  bootDeadline: 2400,
  grantHold: 380,
  crackMs: 140,
  beatMs: 120,
  flyMs: 890,
  skipFade: 240,
  paintTimeout: 500,
  shardsDesktop: 28,
  shardsMobile: 16,
};

const BOOT_LINES = [
  ['OK', 'Started Load kernel modules.'],
  ['OK', 'Reached target Network.'],
  ['OK', 'Mounted Mount Fuji backdrop.'],
  ['OK', 'Initialized liquid glass compositor.'],
  ['OK', 'Started portfolio.service.'],
  ['NOTE', 'local check only — nothing is sent anywhere.'],
];

export function initBoot() {
  const root = document.querySelector('[data-boot]');
  if (!root) return;

  // The inline head script already decided this tab has seen the intro.
  if (HTML.classList.contains('boot-skip')) {
    root.remove();
    HTML.classList.remove('boot-lock');
    window.__zafrilRevealed = true;
    window.dispatchEvent(new CustomEvent('zafril:revealed'));
    return;
  }

  const sheet = root.querySelector('[data-boot-sheet]');
  const log = root.querySelector('[data-boot-log]');
  const wordEl = root.querySelector('[data-boot-word]');
  const form = root.querySelector('[data-boot-form]');
  const input = root.querySelector('[data-boot-input]');
  const enter = root.querySelector('[data-boot-enter]');
  const skipButton = root.querySelector('[data-boot-skip]');
  const statusEl = root.querySelector('[data-boot-status]');
  const live = root.querySelector('[data-boot-live]');
  const shardHost = root.querySelector('[data-boot-shards]');
  const flash = root.querySelector('[data-boot-flash]');

  if (!sheet || !log || !form || !input || !shardHost || !flash) {
    teardownNow();
    return;
  }

  // The module is alive: cancel the inline failsafe from Layout.astro.
  clearTimeout(window.__bootFailsafe);

  // Lock scroll only now, measuring the scrollbar first so the layout does not
  // shift when the lock is released at teardown.
  const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
  if (scrollbarWidth > 0) {
    HTML.style.setProperty('--boot-sbw', `${scrollbarWidth}px`);
  }
  HTML.classList.add('boot-lock');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const controller = new AbortController();
  const { signal } = controller;

  const pageRegions = ['header', 'main', 'footer']
    .map((selector) => document.querySelector(selector))
    .filter(Boolean);

  pageRegions.forEach((el) => {
    el.inert = true;
  });

  const caret = document.createElement('span');
  caret.className = 'boot__caret';
  caret.setAttribute('aria-hidden', 'true');

  let finished = false;
  let exiting = false;
  let state = 'boot';
  let word = '';
  let fast = false;
  let wake = null;
  let bootStartedAt = Date.now();

  /* ---------------------------------------------------------------- timing */

  function sleep(ms) {
    return new Promise((resolve) => {
      if (signal.aborted || fast) { resolve(); return; }
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        signal.removeEventListener('abort', finish);
        if (wake === finish) wake = null;
        resolve();
      };
      const timer = setTimeout(finish, ms);
      wake = finish;
      signal.addEventListener('abort', finish);
    });
  }

  function fastForward() {
    if (fast) return;
    fast = true;
    if (wake) wake();
  }

  /* ---------------------------------------------------------------- teardown */

  function markSeen() {
    try {
      sessionStorage.setItem(SESSION_KEY, 'done');
    } catch (err) {
      /* storage can throw in private modes — the intro simply won't be remembered */
    }
  }

  function teardownNow() {
    const node = document.querySelector('[data-boot]');
    if (node) node.remove();
    HTML.classList.remove('boot-lock');
    document.querySelectorAll('header, main, footer').forEach((el) => {
      el.inert = false;
    });
    window.dispatchEvent(new CustomEvent('zafril:teardown'));
  }

  function teardown({ instant = false } = {}) {
    if (finished) return;
    finished = true;
    state = 'gone';

    clearTimeout(window.__bootFailsafe);
    controller.abort();

    pageRegions.forEach((el) => {
      el.inert = false;
    });
    HTML.classList.remove('boot-lock');

    const heading = document.querySelector('main h1');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }

    const remove = () => {
      if (root.parentNode) root.remove();
      // Announce that the scroll lock is really gone: ScrollTrigger can only
      // measure section offsets correctly once the document is scrollable.
      window.dispatchEvent(new CustomEvent('zafril:teardown'));
    };

    if (instant) { remove(); return; }
    root.classList.add('is-leaving');
    setTimeout(remove, CONFIG.skipFade + 40);
  }

  /* ------------------------------------------------------------------ boot */

  function addLine(tag, kind) {
    const li = document.createElement('li');
    li.className = 'boot__line';

    const tagEl = document.createElement('span');
    tagEl.className = `boot__tag boot__tag--${kind}`;
    tagEl.textContent = `[ ${tag} ]`;

    const msg = document.createElement('span');
    msg.className = 'boot__msg';

    li.append(tagEl, ' ', msg);
    log.append(li);
    return { li, msg };
  }

  async function typeInto(el, text) {
    if (reduced) {
      el.textContent = text;
      return;
    }
    for (const char of text) {
      if (signal.aborted) return;
      el.textContent += char;
      log.scrollTop = log.scrollHeight;
      await sleep(CONFIG.typeDelay);
      if (Date.now() - bootStartedAt > CONFIG.bootDeadline) fast = true;
    }
  }

  async function runBoot() {
    bootStartedAt = Date.now();
    for (const [tag, text] of BOOT_LINES) {
      if (signal.aborted || exiting) return;
      const { li, msg } = addLine(tag, tag === 'OK' ? 'ok' : 'note');
      li.append(caret);
      await typeInto(msg, text);
      if (!reduced) await sleep(CONFIG.lineGap);
    }
    caret.remove();
    log.scrollTop = log.scrollHeight;
    ready();
  }

  function ready() {
    if (finished) return;
    state = 'prompt';
    word = pickWord();
    wordEl.textContent = word;
    input.disabled = false;
    if (enter) enter.disabled = false;
    statusEl.textContent = '';
    statusEl.dataset.state = '';
    if (live) {
      live.textContent = `Welcome. Type the word ${word} and press Enter to continue, or press Escape to skip.`;
    }
    if (finePointer) input.focus();
    else root.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------ validation */

  function normalize(value) {
    return (value || '').normalize('NFKC').trim().toLowerCase();
  }

  function onSubmit(event) {
    event.preventDefault();
    if (state !== 'prompt') return;
    const value = normalize(input.value);
    if (!value) return;
    if (value === word) grant();
    else reject();
  }

  function reject() {
    input.value = '';
    statusEl.textContent = '[ !! ] word mismatch — try again';
    statusEl.dataset.state = 'warn';
    if (live) live.textContent = 'Word mismatch. Try again.';
    if (!reduced) {
      root.classList.remove('is-shake');
      void root.offsetWidth;
      root.classList.add('is-shake');
    }
    input.focus({ preventScroll: true });
  }

  async function grant() {
    if (state !== 'prompt') return;
    state = 'granted';
    input.value = '';
    input.disabled = true;
    if (enter) enter.disabled = true;
    statusEl.textContent = '[ OK ] access granted';
    statusEl.dataset.state = 'ok';
    if (live) live.textContent = 'Access granted. Welcome to zafril.my.';
    caret.remove();
    await sleep(CONFIG.grantHold);
    await exit({ shatter: true });
  }

  /* ------------------------------------------------------------------ exit */

  async function exit({ shatter }) {
    if (exiting) return;
    exiting = true;
    state = 'exiting';
    markSeen();

    // Let the motion layer start the hero entrance as the sheet opens: the
    // page comes alive behind the shards rather than after them.
    window.__zafrilRevealed = true;
    window.dispatchEvent(new CustomEvent('zafril:revealed'));

    if (reduced || !shatter) {
      root.classList.add('is-leaving');
      setTimeout(() => teardown({ instant: true }), CONFIG.skipFade + 20);
      return;
    }

    try {
      await shatterSheet();
    } catch (err) {
      // Fail open: a broken animation must never trap the visitor.
      teardown({ instant: true });
    }
  }

  function pickShardCount() {
    const small = window.matchMedia('(max-width: 700px)').matches;
    const cores = navigator.hardwareConcurrency || 4;
    let count = small ? CONFIG.shardsMobile : CONFIG.shardsDesktop;
    if (cores <= 4) count -= small ? 2 : 6;
    return Math.max(10, count);
  }

  /**
   * The homepage must be *painted*, not merely parsed, before any fragment
   * moves — otherwise a seam would reveal an unpainted layer.
   */
  async function ensurePainted() {
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    } catch (err) { /* no-op */ }

    try {
      const probe = new Image();
      probe.src = '/images/fuji-background.jpeg';
      await Promise.race([probe.decode(), sleep(CONFIG.paintTimeout)]);
    } catch (err) { /* decode can reject; the frame wait below still applies */ }

    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
  }

  async function shatterSheet() {
    await ensurePainted();

    const rootRect = root.getBoundingClientRect();
    const width = rootRect.width;
    const height = rootRect.height;
    const inputRect = input.getBoundingClientRect();
    const impact = {
      x: inputRect.left - rootRect.left + inputRect.width / 2,
      y: inputRect.top - rootRect.top + inputRect.height / 2,
    };

    const shards = fracture({ width, height }, {
      count: pickShardCount(),
      impact,
    });

    const fragment = document.createDocumentFragment();
    const animated = [];

    for (const poly of shards) {
      const { bbox } = poly;
      if (bbox.w < 3 || bbox.h < 3) continue;

      const shard = document.createElement('div');
      shard.className = 'shard';
      shard.style.left = `${bbox.x}px`;
      shard.style.top = `${bbox.y}px`;
      shard.style.width = `${bbox.w}px`;
      shard.style.height = `${bbox.h}px`;
      shard.style.clipPath = `polygon(${poly.points
        .map(([x, y]) => `${(x - bbox.x).toFixed(2)}px ${(y - bbox.y).toFixed(2)}px`)
        .join(',')})`;
      shard.style.willChange = 'transform, opacity';

      const clone = sheet.cloneNode(true);
      clone.removeAttribute('data-boot-sheet');
      clone.setAttribute('aria-hidden', 'true');
      clone.setAttribute('inert', '');
      clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
      clone.querySelectorAll('label[for]').forEach((node) => node.removeAttribute('for'));
      clone.style.position = 'absolute';
      clone.style.left = `${-bbox.x}px`;
      clone.style.top = `${-bbox.y}px`;
      clone.style.right = 'auto';
      clone.style.bottom = 'auto';
      clone.style.width = `${width}px`;
      clone.style.height = `${height}px`;

      shard.append(clone);
      fragment.append(shard);
      animated.push({ el: shard, poly });
    }

    if (!animated.length) {
      teardown({ instant: true });
      return;
    }

    shardHost.append(fragment);
    // Hide the original only after its replacement is in the tree.
    sheet.style.visibility = 'hidden';
    void shardHost.offsetHeight; // single forced layout for the whole batch

    flash.animate(
      [{ opacity: 0 }, { opacity: 0.07, offset: 0.3 }, { opacity: 0 }],
      { duration: 280, easing: 'ease-out' },
    );

    const total = CONFIG.crackMs + CONFIG.beatMs + CONFIG.flyMs;
    const crackAt = CONFIG.crackMs / total;
    const beatAt = (CONFIG.crackMs + CONFIG.beatMs) / total;
    const radius = Math.hypot(width, height) / 2;
    const baseTravel = Math.max(width, height) * 0.55;

    const running = animated.map(({ el, poly }) => {
      const dx = poly.centroid[0] - impact.x;
      const dy = poly.centroid[1] - impact.y;
      const length = Math.hypot(dx, dy) || 1;
      const ux = dx / length;
      const uy = dy / length;
      const spread = Math.min(1, length / radius);
      const travel = baseTravel * (0.75 + 0.5 * spread);
      const rotation = (Math.random() * 2 - 1) * 10;
      const scale = 0.97 + Math.random() * 0.08;
      const delay = Math.random() * 60;

      return el.animate(
        [
          { offset: 0, transform: 'none', opacity: 1, easing: 'cubic-bezier(.16,1,.3,1)' },
          {
            offset: crackAt,
            transform: `translate3d(${(ux * 3.5).toFixed(2)}px, ${(uy * 3.5).toFixed(2)}px, 0)`,
            opacity: 1,
            easing: 'linear',
          },
          {
            offset: beatAt,
            transform: `translate3d(${(ux * 5.5).toFixed(2)}px, ${(uy * 5.5).toFixed(2)}px, 0)`,
            opacity: 1,
            easing: 'cubic-bezier(.32,.06,.42,1)',
          },
          {
            offset: 1,
            transform: `translate3d(${(ux * travel).toFixed(1)}px, ${(uy * travel).toFixed(1)}px, 0) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
            opacity: 0,
          },
        ],
        { duration: total, delay, fill: 'both' },
      );
    });

    await Promise.allSettled(running.map((animation) => animation.finished));
    teardown({ instant: true });
  }

  /* --------------------------------------------------------------- events */

  form.addEventListener('submit', onSubmit, { signal });
  skipButton?.addEventListener('click', () => exit({ shatter: false }), { signal });

  root.addEventListener('pointerdown', () => {
    if (state === 'boot') fastForward();
  }, { signal });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      exit({ shatter: false });
      return;
    }
    if (event.key !== 'Tab' || state === 'exiting' || finished) return;

    const focusable = [...root.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    )].filter((el) => el.offsetParent !== null);

    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }, { signal });

  input.addEventListener('input', () => {
    if (statusEl.dataset.state === 'warn') {
      statusEl.textContent = '';
      statusEl.dataset.state = '';
    }
  }, { signal });

  input.addEventListener('keydown', fastForward, { signal });
  input.addEventListener('pointerdown', fastForward, { signal });

  window.addEventListener('pagehide', () => teardown({ instant: true }), { signal });

  /* ----------------------------------------------------------------- start */

  runBoot().catch((err) => {
    window.__bootError = String((err && err.stack) || err);
    teardown({ instant: true });
  });
}
