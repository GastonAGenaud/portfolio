'use client';

import { useEffect, useRef, useState } from 'react';

type Props = {
  /** Image URL currently shown. Changing it plays the wave transition. */
  src: string;
  alt: string;
  /** How the image fills the canvas. */
  fit?: 'cover' | 'contain';
  /** +1 sweeps left to right, -1 right to left. */
  direction?: 1 | -1;
  /** Transition length in milliseconds. */
  duration?: number;
  /** Must position the element (relative, absolute…) and give it a size. */
  className?: string;
};

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// Two photos blended along a rippling front. Both are displaced by the same
// layered sine field, so the outgoing frame seems to dissolve into water and
// the incoming one settles out of it.
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec2 uRes;
uniform vec2 uFromSize;
uniform vec2 uToSize;
uniform float uProgress;
uniform float uTime;
uniform float uDir;
uniform float uContain;

vec2 fitUv(vec2 uv, vec2 img) {
  float ra = uRes.x / uRes.y;
  float ri = img.x / img.y;
  vec2 s = uContain > 0.5
    ? (ra > ri ? vec2(ra / ri, 1.0) : vec2(1.0, ri / ra))
    : (ra > ri ? vec2(1.0, ri / ra) : vec2(ra / ri, 1.0));
  return (uv - 0.5) * s + 0.5;
}

vec4 sampleImg(sampler2D tex, vec2 uv, vec2 img, float shift) {
  vec2 p = fitUv(uv, img);
  vec2 inside = step(vec2(0.0), p) * step(p, vec2(1.0));
  // Letterboxed images end at their edge; cropped ones stretch it instead,
  // so the ripple never pulls the background in from the sides.
  float a = uContain > 0.5 ? inside.x * inside.y : 1.0;
  p = clamp(p, vec2(0.0), vec2(1.0));
  vec2 o = vec2(shift, 0.0);
  vec3 c = vec3(
    texture2D(tex, p + o).r,
    texture2D(tex, p).g,
    texture2D(tex, p - o).b
  );
  return vec4(c * a, a);
}

void main() {
  float p = uProgress;
  float swell = sin(p * 3.14159265);

  float wave =
    sin(vUv.y * 11.0 + uTime * 2.1) * 0.55 +
    sin(vUv.y * 27.0 - uTime * 3.4 + vUv.x * 4.0) * 0.3 +
    sin(vUv.x * 7.0 + uTime * 1.3) * 0.15;

  // Position of the front, with a wavy edge.
  float x = uDir > 0.0 ? vUv.x : 1.0 - vUv.x;
  float front = p * 1.5 - 0.25 + wave * 0.07 * swell;
  float m = smoothstep(front - 0.22, front + 0.22, x);

  vec2 dFrom = vec2(wave * 0.06 * p * uDir, wave * 0.02 * p);
  vec2 dTo = vec2(-wave * 0.06 * (1.0 - p) * uDir, -wave * 0.02 * (1.0 - p));

  float shift = 0.006 * swell;
  vec4 a = sampleImg(uFrom, vUv + dFrom, uFromSize, shift);
  vec4 b = sampleImg(uTo, vUv + dTo, uToSize, shift);

  gl_FragColor = mix(b, a, m);
}`;

type Tex = { tex: WebGLTexture; w: number; h: number };

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Shows one image and plays a water-like ripple when `src` changes.
 * Falls back to a plain <img> without WebGL or with reduced motion.
 */
const WaveCanvas = ({
  src,
  alt,
  fit = 'cover',
  direction = 1,
  duration = 1400,
  className = '',
}: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  // Until the first frame is painted the <img> underneath stays visible.
  const [painted, setPainted] = useState(false);

  const api = useRef<{
    show: (url: string, dir: number, ms: number) => void;
  } | null>(null);
  const latest = useRef({ direction, duration });
  latest.current = { direction, duration };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const gl = reduced
      ? null
      : canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    if (!gl) {
      setFallback(true);
      return;
    }

    const compile = (type: number, source: string) => {
      const s = gl.createShader(type) as WebGLShader;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram() as WebGLProgram;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uni = {
      from: u('uFrom'),
      to: u('uTo'),
      res: u('uRes'),
      fromSize: u('uFromSize'),
      toSize: u('uToSize'),
      progress: u('uProgress'),
      time: u('uTime'),
      dir: u('uDir'),
      contain: u('uContain'),
    };
    gl.uniform1i(uni.from, 0);
    gl.uniform1i(uni.to, 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);

    let disposed = false;
    let current: Tex | null = null;
    let next: Tex | null = null;
    let wanted = '';
    let raf = 0;
    let start = 0;
    let dir = 1;
    let ms = 1400;

    const makeTexture = (img: HTMLImageElement): Tex => {
      const tex = gl.createTexture() as WebGLTexture;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      return { tex, w: img.naturalWidth, h: img.naturalHeight };
    };

    const draw = (progress: number, time: number) => {
      if (!current) return;
      const to = next ?? current;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, current.tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, to.tex);
      gl.uniform2f(uni.res, canvas.width, canvas.height);
      gl.uniform2f(uni.fromSize, current.w, current.h);
      gl.uniform2f(uni.toSize, to.w, to.h);
      gl.uniform1f(uni.progress, progress);
      gl.uniform1f(uni.time, time);
      gl.uniform1f(uni.dir, dir);
      gl.uniform1f(uni.contain, canvas.dataset.fit === 'contain' ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const settle = () => {
      if (next) {
        if (current) gl.deleteTexture(current.tex);
        current = next;
        next = null;
      }
      draw(0, 0);
    };

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      draw(easeInOut(t), (now - start) / 1000);
      if (t < 1) raf = requestAnimationFrame(tick);
      else settle();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        if (!raf || !next) draw(0, 0);
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    api.current = {
      show: (url, d, length) => {
        wanted = url;
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (disposed || wanted !== url) return;
          const tex = makeTexture(img);
          cancelAnimationFrame(raf);
          if (!current) {
            current = tex;
            draw(0, 0);
            setPainted(true);
            return;
          }
          // A transition was still running: land on its target first.
          if (next) settle();
          next = tex;
          dir = d;
          ms = length;
          start = performance.now();
          raf = requestAnimationFrame(tick);
        };
        img.src = url;
      },
    };

    const lost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    canvas.addEventListener('webglcontextlost', lost);

    return () => {
      disposed = true;
      api.current = null;
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      if (current) gl.deleteTexture(current.tex);
      if (next) gl.deleteTexture(next.tex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  useEffect(() => {
    api.current?.show(src, latest.current.direction, latest.current.duration);
  }, [src, fallback]);

  const objectFit = fit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <div className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className={`absolute inset-0 h-full w-full ${objectFit} ${
          painted && !fallback ? 'opacity-0' : ''
        }`}
      />
      {!fallback && (
        <canvas
          ref={canvasRef}
          data-fit={fit}
          aria-hidden
          className="absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
};

export default WaveCanvas;
