/**
 * Phase 4 — scroll choreography.
 *
 * Rules this file is built around:
 *  - Content is never permanently hidden. The hero is hidden pre-paint by CSS
 *    (html.anim) and revealed by GSAP; sections are hidden by GSAP itself, so a
 *    failed script leaves the page readable.
 *  - Every reveal is `once: true`. No pinning, no scroll hijacking, no scrub.
 *  - prefers-reduced-motion exits before any GSAP call is made.
 *  - Distances shrink on mobile; nothing animates that could cause layout shift
 *    (only transform and opacity).
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const REVEAL_EVENT = 'zafril:revealed';

export function initMotion() {
  const root = document.documentElement;
  const heroItems = gsap.utils.toArray('[data-anim="hero"]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || !root.classList.contains('anim') || !heroItems.length) {
    root.classList.remove('anim');
    return;
  }

  window.__animReady = true;

  const compact = window.matchMedia('(max-width: 767px)').matches;
  const d = compact ? 0.55 : 1;

  /* ---------------------------------------------------------------- hero */

  gsap.set(heroItems, { y: 26 * d, opacity: 0 });

  let heroPlayed = false;
  const playHero = () => {
    if (heroPlayed) return;
    heroPlayed = true;
    gsap.to(heroItems, {
      y: 0,
      opacity: 1,
      duration: 0.9,
      stagger: 0.085,
      ease: 'power3.out',
      clearProps: 'transform',
      onComplete: () => root.classList.remove('anim'),
    });
  };

  if (window.__zafrilRevealed) {
    playHero();
  } else {
    window.addEventListener(REVEAL_EVENT, playHero, { once: true });
    // If the preloader is gone but never announced (its module failed), the
    // hero must not stay blank.
    window.setTimeout(() => {
      if (!document.querySelector('[data-boot]')) playHero();
    }, 6000);
  }

  /* ------------------------------------------------------------ sections */

  function revealOn(trigger, target, from, options = {}) {
    const targets = gsap.utils.toArray(target);
    if (!targets.length) return;

    gsap.fromTo(
      targets,
      { x: 0, y: 0, scale: 1, opacity: 0, ...from },
      {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: options.duration ?? 0.75,
        stagger: options.stagger ?? 0.08,
        ease: options.ease ?? 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger,
          start: options.start ?? 'top 82%',
          once: true,
        },
      },
    );
  }

  revealOn('#about', '[data-anim="about-text"] > *', { x: -22 * d }, { stagger: 0.07 });
  revealOn('#about', '[data-anim="about-card"]', { x: 34 * d }, { duration: 0.9 });
  revealOn('#projects', '[data-anim="project"]', { x: 30 * d, y: 16 }, { stagger: 0.09 });
  revealOn('#skills', '[data-anim="skill"]', { y: 24 * d }, { stagger: 0.07 });
  revealOn('#experience', '[data-anim="timeline-item"]', { y: 22 * d }, { stagger: 0.12, duration: 0.7 });
  revealOn('#credentials', '[data-anim="credential"]', { y: 20 * d }, { stagger: 0.07 });
  revealOn('#contact', '[data-anim="contact"]', { y: 16 * d, scale: 0.985 }, { duration: 0.8 });

  /* Timeline rail draws down once as the section arrives. */
  const rail = document.querySelector('[data-anim="timeline-rail"]');
  if (rail) {
    gsap.fromTo(
      rail,
      { scaleY: 0 },
      {
        scaleY: 1,
        duration: 1.1,
        ease: 'power2.out',
        transformOrigin: 'top center',
        scrollTrigger: { trigger: '#experience', start: 'top 80%', once: true },
      },
    );
  }

  /* Trigger positions must be measured after webfonts and the hero image
     settle, otherwise reveals fire at the wrong scroll offset. */
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh).catch(() => {});
  window.addEventListener('load', refresh, { once: true });

  /* While the preloader holds the scroll lock the document is not scrollable,
     so every offset measured during that window is wrong. Re-measure the
     moment the sheet is actually gone. */
  if (document.querySelector('[data-boot]')) {
    window.addEventListener('zafril:teardown', refresh, { once: true });
  }
}
