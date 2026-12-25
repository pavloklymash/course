import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// М'яка поява при скролі.
// data-reveal — блок з'являється цілим, data-reveal-group — діти блоку з'являються по черзі,
// data-reveal-group="carousel" — те саме, але на телефоні це стрічка, і вона з'являється цілою
const SHIFT = 30; // px макета
const DURATION = 0.6;
const STAGGER = 0.1;

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const unit = window.innerWidth / (window.innerWidth < 768 ? 375 : 1920);

  const reveal = (elements: HTMLElement[]) => {
    // Те, що вже на екрані (або вище після перезавантаження), не ховаємо, щоб не блимало
    const hidden = elements.filter((element) => element.getBoundingClientRect().top >= window.innerHeight);
    if (!hidden.length) return;

    const tweens = new Map<Element, gsap.core.Tween>(
      hidden.map((element) => {
        // У деяких елементів своя прозорість і свій transform, до них і повертаємось
        const opacity = getComputedStyle(element).opacity;
        const y = Number(gsap.getProperty(element, 'y'));

        // Ховаємо одразу окремою командою. gsap.from разом із clearProps стирає прихований стан ще до появи:
        // блок уже видно, а коли до нього докрутили, він зникає і з'являється знову
        gsap.set(element, { opacity: 0, y: y + SHIFT * unit, force3D: false });
        const tween = gsap.to(element, {
          opacity,
          y,
          duration: DURATION,
          ease: 'power2.out',
          paused: true,
          force3D: false, // без окремого шару відеокарти: його зняття в кінці помітно блимає на тексті
          clearProps: 'opacity,transform',
        });
        return [element, tween];
      }),
    );

    ScrollTrigger.batch(hidden, {
      // футер стоїть у самому низу й вище може не піднятися
      start: hidden[0].closest('footer') ? 'top bottom' : 'top 90%',
      once: true,
      onEnter: (batch) => batch.forEach((element, i) => gsap.delayedCall(i * STAGGER, () => tweens.get(element)!.play())),
    });
  };

  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => reveal([element]));
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    const whole = group.dataset.revealGroup === 'carousel' && window.innerWidth < 768;
    reveal(whole ? [group] : ([...group.children] as HTMLElement[]));
  });

  // Акордеони міняють висоту сторінки — перераховуємо, де що з'являється
  let height = document.body.offsetHeight;
  const refresh = gsap.delayedCall(0.2, () => ScrollTrigger.refresh(true)).pause();
  const observer = new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return;
    height = document.body.offsetHeight;
    refresh.restart(true);
  });
  observer.observe(document.body);

  return () => observer.disconnect();
});
