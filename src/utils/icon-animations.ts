import { gsap } from 'gsap';

type Timeline = gsap.core.Timeline;
type Build = (timeline: Timeline, part: (name: string) => HTMLElement[]) => void;

// Кожен рух починається й закінчується тим самим малюнком, тому його можна повторювати без стрибків.
// М'який розгін і м'яка зупинка — для всіх рухів
const SOFT = 'sine.inOut';
const SETTLE = 'power2.inOut';

const wrappers = (targets: HTMLElement[]) => targets.map((target) => target.parentElement!);

// Деталі по черзі зменшуються й повертаються
const pop = (timeline: Timeline, targets: HTMLElement[], at: number, each = 0.12) =>
  timeline
    .to(targets, { scale: 0.35, duration: 0.4, ease: SOFT, stagger: each }, at)
    .to(targets, { scale: 1, duration: 0.65, ease: SOFT, stagger: each }, at + 0.4);

// Лінія плавно зникає за своїм рухом і промальовується наново зліва направо
const draw = (timeline: Timeline, targets: HTMLElement[], at: number, duration = 1.1) =>
  timeline
    .fromTo(
      wrappers(targets),
      { clipPath: 'inset(-20% -20% -20% 0%)' },
      { clipPath: 'inset(-20% -20% -20% 120%)', duration: 0.5, ease: SOFT, immediateRender: false },
      at,
    )
    .fromTo(
      wrappers(targets),
      { clipPath: 'inset(-20% 100% -20% 0%)' },
      { clipPath: 'inset(-20% -20% -20% 0%)', duration, ease: SETTLE, immediateRender: false },
      at + 0.5,
    );

const icons: Record<string, Build> = {
  // Гори промальовуються, плитки оживають по черзі
  'skills/icon-portfolio.png': (timeline, part) => {
    pop(timeline, part('dot'), 0, 0.07);
    draw(timeline, part('draw'), 0.1);
    pop(timeline, part('tile'), 0.5, 0.16);
  },
  // Графік у вікні росте
  'skills/icon-design.png': (timeline, part) => {
    pop(timeline, part('dot'), 0, 0.1);
    draw(timeline, part('draw'), 0.15, 1.2);
  },
  // Дужки розсуваються, зірка крутиться
  'skills/icon-code.png': (timeline, part) => {
    timeline
      .to(part('left'), { xPercent: -4, duration: 0.6, ease: SOFT }, 0)
      .to(part('right'), { xPercent: 4, duration: 0.6, ease: SOFT }, 0)
      .to(part('slash'), { rotation: 8, duration: 0.6, ease: SOFT }, 0)
      .to([...part('left'), ...part('right')], { xPercent: 0, duration: 0.9, ease: SOFT }, 0.7)
      .to(part('slash'), { rotation: 0, duration: 0.9, ease: SOFT }, 0.7)
      .to(part('star'), { scale: 0.7, duration: 0.7, ease: SOFT }, 0.1)
      .to(part('star'), { scale: 1, duration: 0.7, ease: SOFT }, 0.8)
      .fromTo(part('star'), { rotation: 0 }, { rotation: 360, duration: 1.4, ease: SETTLE, immediateRender: false }, 0.1);
  },
  // Людина з лупою роззирається. Рухається вся іконка разом із променями, щоб лінії не розривалися
  'skills/icon-clients.png': (timeline, part) => {
    const whole = wrappers([...part('base'), ...part('ray')]);
    timeline
      .to(whole, { xPercent: 3, rotation: 4, duration: 0.55, ease: SOFT }, 0)
      .to(whole, { xPercent: -3, rotation: -4, duration: 0.75, ease: SOFT })
      .to(whole, { xPercent: 0, rotation: 0, duration: 0.6, ease: SOFT });
  },
  // Руки двічі струшуються: «домовились»
  'skills/icon-sales.png': (timeline, part) => {
    const hands = part('hands');
    timeline
      .to(hands, { yPercent: -5, rotation: -3, duration: 0.4, ease: SOFT }, 0)
      .to(hands, { yPercent: 4, rotation: 2.5, duration: 0.36, ease: SOFT })
      .to(hands, { yPercent: -3, rotation: -2, duration: 0.36, ease: SOFT })
      .to(hands, { yPercent: 2, rotation: 1.2, duration: 0.34, ease: SOFT })
      .to(hands, { yPercent: 0, rotation: 0, duration: 0.45, ease: SOFT });
  },
  // Стовпчики виростають один за одним, стрілка піднімається вгору
  'skills/icon-growth.png': (timeline, part) => {
    timeline
      .to(part('bar'), { scaleY: 0.25, duration: 0.5, ease: SOFT }, 0)
      .to(part('bar'), { scaleY: 1, duration: 0.8, ease: SETTLE, stagger: 0.18 }, 0.5);
    draw(timeline, part('draw'), 0, 1.2);
    timeline
      .to(part('draw'), { xPercent: 1.5, yPercent: -3, duration: 0.35, ease: SOFT }, 1.6)
      .to(part('draw'), { xPercent: 0, yPercent: 0, duration: 0.5, ease: SOFT }, 1.95);
  },
  // Рупор здригається на кожному «слові»
  'mentor/megaphone.png': (timeline, part) => {
    [0, 0.62, 1.24].forEach((at) => {
      timeline
        .to(part('horn'), { scale: 1.04, rotation: -2.5, duration: 0.26, ease: SOFT }, at)
        .to(part('horn'), { scale: 1, rotation: 0, duration: 0.36, ease: SOFT }, at + 0.26);
    });
  },
  // Літачок ледь відступає, злітає вперед і плавно повертається
  'format/plane.png': (timeline, part) => {
    timeline
      .to(part('base'), { xPercent: -5, yPercent: 5, rotation: 4, duration: 0.4, ease: SOFT }, 0)
      .to(part('base'), { xPercent: 16, yPercent: -20, rotation: -8, duration: 0.65, ease: SOFT })
      .to(part('base'), { xPercent: 0, yPercent: 0, rotation: 0, duration: 0.75, ease: SOFT });
  },
  // Палець піднімається: «клас!»
  'format/thumb.png': (timeline, part) => {
    timeline
      .to(part('base'), { yPercent: 4, rotation: 7, duration: 0.4, ease: SOFT }, 0)
      .to(part('base'), { yPercent: -9, rotation: -12, scale: 1.08, duration: 0.6, ease: SOFT })
      .to(part('base'), { yPercent: 0, rotation: 0, scale: 1, duration: 0.7, ease: SOFT });
  },
};

// Коли саме спалахують промені
const RAYS: Record<string, number[]> = {
  'skills/icon-sales.png': [0.35, 1.05],
  'skills/icon-growth.png': [1.3],
  'mentor/megaphone.png': [0, 0.62, 1.24],
};
const RAY_STEP = 0.04;

// Промінь стискається до іконки, м'яко витягується назовні й повертається на місце
function burst(timeline: Timeline, rays: HTMLElement[], at: number) {
  rays.forEach((ray, i) => {
    const [x, y] = ray.parentElement!.dataset.dir!.split(' ').map(Number);
    const start = at + i * RAY_STEP;
    timeline
      .to(ray, { scale: 0.45, duration: 0.18, ease: SOFT }, start)
      .to(ray, { scale: 1.08, xPercent: x * 3, yPercent: y * 3, duration: 0.2, ease: SOFT }, start + 0.18)
      .to(ray, { scale: 1, xPercent: 0, yPercent: 0, duration: 0.16, ease: SOFT }, start + 0.38);
  });
}

function build(timeline: Timeline, icon: HTMLElement) {
  const name = icon.dataset.icon!;
  const part = (key: string) => [...icon.querySelectorAll<HTMLElement>(`[data-part="${key}"] > .part`)];
  icons[name](timeline, part);
  (RAYS[name] ?? [0.1, 0.9]).forEach((at) => burst(timeline, part('ray'), at));
  return timeline;
}

// Керування повтором: start — рух повторюється, stop — дограє до кінця і завмирає у звичайному вигляді
function loop(pause: number, fill: (timeline: Timeline) => void) {
  let active = false;
  const timeline = gsap.timeline({
    paused: true,
    repeat: -1,
    repeatDelay: pause,
    onRepeat: () => {
      if (!active) timeline.pause(0);
    },
  });
  fill(timeline);

  return {
    start() {
      active = true;
      timeline.play();
    },
    stop() {
      active = false;
    },
  };
}

// Лампочка: двічі блимає, плавно засвічується, і по колу розходяться промені.
// Одразу після виклику вона вимкнена, в кінці — така, як у макеті. --glow — сяйво, його малює CSS секції
export function switchOn(icon: HTMLElement) {
  const part = (key: string) => [...icon.querySelectorAll<HTMLElement>(`[data-part="${key}"] > .part`)];
  const lamp = [...part('glass'), ...part('filament')];

  gsap.set(lamp, { opacity: 0.3 });
  gsap.set(part('ray'), { opacity: 0, scale: 0.3 });
  gsap.set(icon, { '--glow': 0 });

  return gsap
    .timeline({ paused: true })
    .to(part('filament'), { opacity: 1, duration: 0.09, ease: SOFT }, 0.7)
    .to(lamp, { opacity: 0.7, duration: 0.09, ease: SOFT }, 0.72)
    .to(lamp, { opacity: 0.3, duration: 0.14, ease: SOFT }, 0.84)
    .to(lamp, { opacity: 0.85, duration: 0.1, ease: SOFT }, 1.12)
    .to(lamp, { opacity: 0.4, duration: 0.18, ease: SOFT }, 1.24)
    .to(lamp, { opacity: 1, duration: 0.7, ease: SOFT }, 1.55)
    .to(icon, { '--glow': 1, duration: 0.7, ease: SOFT }, 1.55)
    .to(part('ray'), { opacity: 1, scale: 1, duration: 0.6, ease: SOFT, stagger: 0.04 }, 1.65)
    .to(icon, { '--glow': 0, duration: 1.4, ease: SOFT }, 2.6);
}

// Малюнок з'являється так, ніби його ведуть маркером: лінія за лінією, довші — довше.
// Лінії сховані одразу після виклику, а не з початком анімації, інакше готовий малюнок встигне блимнути
export function drawIcon(icon: Element, duration = 1.6, paused = true) {
  const strokes = [...icon.querySelectorAll<SVGPathElement>('.stroke')];
  const lengths = strokes.map((stroke) => stroke.getTotalLength());
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const timeline = gsap.timeline({ paused });
  let start = 0;

  gsap.set(strokes, { opacity: 0 });
  strokes.forEach((stroke, i) => {
    const time = (duration * lengths[i]) / total;
    timeline
      .set(stroke, { opacity: 1 }, start + 0.001)
      .fromTo(stroke, { strokeDasharray: '0 2' }, { strokeDasharray: '1 2', duration: time, ease: SOFT }, start);
    start += time;
  });
  return timeline;
}

// Програє анімацію один раз, коли іконку вже добре видно. Повертає функцію, що вимикає стеження
export function playInView(icon: Element, timeline: Timeline) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      timeline.play();
    },
    { threshold: 0.6 },
  );
  observer.observe(icon);
  return () => observer.disconnect();
}

export const animateIcon = (icon: HTMLElement, pause = 0.6) => loop(pause, (timeline) => build(timeline, icon));

// Іконки оживають по черзі, кожна через gap секунд після початку попередньої, і потім по колу
export const animateInTurn = (list: HTMLElement[], gap = 2) =>
  loop(0, (timeline) => {
    list.forEach((icon, i) => timeline.add(build(gsap.timeline(), icon), i * gap));
    timeline.to({}, { duration: 0 }, list.length * gap); // остання іконка теж витримує паузу
  });
