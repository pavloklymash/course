// Стрічка картинок на внутрішній поверхні циліндра (WebGL2): у центрі майже рівна,
// до країв екрана картинки вигинаються й вищають. На телефоні так само, але вигин підібрано так, щоб робота читалась.
// Розміри — у px відповідного макета.
interface Look {
  width: number; // ширина макета
  radius: number; // що менший радіус, то сильніший вигин
  camera: number; // відстань до стіни циліндра в центрі
  slideWidth: number;
  slideHeight: number;
  gap: number;
  corner: number;
  side: number; // розмір сусідніх картинок відносно центральної
}
const DESKTOP: Look = {
  width: 1920,
  radius: 1000,
  camera: 1060,
  slideWidth: 655, // з урахуванням вигину зберігає пропорції обкладинки 785 × 612
  slideHeight: 500,
  gap: 36,
  corner: 7,
  side: 1,
};
const MOBILE: Look = {
  width: 375,
  radius: 300,
  camera: 318,
  slideWidth: 276, // з урахуванням вигину займає на екрані 295
  slideHeight: 217, // у центрі; до країв картинки виростає до 240
  gap: 15,
  corner: 2.6,
  side: 1,
};
const SEGMENTS = 64;

const VERTEX = `#version 300 es
precision highp float;
in vec2 corner;
uniform float center, scale, canvasHeight, width, radius, camera;
uniform vec2 slide;
out vec2 uv;
void main() {
  uv = corner;
  float angle = (center + (corner.x - 0.5) * slide.x * scale) / radius;
  float depth = camera - radius * (1.0 - cos(angle));
  float w = depth / camera;
  gl_Position = vec4(
    radius * sin(angle) * 2.0 / width,
    (0.5 - corner.y) * slide.y * scale * 2.0 / canvasHeight,
    0.0, w);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D picture;
uniform vec2 slide;
uniform float radiusOfCorner;
out vec4 color;
void main() {
  vec2 p = abs(uv - 0.5) * slide - slide * 0.5 + radiusOfCorner;
  float edge = length(max(p, 0.0)) + min(max(p.x, p.y), 0.0) - radiusOfCorner;
  float alpha = clamp(-edge / max(fwidth(edge), 0.0001), 0.0, 1.0);
  color = vec4(texture(picture, uv).rgb * alpha, alpha);
}`;

export function createCurvedGallery(canvas: HTMLCanvasElement, images: HTMLImageElement[]) {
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

  const strip = new Float32Array((SEGMENTS + 1) * 4);
  for (let i = 0; i <= SEGMENTS; i++) strip.set([i / SEGMENTS, 0, i / SEGMENTS, 1], i * 4);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
  const textures = images.map((image) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return texture;
  });

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const center = uniform('center');
  const scale = uniform('scale');
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let position = 0;
  let look = DESKTOP;

  // Відстань від центру екрана до картинки, що стоїть за distance картинок від центральної
  function offsetOf(distance: number) {
    const first = (look.slideWidth * (1 + look.side)) / 2 + look.gap; // від центральної до сусідньої
    const next = look.slideWidth * look.side + look.gap; // між меншими картинками
    const steps = Math.abs(distance);
    return Math.sign(distance) * (Math.min(steps, 1) * first + Math.max(steps - 1, 0) * next);
  }

  // position — номер картинки в центрі, може бути дробовим, від'ємним і як завгодно великим
  function draw(next = position) {
    position = next;
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    const middle = Math.round(position);
    for (let i = middle - 2; i <= middle + 2; i++) {
      const offset = offsetOf(i - position);
      if (Math.abs(offset) - look.slideWidth / 2 > look.width * 0.6) continue; // за краєм екрана
      gl!.bindTexture(gl!.TEXTURE_2D, textures[((i % images.length) + images.length) % images.length]);
      gl!.uniform1f(center, offset);
      gl!.uniform1f(scale, 1 - Math.min(Math.abs(i - position), 1) * (1 - look.side));
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, (SEGMENTS + 1) * 2);
    }
  }

  new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    look = window.innerWidth < 768 ? MOBILE : DESKTOP;
    gl.uniform1f(uniform('width'), look.width);
    gl.uniform1f(uniform('radius'), look.radius);
    gl.uniform1f(uniform('camera'), look.camera);
    gl.uniform1f(uniform('radiusOfCorner'), look.corner);
    gl.uniform2f(uniform('slide'), look.slideWidth, look.slideHeight);
    gl.uniform1f(uniform('canvasHeight'), (canvas.height / canvas.width) * look.width);
    draw();
  }).observe(canvas);

  // На скільки картинок зсуває стрічку рух пальця чи мишки на pixels пікселів екрана
  const toSlides = (pixels: number) => ((pixels / canvas.clientWidth) * look.width) / offsetOf(1);

  return { draw, toSlides };
}
