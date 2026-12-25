import { gsap } from 'gsap';

const NUMBER = /\d[\d\s]*\d|\d/;
const LETTERS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ';

// Число рахується від нуля; усе навколо нього («K+», « €», « лет») стоїть на місці
function count(element: HTMLElement, text: string, digits: string) {
  const [before, after] = text.split(digits);
  const target = Number(digits.replace(/\D/g, ''));
  const spaced = /\s/.test(digits);
  const state = { value: 0 };
  return gsap.to(state, {
    value: target,
    duration: target < 20 ? 1.2 : 2,
    ease: 'power2.out',
    onUpdate: () => {
      const number = String(Math.round(state.value));
      element.textContent = before + (spaced ? number.replace(/\B(?=(\d{3})+$)/g, ' ') : number) + after;
    },
  });
}

// Слово перебирає випадкові літери й зліва направо складається в правильне
function scramble(element: HTMLElement, text: string) {
  const state = { progress: 0 };
  let shown = -1;
  return gsap.to(state, {
    progress: 1,
    duration: 1.8,
    ease: 'power1.inOut',
    onUpdate: () => {
      const frame = Math.floor(state.progress * 26); // літери міняються помірно, а не щокадру
      if (frame === shown && state.progress < 1) return;
      shown = frame;
      const ready = Math.floor(state.progress * (text.length + 1));
      element.textContent = [...text]
        .map((letter, i) => (i < ready || state.progress === 1 ? letter : gsap.utils.random([...LETTERS])))
        .join('');
    },
  });
}

// Програє один раз, коли цифри з'являються на екрані
export function animateStats(elements: HTMLElement[]) {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const texts = new Map(elements.map((element) => [element, element.textContent!.trim()]));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
          const element = target as HTMLElement;
          const text = texts.get(element)!;
          const digits = text.match(NUMBER)?.[0];
          observer.unobserve(element);
          (digits ? count(element, text, digits) : scramble(element, text)).delay(i * 0.1).then(() => {
            element.textContent = text;
            element.style.minWidth = '';
          });
        });
      },
      { threshold: 0.6 },
    );
    elements.forEach((element) => {
      // Поки блок нижче екрана, ставимо початковий вигляд. Ширину тримаємо остаточну, щоб сусідні елементи не рухалися
      if (element.getBoundingClientRect().top >= window.innerHeight) {
        element.style.minWidth = `${element.offsetWidth / parseFloat(getComputedStyle(element).fontSize)}em`;
        const text = texts.get(element)!;
        element.textContent = NUMBER.test(text)
          ? text.replace(NUMBER, '0')
          : [...text].map(() => gsap.utils.random([...LETTERS])).join('');
      }
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
      texts.forEach((text, element) => (element.textContent = text));
    };
  });
}
