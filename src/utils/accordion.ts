import { gsap } from 'gsap';

interface Item {
  root: HTMLElement;
  button: HTMLElement;
  body: HTMLElement;
  cross: HTMLElement;
}

const DURATION = 0.8;
const EASE = 'power3.inOut';

// Список, у якому відкритий лише один пункт: новий відкривається, попередній одночасно закривається.
// Закритий стан (height: 0, visibility: hidden, плюс повернутий на -45°) задає CSS самої секції.
// Пункт, який CSS лишила видимим, відкритий одразу.
// reveal — разом із відкриттям прокручуємо сторінку так, щоб пункт було видно повністю
export function accordion(items: Item[], { reveal = false } = {}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current: { root: HTMLElement; body: HTMLElement; close: (keepPlace?: boolean) => void } | null = null;
  let scrolling: gsap.core.Tween | undefined;

  const stopScrolling = () => {
    if (!scrolling) return;
    scrolling.kill();
    scrolling = undefined;
    document.documentElement.style.overflowAnchor = '';
  };
  // Людина почала гортати сама — не заважаємо
  if (reveal) ['wheel', 'touchstart'].forEach((type) => window.addEventListener(type, stopScrolling, { passive: true }));

  // Рахуємо до початку руху, поки висоти ще старі. closing — висота, на яку пункт підніметься, бо вище закривається попередній
  const placeFor = (root: HTMLElement, body: HTMLElement, closing: number) => {
    const from = window.scrollY;
    const gap = window.innerHeight * 0.03;
    const box = root.getBoundingClientRect();
    const top = box.top + from - closing;
    const bottom = top + box.height - body.offsetHeight + body.scrollHeight;
    // Вміщається на екран — зсуваємо рівно настільки, щоб було видно весь; ні — ставимо заголовок угорі
    const highest = top - gap - (document.querySelector<HTMLElement>('.header')?.offsetHeight ?? 0); // нижче закріпленої шапки
    return Math.max(0, Math.min(highest, Math.max(from - closing, bottom + gap - window.innerHeight)));
  };

  const scrollTo = (to: number) => {
    stopScrolling();
    document.documentElement.style.overflowAnchor = 'none';
    const state = { y: window.scrollY };
    // Той самий час і плавність, що й у висоти пунктів, тому все рухається як одне ціле
    scrolling = gsap.to(state, {
      y: to,
      duration: reduced.matches ? 0 : DURATION,
      ease: EASE,
      onUpdate: () => window.scrollTo({ top: state.y, behavior: 'instant' }),
      onComplete: stopScrolling,
    });
  };

  items.forEach(({ root, button, body, cross }) => {
    let open = getComputedStyle(body).visibility === 'visible';

    button.setAttribute('aria-expanded', String(open));
    gsap.set(cross, { rotation: open ? 90 : -45 });

    // keepPlace — прокручуємо сторінку разом із закриттям, щоб натиснутий нижче заголовок не втік з-під курсора
    const toggle = (next: boolean, keepPlace = false) => {
      open = next;
      const startHeight = body.offsetHeight;
      let scrolled = 0;
      // Власне утримання місця в браузері вимикаємо, інакше сторінка зсунеться двічі
      if (keepPlace) document.documentElement.style.overflowAnchor = 'none';
      button.setAttribute('aria-expanded', String(open));
      const timing = { duration: reduced.matches ? 0 : DURATION, ease: EASE, overwrite: true };

      gsap.set(body, { visibility: 'visible' });
      gsap.to(body, {
        ...timing,
        height: open ? 'auto' : 0,
        onUpdate: () => {
          if (!keepPlace) return;
          const shift = Math.round(startHeight - body.getBoundingClientRect().height) - scrolled;
          scrolled += shift;
          window.scrollBy({ top: -shift, behavior: 'instant' });
        },
        onComplete: () => {
          if (keepPlace) document.documentElement.style.overflowAnchor = '';
          if (!open) gsap.set(body, { visibility: 'hidden' });
        },
      });
      // Плюс прокручується і стає хрестиком
      gsap.to(cross, { ...timing, rotation: open ? 90 : -45 });
    };
    const close = (keepPlace?: boolean) => toggle(false, keepPlace);
    if (open) current = { root, body, close };

    button.addEventListener('click', () => {
      if (open) {
        stopScrolling();
        close();
        current = null;
        return;
      }
      // Заголовок зсунеться, лише якщо попередній пункт стоїть вище в тому ж стовпчику
      const above =
        current?.root.parentElement === root.parentElement &&
        Boolean(current.root.compareDocumentPosition(root) & Node.DOCUMENT_POSITION_FOLLOWING);
      const closing = above ? current!.body.offsetHeight : 0;
      const place = reveal ? placeFor(root, body, closing) : null;
      current?.close(above && !reveal);
      current = { root, body, close };
      toggle(true);
      if (place !== null) scrollTo(place);
    });
  });
}
