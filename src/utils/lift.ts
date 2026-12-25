import { gsap } from 'gsap';

// При наведенні картка піднімається, трохи змінює нахил і тягнеться за курсором
const TURN = [-2.6, 2.8, -3]; // градуси, для кожної картки свій бік
const LIFT = 0.03; // частка висоти картки
const PULL = 0.035; // наскільки картка йде за курсором

// Наведення ловить нерухома картка, а рухається .sheet усередині — так картка не тремтить на краю
export function liftCards(selector: string) {
  gsap.matchMedia().add('(hover: hover) and (min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    gsap.utils.toArray<HTMLElement>(selector).forEach((card, i) => {
      const sheet = card.querySelector<HTMLElement>('.sheet')!;
      const settle = { duration: 0.7, ease: 'power3.out' };
      const x = gsap.quickTo(sheet, 'x', settle);
      const y = gsap.quickTo(sheet, 'y', settle);

      const move = (event: PointerEvent) => {
        const box = card.getBoundingClientRect();
        x((event.clientX - box.left - box.width / 2) * PULL);
        y((event.clientY - box.top - box.height / 2) * PULL - box.height * LIFT);
      };
      const enter = (event: PointerEvent) => {
        gsap.to(sheet, { rotation: TURN[i % TURN.length], scale: 1.025, duration: 0.8, ease: 'back.out(2.2)', overwrite: 'auto' });
        move(event);
      };
      const leave = () => {
        gsap.to(sheet, { rotation: 0, scale: 1, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
        x(0);
        y(0);
      };

      card.addEventListener('pointerenter', enter, options);
      card.addEventListener('pointermove', move, options);
      card.addEventListener('pointerleave', leave, options);
    });

    return () => listeners.abort();
  });
}
