import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollToPlugin);

// Плавний перехід до блоку за посиланням на кшталт «#pricing». Що далі блок, то довше, але в розумних межах
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let moving: gsap.core.Tween | undefined;

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  const target = link && document.getElementById(link.hash.slice(1));
  if (!target || reduced.matches) return;

  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  // Клавіатура й читач з екрана далі йдуть від нового блоку, як і зі звичайним посиланням
  target.tabIndex = -1;
  target.style.outline = 'none';
  target.focus({ preventScroll: true });

  const screens = Math.abs(target.getBoundingClientRect().top) / window.innerHeight;
  moving?.kill();
  moving = gsap.to(window, {
    scrollTo: { y: target, offsetY: document.querySelector<HTMLElement>('.header')?.offsetHeight ?? 0, autoKill: false }, // не ховаємо заголовок під шапку
    duration: gsap.utils.clamp(0.8, 2, 0.8 + screens * 0.12),
    ease: 'power2.inOut',
  });
});

// Людина почала гортати сама — не заважаємо
['wheel', 'touchstart', 'keydown'].forEach((type) => window.addEventListener(type, () => moving?.kill(), { passive: true }));
