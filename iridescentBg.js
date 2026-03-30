import { Renderer, Program, Mesh, Color, Triangle } from 'ogl';

const vertexShader = `
attribute vec2 uv;
attribute vec2 position;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`;

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uColor;
uniform vec3 uResolution;
uniform vec2 uMouse;
uniform float uAmplitude;
uniform float uSpeed;

varying vec2 vUv;

void main() {
  float mr = min(uResolution.x, uResolution.y);
  vec2 uv = (vUv.xy * 2.0 - 1.0) * uResolution.xy / mr;

  uv += (uMouse - vec2(0.5)) * uAmplitude;

  float d = -uTime * 0.5 * uSpeed;
  float a = 0.0;
  for (float i = 0.0; i < 8.0; ++i) {
    a += cos(i - d - a * uv.x);
    d += sin(uv.y * i + a);
  }
  d += uTime * 0.5 * uSpeed;
  vec3 col = vec3(cos(uv * vec2(d, a)) * 0.6 + 0.4, cos(a + d) * 0.5 + 0.5);
  col = cos(col * cos(vec3(d, a, 2.5)) * 0.5 + 0.5) * uColor;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function initIridescenceBg(containerId, options = {}) {
  const ctn = document.getElementById(containerId);
  if (!ctn) return null;

  const config = {
    color: [1, 1, 1], // Base color multiplier
    speed: 1.0,
    amplitude: 0.1,
    ...options
  };

  const renderer = new Renderer();
  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);

  let program;
  const mousePos = { x: 0.5, y: 0.5 };

  function resize() {
    renderer.setSize(ctn.offsetWidth, ctn.offsetHeight);
    if (program) {
      program.uniforms.uResolution.value = new Color(
        gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height
      );
    }
  }

  window.addEventListener('resize', resize);
  
  const geometry = new Triangle(gl);
  program = new Program(gl, {
    vertex: vertexShader,
    fragment: fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new Color(...config.color) },
      uResolution: {
        value: new Color(gl.canvas.width, gl.canvas.height, gl.canvas.width / gl.canvas.height)
      },
      uMouse: {
        value: new Float32Array([mousePos.x, mousePos.y])
      },
      uAmplitude: { value: config.amplitude },
      uSpeed: { value: config.speed },
    },
  });

  resize();

  const mesh = new Mesh(gl, { geometry, program });
  let animateId;
  let isVisible = false;

  function update(t) {
    animateId = requestAnimationFrame(update);
    if (!isVisible) return;

    program.uniforms.uTime.value = t * 0.001;
    renderer.render({ scene: mesh });
  }

  animateId = requestAnimationFrame(update);
  ctn.appendChild(gl.canvas);

  function handleMouseMove(e) {
    const rect = ctn.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1.0 - (e.clientY - rect.top) / rect.height;
    mousePos.x = x;
    mousePos.y = y;
    program.uniforms.uMouse.value[0] = x;
    program.uniforms.uMouse.value[1] = y;
  }

  ctn.addEventListener('mousemove', handleMouseMove);

  const observer = new IntersectionObserver((entries) => {
    isVisible = entries[0].isIntersecting;
  });
  observer.observe(ctn);

  return function destroy() {
    cancelAnimationFrame(animateId);
    window.removeEventListener('resize', resize);
    ctn.removeEventListener('mousemove', handleMouseMove);
    observer.disconnect();
    if(ctn.contains(gl.canvas)) ctn.removeChild(gl.canvas);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
