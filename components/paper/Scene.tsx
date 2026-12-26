"use client";

import { useEffect, useRef } from "react";
import { drawPages, FIRST_PLOT, GRID } from "@/lib/paper/pages";
import { blend, names, place, PROJECT_SHEET, type Box, type SceneName, type Sheet, type World } from "@/lib/paper/scenes";
import { chosen, onChoose } from "@/lib/paper/store";
import { follow, layout, parts } from "@/lib/turbine";

const EYE = 20, FOV = 35;
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const vertex = /* glsl */ `
  attribute vec3 plane;
  attribute vec3 iPos;
  attribute vec4 iQuat;
  attribute vec4 iLook; // size, fold, highlight, bend
  attribute vec2 iPage; // page number, random
  uniform float time;
  uniform vec3 wind;    // pointer in world units, strength
  varying vec2 vUv;
  varying vec3 vEye;
  varying float vTint;
  varying float vDepth;
  vec3 spin(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
  void main() {
    vec3 p = position;
    float r = iPage.y * 40.0;
    p.z += iLook.w * (0.55 * sin(p.x * 3.2 + p.y * 1.7 + time * 1.3 + r) + 0.3 * sin(p.y * 4.0 - time * 1.7 + r));
    p = mix(p, plane, iLook.y) * iLook.x;
    vec3 at = iPos;
    vec2 off = at.xy * (${EYE}.0 / max(1.0, ${EYE}.0 - at.z)) - wind.xy;
    float near = exp(-dot(off, off) * 0.28) * wind.z;
    at.xy += normalize(off + 0.001) * near * 1.1;
    p = spin(normalize(iQuat + vec4(off.y, -off.x, 0.0, 0.0) * near * 0.16), p);
    vec4 eye = modelViewMatrix * vec4(at + p, 1.0);
    float page = iPage.x;
    vUv = (vec2(mod(page, ${GRID}.0), ${GRID - 1}.0 - floor(page / ${GRID}.0)) + uv) / ${GRID}.0;
    vEye = eye.xyz;
    vTint = iLook.z;
    vDepth = -eye.z;
    gl_Position = projectionMatrix * eye;
  }`;
const fragment = /* glsl */ `
  uniform sampler2D pages;
  uniform vec3 skyTop;
  uniform vec3 skyLow;
  uniform float screen;
  varying vec2 vUv;
  varying vec3 vEye;
  varying float vTint;
  varying float vDepth;
  void main() {
    vec3 n = normalize(cross(dFdx(vEye), dFdy(vEye)));
    float light = max(dot(n, normalize(vec3(-0.3, 0.55, 0.78))), 0.0);
    vec3 print = texture2D(pages, vUv).rgb;
    vec3 paper = gl_FrontFacing ? print : mix(vec3(0.93, 0.95, 1.0), print, 0.08);
    paper *= mix(vec3(1.0), vec3(1.0, 0.824, 0.12), vTint);
    vec3 shade = mix(vec3(0.50, 0.58, 0.86), vec3(1.0), smoothstep(0.0, 0.85, light));
    vec3 col = paper * mix(shade, vec3(1.0), 0.12);
    vec3 sky = mix(skyLow, skyTop, clamp(gl_FragCoord.y / screen, 0.0, 1.0));
    float haze = 1.0 - exp(-pow(max(vDepth - 13.0, 0.0) / 25.0, 2.0));
    gl_FragColor = vec4(mix(col, sky, haze), 1.0);
  }`;

// Finds every [data-scene] on the page and flies the same sheets from one to the next as you scroll.
export default function Scene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!, labels = labelsRef.current!;
    const root = document.documentElement;
    let stop = () => {};
    let dead = false;

    (async () => {
      const T = await import("three");
      await document.fonts.ready;
      if (dead) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)");
      let renderer: InstanceType<typeof T.WebGLRenderer>;
      try {
        renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return; // the page's own text and controls stand on their own
      }
      const small = window.innerWidth < 760;
      const n = small ? 560 : 960;
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(FOV, 1, 0.5, 120);

      /* One sheet, and the paper plane it folds into */
      const xs = [-0.5, -0.32, -0.15, 0, 0.15, 0.32, 0.5], rows = 10;
      const pos: number[] = [], plane: number[] = [], uv: number[] = [], index: number[] = [];
      for (let r = 0; r <= rows; r++) for (const x of xs) {
        const y = (r / rows - 0.5) * 1.414, a = Math.abs(x) * 2, side = Math.sign(x), wide = 0.5 - y / 1.414;
        pos.push(x, y, 0);
        uv.push(x + 0.5, r / rows);
        if (a <= 0.3) plane.push(side * 0.03 * (a / 0.3) * wide, y, -0.34 * wide * (1 - a / 0.3));
        else plane.push(side * (0.03 + ((a - 0.3) / 0.7) * 0.5) * wide, y, 0.1 * wide * ((a - 0.3) / 0.7));
      }
      for (let r = 0; r < rows; r++) for (let c = 0; c < 6; c++) {
        const k = r * 7 + c;
        index.push(k, k + 1, k + 7, k + 1, k + 8, k + 7);
      }
      const geo = new T.InstancedBufferGeometry();
      geo.instanceCount = n;
      geo.setIndex(index);
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("plane", new T.Float32BufferAttribute(plane, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      const live = (size: number) => new T.InstancedBufferAttribute(new Float32Array(n * size), size).setUsage(T.DynamicDrawUsage);
      const aPos = live(3), aQuat = live(4), aLook = live(4), aPage = live(2);
      for (let i = 0; i < n; i++) {
        const k = i - PROJECT_SHEET;
        aPage.setXY(i, i === 7 ? 0 : k >= 0 && k < 7 ? FIRST_PLOT + k : i % 31 === 0 ? 15 : (i * 5) % 8, (i * 0.618) % 1);
      }
      geo.setAttribute("iPos", aPos).setAttribute("iQuat", aQuat).setAttribute("iLook", aLook).setAttribute("iPage", aPage);

      const pages = new T.CanvasTexture(drawPages(small ? 512 : 640, getComputedStyle(document.body).fontFamily));
      pages.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const css = getComputedStyle(root);
      // The shader works in screen colours, so these skip three's conversion to linear light.
      const colour = (name: string) => new T.Color().setStyle(css.getPropertyValue(name).trim(), T.LinearSRGBColorSpace);
      const uniforms = {
        pages: { value: pages }, time: { value: 0 }, wind: { value: new T.Vector3(0, 0, 0) },
        skyTop: { value: colour("--sky-top") }, skyLow: { value: colour("--sky-low") }, screen: { value: 1 },
      };
      const paper = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, side: T.DoubleSide }));
      paper.frustumCulled = false;
      scene.add(paper);

      /* His name hangs in the middle of the storm, so sheets pass on both sides of it */
      const nameCanvas = document.createElement("canvas");
      const nameTex = new T.CanvasTexture(nameCanvas);
      const nameMesh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
        transparent: true, depthWrite: false, uniforms: { map: { value: nameTex } },
        vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "uniform sampler2D map; varying vec2 v; void main(){ gl_FragColor = vec4(1.0, 0.824, 0.12, texture2D(map, v).a); }",
      }));
      scene.add(nameMesh);

      const stages = [...document.querySelectorAll<HTMLElement>("[data-scene]")].map((el) => ({
        el, name: el.dataset.scene as SceneName, rect: el.dataset.rect ? el.querySelector<HTMLElement>(el.dataset.rect) ?? el : el,
        section: el.closest<HTMLElement>("[data-pin]"), part: el.closest<HTMLElement>("section") ?? el,
      }));
      const deck = document.querySelector<HTMLElement>(".projects")!;
      const nameSlot = document.querySelector<HTMLElement>("[data-name]")!;
      const world: World = { t: 0, w: 1, h: 1, small, stack: false, flat: false, n, pick: [0, 1, 2, 3, 4, 5, 6], graph: 0, lift: parts.map(() => 0), found: parts.map(() => 0), focus: false, sheet: 1, spots: parts.map(() => [50, 50]) };
      const ti = stages.findIndex((s) => s.name === "turbine");
      world.h = 2 * EYE * Math.tan((FOV * Math.PI) / 360);
      let vw = 1, vh = 1, at = -1, last = performance.now(), raf = 0, intro = still.matches ? 1 : 0;
      let mx = 0, my = 0, cx = 0, cy = 0, gust = 0;

      const drawName = () => {
        const r = nameSlot.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1) * 1.2;
        nameCanvas.width = Math.round(r.width * k);
        nameCanvas.height = Math.round(r.height * k);
        const c = nameCanvas.getContext("2d")!, st = getComputedStyle(nameSlot), size = parseFloat(st.fontSize) * k;
        c.font = `${st.fontWeight} ${size}px ${st.fontFamily}`;
        c.fontStretch = "expanded";
        c.textBaseline = "middle";
        const lines = nameSlot.offsetHeight > parseFloat(st.fontSize) * 1.4 ? ["Akhil", "Ram"] : ["Akhil Ram"];
        // Fit each drawing to the box so it lands exactly on the page's own lettering.
        const widest = Math.max(...lines.map((l) => c.measureText(l).width));
        const fit = nameCanvas.width / widest;
        lines.forEach((l, i) => {
          c.setTransform(fit, 0, 0, 1, 0, 0);
          c.fillText(l, 0, (nameCanvas.height / lines.length) * (i + 0.53));
        });
        nameTex.dispose();
        nameTex.needsUpdate = true;
      };
      const size = () => {
        vw = root.clientWidth;
        // The canvas is as tall as the screen gets, so a phone's sliding address bar never resizes it.
        vh = canvas.clientHeight;
        renderer.setPixelRatio(Math.min(small ? 2 : 1.75, window.devicePixelRatio || 1));
        renderer.setSize(vw, vh, false);
        camera.aspect = vw / vh;
        camera.updateProjectionMatrix();
        world.w = world.h * camera.aspect;
        world.flat = window.innerHeight <= 500; // a phone on its side
        world.stack = window.innerWidth <= 900; // the width where the page goes to one column
        uniforms.screen.value = renderer.domElement.height;
        drawName();
      };

      const tags = names.map(([text, side]) => {
        const el = document.createElement("span");
        el.textContent = text;
        el.dataset.side = side;
        labels.append(el);
        return el;
      });
      const a: Sheet = { p: [0, 0, 0], q: [0, 0, 0, 1], s: 1, fold: 0, tint: 0, bend: 0 };
      const b: Sheet = { p: [0, 0, 0], q: [0, 0, 0, 1], s: 1, fold: 0, tint: 0, bend: 0 };
      const v = new T.Vector3();
      const px = (x: number, y: number) => [(x / vw - 0.5) * world.w, (0.5 - y / vh) * world.h];
      const boxOf = (s: (typeof stages)[number]): Box => {
        const r = s.rect.getBoundingClientRect(), [x, y] = px(r.left + r.width / 2, r.top + r.height / 2);
        const pin = s.section?.getBoundingClientRect();
        return { x, y, w: (r.width / vw) * world.w, h: (r.height / vh) * world.h, q: pin ? clamp(-pin.top / Math.max(1, pin.height - window.innerHeight)) : 0 };
      };

      const frameOnce = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const calm = still.matches;
        if (!calm) world.t += dt;
        const boxes = stages.map(boxOf);

        // 2.4 means 40% of the way from scene 2 to scene 3.
        let goal = 0;
        for (let i = 1; i < stages.length; i++) {
          // Where words sit above or beside the landing place, the paper settles before they come up.
          const s = stages[i], early = !s.section && (world.stack || s.name === "pile" || s.name === "projects");
          const top = (s.section ?? (early ? s.part : s.rect)).getBoundingClientRect().top;
          const p = early ? clamp((vh * 1.15 - top) / (vh * 0.5)) : clamp((vh - top) / (vh * 0.62));
          if (p > 0) goal = i - 1 + p;
        }
        if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) goal = stages.length - 1;
        if (at < 0) at = goal;
        if (calm) at = Math.round(goal);
        if (Math.abs(goal - at) > 1) at = goal - Math.sign(goal - at);
        at += (goal - at) * (1 - Math.exp(-dt * 7));
        if (Math.abs(goal - at) < 0.0005) at = goal;
        intro = Math.min(1, intro + dt / 2.2);

        // The projects are a deck that goes round, and the sheets follow its scroll: 0 is in front, up to 3.5 to either side.
        const turned = deck.scrollLeft / Math.max(1, deck.clientWidth);
        for (let k = 0; k < 7; k++) world.pick[k] = ((((k - turned + 3.5) % 7) + 7) % 7) - 3.5;

        // The windmill stands for a moment, then comes apart into linked parts. It stays apart once a question is asked.
        const stage = stages[ti], sec = stage.part.getBoundingClientRect();
        const apart = chosen.asked || (world.stack || world.flat ? stage.rect.getBoundingClientRect().top < window.innerHeight * 0.36 : -sec.top > (sec.height - window.innerHeight) * 0.3);
        const gap = (apart ? 1 : 0) - world.graph, pace = 1 - Math.exp(-dt * 6);
        world.graph = calm ? world.graph + gap : world.graph + Math.sign(gap) * Math.min(Math.abs(gap), dt / 1.5);
        const lit = follow(chosen.ask, chosen.part);
        const room = stage.rect.getBoundingClientRect(), plan = layout(chosen.ask, chosen.part, room.width, room.height);
        world.focus = plan.focus;
        world.sheet = (plan.wide / vh) * world.h;
        parts.forEach((p, k) => {
          const to = plan.at[p.id], spot = world.spots[k];
          if (to) {
            const q = calm || !plan.focus || world.graph === 0 || world.lift[k] < 0.05 ? 1 : pace;
            spot[0] += (to[0] - spot[0]) * q;
            spot[1] += (to[1] - spot[1]) * q;
          }
          const up = lit.on.has(p.id) ? 1 : 0, found = lit.found.has(p.id) ? 1 : 0;
          world.lift[k] = calm || Math.abs(up - world.lift[k]) < 0.002 ? up : world.lift[k] + (up - world.lift[k]) * pace;
          world.found[k] += (found - world.found[k]) * (calm ? 1 : pace);
        });

        const i0 = Math.min(stages.length - 1, Math.floor(at)), i1 = Math.min(stages.length - 1, i0 + 1), t = at - i0;
        for (let i = 0; i < n; i++) {
          place(stages[i0].name, a, i, boxes[i0], world);
          if (t > 0 && i1 !== i0) {
            const lag = ((i * 0.618) % 1) * 0.35, q = ease(clamp(t * 1.35 - lag));
            if (q > 0) {
              place(stages[i1].name, b, i, boxes[i1], world);
              blend(a, b, q, i);
            }
          }
          if (intro < 1) {
            const q = 1 - Math.pow(1 - clamp(intro * 1.6 - ((i * 0.618) % 1) * 0.6), 3);
            a.p[0] += (1 - q) * (i % 2 ? 1 : -1) * world.w * 1.1;
            a.p[1] += (1 - q) * 4;
          }
          aPos.setXYZ(i, a.p[0], a.p[1], a.p[2]);
          aQuat.setXYZW(i, a.q[0], a.q[1], a.q[2], a.q[3]);
          aLook.setXYZW(i, a.s, a.fold, a.tint, a.bend);
        }
        aPos.needsUpdate = aQuat.needsUpdate = aLook.needsUpdate = true;

        const nr = nameSlot.getBoundingClientRect();
        nameMesh.visible = nr.bottom > -50;
        if (nameMesh.visible) {
          const [x, y] = px(nr.left + nr.width / 2, nr.top + nr.height / 2);
          nameMesh.position.set(x, y, 0);
          nameMesh.scale.set((nr.width / vw) * world.w, (nr.height / vh) * world.h, 1);
        }

        // The view leans with the pointer, most of all in the open sky.
        const lean = calm ? 0 : at < 0.6 || at > stages.length - 1.5 ? 1 : Math.abs(at - ti) < 0.6 ? 0 : 0.25, k = 1 - Math.exp(-dt * 3);
        cx += (mx * lean - cx) * k;
        cy += (my * lean - cy) * k;
        gust *= Math.exp(-dt * 1.6);
        camera.position.set(cx * 1.5, cy * 0.9, EYE);
        camera.lookAt(0, 0, 0);
        uniforms.time.value = world.t;
        uniforms.wind.value.set(mx * world.w * 0.5, my * world.h * 0.5, calm ? 0 : Math.min(1.6, gust));
        renderer.render(scene, camera);

        // Things that wait for their sheet to land
        stages.forEach((s, i) => {
          if (s.el.dataset.rect) s.el.toggleAttribute("data-landed", at > i - 0.12);
        });

        stage.el.toggleAttribute("data-linked", world.graph > 0.86 && Math.abs(at - ti) < 0.2);
        const on = Math.abs(at - ti) < 0.12 && world.graph < 0.05;
        labels.toggleAttribute("data-on", on);
        if (on) names.forEach(([text, side, where], i) => {
          v.set(...where(boxes[ti])).project(camera);
          const half = text.length * 4.3 + 13, reach = small ? 22 : 40, x = (v.x * 0.5 + 0.5) * vw, y = (0.5 - v.y * 0.5) * vh;
          tags[i].style.setProperty("--len", `${side === "up" ? 26 : reach + 6}px`);
          tags[i].style.transform = `translate(${(x + (side === "right" ? half + reach : 0)).toFixed(1)}px,${(y - (side === "up" ? 40 : 0)).toFixed(1)}px) translate(-50%,-50%)`;
        });
      };

      const loop = (now: number) => {
        frameOnce(now);
        raf = requestAnimationFrame(loop);
      };
      const nudge = () => {
        if (still.matches) requestAnimationFrame(frameOnce);
      };
      const move = (e: PointerEvent) => {
        const x = (e.clientX / vw) * 2 - 1, y = 1 - (e.clientY / vh) * 2;
        gust = Math.min(1.6, gust + Math.hypot(x - mx, y - my) * 1.6);
        mx = x;
        my = y;
      };
      const resize = () => {
        if (root.clientWidth !== vw || canvas.clientHeight !== vh) size();
        nudge();
      };
      size();
      root.dataset.paper = "";
      const off = onChoose(nudge);
      window.addEventListener("resize", resize);
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("scroll", nudge, { passive: true });
      deck.addEventListener("scroll", nudge, { passive: true });
      if (still.matches) {
        world.t = 4;
        frameOnce(performance.now());
      } else raf = requestAnimationFrame(loop);

      stop = () => {
        cancelAnimationFrame(raf);
        off();
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("scroll", nudge);
        deck.removeEventListener("scroll", nudge);
        tags.forEach((x) => x.remove());
        delete root.dataset.paper;
        geo.dispose();
        pages.dispose();
        nameTex.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      dead = true;
      stop();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="scene" aria-hidden />
      <div ref={labelsRef} className="tags" aria-hidden />
    </>
  );
}
