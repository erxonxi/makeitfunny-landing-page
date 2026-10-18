"use client";

import { useEffect, useRef } from "react";
import { audioLevel } from "./audio";
import { pointer, trackPointer } from "./pointer";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shader";
import { fxStore, partyBeat, prefersReducedMotion } from "./store";
import { studioStore } from "./studio/store";

type Uniforms = Record<
  "R" | "T" | "A" | "P" | "M" | "S",
  WebGLUniformLocation | null
>;

function setup(gl: WebGLRenderingContext): Uniforms | null {
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error("[hero]", gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("[hero]", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = (name: keyof Uniforms) => gl.getUniformLocation(program, name);
  return {
    R: at("R"),
    T: at("T"),
    A: at("A"),
    P: at("P"),
    M: at("M"),
    S: at("S"),
  };
}

/** WebGL smiley + the HUD that shows the "live" BPM. */
export default function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bpmRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const hero = canvas.closest(".hero");
    const reduce = prefersReducedMotion();
    trackPointer();

    const gl = canvas.getContext("webgl", {
      antialias: false,
      premultipliedAlpha: false,
    });
    let uniforms = gl ? setup(gl) : null;
    if (!uniforms) hero?.classList.add("no-gl");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl?.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let visible = true;
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(canvas);

    // Lost (GPU reset, too many tabs): the SVG smiley shows until it's back.
    const onLost = (e: Event) => {
      e.preventDefault();
      uniforms = null;
      hero?.classList.add("no-gl");
    };
    const onRestored = () => {
      uniforms = gl ? setup(gl) : null;
      hero?.classList.toggle("no-gl", !uniforms);
      resize();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const mouse = { x: 0.5, y: 0.5 };
    let level = 0;
    let party = 0;
    let bpmText = "";
    const t0 = performance.now();

    const frame = (now: number) => {
      const T = reduce ? 0 : (now - t0) / 1000;
      mouse.x += (pointer.x - mouse.x) * 0.08;
      mouse.y += (pointer.y - mouse.y) * 0.08;
      level += (audioLevel() - level) * 0.3;
      party += ((fxStore.get().party ? 1 : 0) - party) * 0.1;

      // Nothing to see: scrolled away, hidden tab, or under the studio.
      if (!visible || document.hidden || studioStore.get().open) return;

      if (gl && uniforms) {
        gl.uniform2f(uniforms.R, canvas.width, canvas.height);
        gl.uniform1f(uniforms.T, T);
        gl.uniform1f(uniforms.A, level);
        gl.uniform1f(uniforms.P, party);
        gl.uniform1f(uniforms.S, partyBeat.cream ? 1 : 0);
        gl.uniform2f(uniforms.M, mouse.x, mouse.y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      const { bpm } = studioStore.get().pattern;
      const text = `${(bpm + level * 3).toFixed(2)} BPM`;
      if (text !== bpmText && bpmRef.current) {
        bpmRef.current.textContent = text;
        bpmText = text;
      }
    };

    let raf = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    if (reduce) {
      frame(performance.now());
      interval = setInterval(() => frame(performance.now()), 250);
    } else {
      const loop = (now: number) => {
        frame(now);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
      resizeObserver.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, []);

  return (
    <>
      <canvas id="gl" ref={canvasRef} aria-hidden="true" />
      <p className="hud tl" aria-hidden="true">
        MIF—303
        <br />
        <span ref={bpmRef}>140.00 BPM</span>
      </p>
      <p className="hud tr" aria-hidden="true">
        41.38°N
        <br />
        2.17°E
      </p>
    </>
  );
}
