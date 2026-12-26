import { gsap } from 'gsap';

// Рука на першому екрані піднімає телефон рівно й повертає назад. Фото руки натягнуте на сітку (WebGL2):
// долоня рухається разом із телефоном, передпліччя йде за нею і трохи гнеться в зап'ястку, пальці на мить послаблюють хват.
// Усі числа — у px макета відносно лівого верхнього кута руки.
const WIDTH = 791.1;
const HEIGHT = 689.1;
const MARGIN = 0.2; // полотно ширше за руку з кожного боку, щоб рух не обрізався (так само в CSS)
const PIVOT = [359, 390];
const WRIST = [260, 600]; // де згинається зап'ясток
const ARM = 0.4; // яку частину повороту долоні робить передпліччя
const TILT = 11.31; // нахил телефона в градусах
// Зсув, після якого рівний телефон стоїть посередині між «который» і «меняет», а на телефоні — по центру екрана під стрілкою
const SHIFT = { desktop: [-86.7, 2.8], mobile: [-74.5, -47.2] };
const PHONE = [562.55, 175.1]; // центр телефона
const PLAY = [569, 162]; // центр кнопки
const THUMB_EDGE = 0.502; // лівіше — великий палець, він поверх телефона
const COLUMNS = 48;
const ROWS = 42;

const VERTEX = `#version 300 es
precision highp float;
in vec2 point;
uniform float pose, arm, sway, thumb;
uniform vec2 shift;
uniform vec4 fingers;
out vec2 uv;
const vec2 size = vec2(${WIDTH}, ${HEIGHT}), pivot = vec2(${PIVOT}), wrist = vec2(${WRIST});
vec2 turn(vec2 p, vec2 center, float amount) {
  float a = radians(${TILT}) * amount;
  vec2 d = p - center;
  return center + vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a));
}
float near(vec2 p, vec2 tip, vec2 reach) { vec2 d = (p - tip) / reach; return exp(-dot(d, d)); }
void main() {
  uv = point;
  vec2 p = point * size;
  // Дві жорсткі частини, як у справжньої руки: долоня з телефоном і передпліччя. З'єднані в зап'ястку, тому нічого не стискається
  vec2 palm = turn(p, pivot, pose) + shift * pose;
  vec2 joint = turn(wrist, pivot, pose) + shift * pose;
  vec2 forearm = joint + turn(p, wrist, arm * ${ARM}) - wrist;
  float weight = smoothstep(-80.0, 120.0, dot(p - wrist, vec2(0.78, -0.62)));
  vec2 moved = mix(forearm, palm, weight) + vec2(0.0, sway);
  moved += vec2(-9.0, -5.0) * thumb * near(p, vec2(345.0, 60.0), vec2(70.0, 130.0));
  float grip = fingers.x * near(p, vec2(700.0, 25.0), vec2(95.0, 50.0)) + fingers.y * near(p, vec2(765.0, 150.0), vec2(95.0, 45.0))
    + fingers.z * near(p, vec2(760.0, 268.0), vec2(95.0, 45.0)) + fingers.w * near(p, vec2(765.0, 395.0), vec2(95.0, 50.0));
  moved += vec2(9.0, -3.0) * grip;
  vec2 screen = (moved / size + ${MARGIN}) / ${1 + 2 * MARGIN};
  gl_Position = vec4(screen.x * 2.0 - 1.0, 1.0 - screen.y * 2.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D picture;
uniform float edge;
out vec4 color;
void main() {
  if (uv.x > edge) discard;
  color = texture(picture, uv);
}`;

type State = { pose: number; arm: number; sway: number; thumb: number; f0: number; f1: number; f2: number; f3: number };

function createLayer(canvas: HTMLCanvasElement, picture: HTMLImageElement, edge: number) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true });
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const triangles: number[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLUMNS; x++) {
      const [left, right, top, bottom] = [x / COLUMNS, (x + 1) / COLUMNS, y / ROWS, (y + 1) / ROWS];
      triangles.push(left, top, right, top, left, bottom, right, top, right, bottom, left, bottom);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(triangles), gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, 'point');
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const places = { pose: uniform('pose'), arm: uniform('arm'), sway: uniform('sway'), shift: uniform('shift'), thumb: uniform('thumb'), fingers: uniform('fingers') };
  gl.uniform1f(uniform('edge'), edge);

  return (state: State, shift: number[]) => {
    const ratio = Math.min(window.devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(places.pose, state.pose);
    gl.uniform1f(places.arm, state.arm);
    gl.uniform1f(places.sway, state.sway);
    gl.uniform2f(places.shift, shift[0], shift[1]);
    gl.uniform1f(places.thumb, state.thumb);
    gl.uniform4f(places.fingers, state.f0, state.f1, state.f2, state.f3);
    gl.drawArrays(gl.TRIANGLES, 0, triangles.length / 2);
  };
}

export function handPose(hero: HTMLElement) {
  const find = <T extends HTMLElement>(selector: string) => hero.querySelector<T>(selector)!;
  const picture = find<HTMLImageElement>('.hand');
  const canvases = [find<HTMLCanvasElement>('.hand-live'), find<HTMLCanvasElement>('.hand-live-front')];
  const followers = [
    { element: find('.phone'), at: PHONE, turns: true },
    { element: find('.phone-shadow'), at: PHONE, turns: true },
    { element: find('.play'), at: PLAY, turns: false },
  ];
  const state: State = { pose: 0, arm: 0, sway: 0, thumb: 0, f0: 0, f1: 0, f2: 0, f3: 0 };
  let layers: ReturnType<typeof createLayer>[] | undefined;
  let timeline: gsap.core.Timeline | undefined;
  let sway: gsap.core.Tween | undefined;
  let live = false;

  const draw = () => {
    if (!live) return;
    const shift = window.innerWidth < 768 ? SHIFT.mobile : SHIFT.desktop;
    layers!.forEach((layer) => layer!(state, shift));
    const unit = picture.clientWidth / WIDTH;
    const angle = (TILT * state.pose * Math.PI) / 180;
    followers.forEach(({ element, at, turns }) => {
      const x = at[0] - PIVOT[0];
      const y = at[1] - PIVOT[1];
      const left = PIVOT[0] + x * Math.cos(angle) - y * Math.sin(angle) + shift[0] * state.pose - at[0];
      const top = PIVOT[1] + x * Math.sin(angle) + y * Math.cos(angle) + shift[1] * state.pose + state.sway - at[1];
      element.style.translate = `${left * unit}px ${top * unit}px`;
      if (turns) element.style.rotate = `${TILT * state.pose}deg`;
    });
  };

  // Поки рука спокійна, на сторінці звичайне фото. Полотно вмикаємо лише на час руху
  const setLive = (next: boolean) => {
    live = next;
    hero.classList.toggle('hand-moves', next);
    if (next) return draw();
    followers.forEach(({ element }) => ['translate', 'rotate'].forEach((name) => element.style.removeProperty(name)));
  };

  window.addEventListener('resize', draw);

  const start = () => {
    timeline?.kill();
    sway?.kill();
    timeline = gsap.timeline({ onUpdate: draw });
    return timeline;
  };
  // Пальці по черзі послаблюють хват і знову стискають телефон
  const regrip = (motion: gsap.core.Timeline) => {
    motion.to(state, { thumb: 1, duration: 0.3, ease: 'sine.out' }, 0.08).to(state, { thumb: 0, duration: 0.4, ease: 'power2.inOut' }, 0.6);
    ['f0', 'f1', 'f2', 'f3'].forEach((finger, i) => {
      motion
        .to(state, { [finger]: 1, duration: 0.28, ease: 'sine.out' }, 0.1 + i * 0.06)
        .to(state, { [finger]: 0, duration: 0.38, ease: 'power2.inOut' }, 0.5 + i * 0.08);
    });
  };

  return {
    raise() {
      if (!picture.complete || !picture.naturalWidth) return;
      layers ??= [createLayer(canvases[0], picture, 2), createLayer(canvases[1], picture, THUMB_EDGE)];
      if (layers.some((layer) => !layer)) return;
      setLive(true);
      const motion = start();
      // Легкий замах, підйом, крихітний перебір і спокій
      motion
        .to(state, { pose: '-=0.08', duration: 0.2, ease: 'sine.inOut' }, 0)
        .to(state, { pose: 1.04, duration: 0.75, ease: 'power2.inOut' }, 0.2)
        .to(state, { pose: 1, duration: 0.45, ease: 'sine.inOut' }, 0.95)
        .to(state, { arm: 1, duration: 1.05, ease: 'power2.inOut' }, 0.35); // передпліччя трохи відстає від долоні
      regrip(motion);
      // Поки йде відео, рука ледь помітно дихає
      motion.call(() => {
        sway = gsap.to(state, { sway: 3, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: draw });
      });
    },
    lower() {
      if (!live) return;
      const motion = start();
      motion
        .to(state, { sway: 0, duration: 0.4, ease: 'sine.out' }, 0)
        .to(state, { pose: -0.03, duration: 0.85, ease: 'power2.inOut' }, 0.1)
        .to(state, { pose: 0, duration: 0.4, ease: 'sine.inOut' }, 0.95)
        .to(state, { arm: 0, duration: 1.1, ease: 'power2.inOut' }, 0.25);
      regrip(motion);
      motion.call(() => setLive(false));
    },
  };
}
