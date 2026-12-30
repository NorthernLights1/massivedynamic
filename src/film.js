// The film that opens the home page: a phone and a laptop moved by the scroll. Bundled into public/film/film.js (see README).
// shortcut: pictures in public/film/ keep fixed addresses, give a changed picture a new name.
import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group,
  InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PMREMGenerator, PerspectiveCamera, PlaneGeometry,
  SRGBColorSpace, Scene, Shape, ShapeGeometry, TextureLoader, WebGLRenderer,
} from "three";

const root = document.documentElement;
const canvas = document.querySelector("canvas");
const track = document.querySelector(".track");
const beats = [...document.querySelectorAll(".beat")];
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
/** Value at p from [position, value] stops, eased between stops. */
const at = (p, stops) => {
  let i = stops.findIndex(([x]) => x > p);
  if (i === 0) return stops[0][1];
  if (i < 0) return stops[stops.length - 1][1];
  const [a, from] = stops[i - 1];
  const [b, to] = stops[i];
  return from + (to - from) * ease((p - a) / (b - a));
};

const rounded = (w, h, r) => {
  const s = new Shape();
  const x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
const face = (w, h, r) => {
  const g = new ShapeGeometry(rounded(w, h, r), 24);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return g;
};
const slab = (w, h, r, d, bevel) => {
  const g = new ExtrudeGeometry(rounded(w - bevel * 2, h - bevel * 2, r - bevel), { depth: d - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 28 });
  g.translate(0, 0, -(d - bevel * 2) / 2);
  return g;
};

function start() {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.1, 200);

  // A photo studio: black room, long softboxes. This is what the metal reflects.
  const studio = new Scene();
  studio.background = new Color("#050507");
  const box = (w, h, x, y, z, power, tint = "#ffffff") => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power), side: DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  box(1.6, 14, -8, 1, 3, 16);
  box(1.1, 14, 8, 0, 1, 11, "#cfe0ff");
  box(12, 2, 0, 9, 2, 9);
  box(6, 6, 4, 6, 9, 2.2);
  box(14, 9, 0, 5, -10, 2.6);
  box(3, 12, -9, 2, -6, 9, "#dfe9ff");
  scene.environment = new PMREMGenerator(renderer).fromScene(studio, 0.015).texture;
  const key = new DirectionalLight("#ffffff", 1.2);
  key.position.set(-4, 6, 8);
  scene.add(key);

  if (!renderer.getContext()) throw new Error("no WebGL");
  const images = new TextureLoader();
  const load = (name, done = wake) => {
    const t = images.load(`/film/${name}.webp`, done);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const lit = (map, extra) => new MeshBasicMaterial({ map, toneMapped: false, ...extra });

  const titanium = new MeshStandardMaterial({ color: "#8f9197", metalness: 1, roughness: 0.27 });
  const aluminium = new MeshStandardMaterial({ color: "#c3c5ca", metalness: 1, roughness: 0.36 });
  const bezel = new MeshPhysicalMaterial({ color: "#020203", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 });
  const backGlass = new MeshPhysicalMaterial({ color: "#ffc21a", roughness: 0.42, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.35 });
  const lens = new MeshPhysicalMaterial({ color: "#04050a", roughness: 0.04, clearcoat: 1 });

  const phone = new Group();
  {
    const w = 3.5, h = 7.1, r = 0.56, d = 0.36, edge = 0.2;
    phone.add(new Mesh(slab(w, h, r, d, 0.075), titanium));
    const front = new Mesh(face(w - 0.09, h - 0.09, r - 0.045), bezel);
    front.position.z = d / 2 + 0.002;
    const back = new Mesh(face(w - 0.12, h - 0.12, r - 0.06), backGlass);
    back.rotation.y = Math.PI;
    back.position.z = -d / 2 - 0.002;
    const dot = new Mesh(new CircleGeometry(0.085, 32), new MeshBasicMaterial({ color: "#000" }));
    dot.position.set(0, h / 2 - 0.3, d / 2 + 0.01);
    phone.add(front, back, dot);
    for (const [y, len] of [[1.35, 0.95], [0.25, 0.6]]) {
      const b = new Mesh(new BoxGeometry(0.05, len, 0.12), titanium);
      b.position.set(w / 2 + 0.012, y, 0);
      phone.add(b);
    }
    const island = new Mesh(slab(1.15, 2.5, 0.55, 0.12, 0.04), titanium);
    island.position.set(w / 2 - 0.85, h / 2 - 1.55, -d / 2 - 0.04);
    phone.add(island);
    for (const y of [0.62, -0.62]) {
      const c = new Mesh(new CylinderGeometry(0.42, 0.42, 0.1, 48), lens);
      c.rotation.x = Math.PI / 2;
      c.position.set(w / 2 - 0.85, h / 2 - 1.55 + y, -d / 2 - 0.1);
      phone.add(c);
      for (const [size, tint] of [[0.27, "#14161d"], [0.12, "#5a6072"]]) {
        const ring = new Mesh(new CircleGeometry(size, 40), new MeshStandardMaterial({ color: tint, roughness: 0.2, metalness: 0.4 }));
        ring.rotation.y = Math.PI;
        ring.position.set(c.position.x, c.position.y, -d / 2 - 0.152 - (size < 0.2 ? 0.002 : 0));
        phone.add(ring);
      }
    }
    const screen = new Mesh(face(w - edge, h - edge, r - edge / 2), lit(load("suqrx", arrive)));
    screen.position.z = d / 2 + 0.006;
    phone.add(screen);
    phone.screen = screen.material;
    scene.add(phone);
  }

  // The warning that lifts off the glass. Its place matches the picture beneath it.
  const card = new Mesh(new PlaneGeometry(1.473, 0.892), lit(load("card"), { transparent: true }));
  phone.add(card);

  const laptop = new Group();
  const W = 11.4, D = 7.4, H = 6.75;
  const base = new Mesh(slab(W, D, 0.42, 0.24, 0.07), aluminium);
  base.rotation.x = -Math.PI / 2;
  const deck = new Mesh(face(W - 1.5, 3, 0.16), new MeshStandardMaterial({ color: "#0b0b0e", roughness: 0.7 }));
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, 0.123, -1.35);
  const keys = new InstancedMesh(new BoxGeometry(0.6, 0.05, 0.46), new MeshStandardMaterial({ color: "#1b1b20", roughness: 0.55 }), 14 * 5);
  for (let i = 0; i < 70; i++) keys.setMatrixAt(i, new Matrix4().makeTranslation(((i % 14) - 6.5) * 0.69, 0.15, -2.5 + Math.floor(i / 14) * 0.57));
  const pad = new Mesh(face(3.9, 2.15, 0.16), new MeshStandardMaterial({ color: "#b4b6bc", metalness: 1, roughness: 0.42 }));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.124, 1.6);
  const lid = new Group();
  lid.position.set(0, 0.12, -D / 2 + 0.08);
  const shell = new Mesh(slab(W, H, 0.42, 0.14, 0.05), aluminium);
  const inner = new Mesh(face(W - 0.08, H - 0.08, 0.38), bezel);
  inner.position.z = 0.073;
  const view = new Mesh(face(W - 0.5, (W - 0.5) * 870 / 1520, 0.14), lit(load("servepoint")));
  view.position.z = 0.078;
  for (const m of [shell, inner, view]) {
    m.position.y = H / 2;
    lid.add(m);
  }
  laptop.add(base, deck, keys, pad, lid);
  scene.add(laptop);

  // Soft shadow under the laptop
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(10,14,30,.55)");
  g.addColorStop(0.5, "rgba(10,14,30,.2)");
  g.addColorStop(1, "rgba(10,14,30,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const shadow = new Mesh(new PlaneGeometry(27, 7), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -3.7, 0);
  scene.add(shadow);

  let tall = false, goal = 0, now = -1, frame = 0;
  let begun = 0, turn = 0; // the phone turns round once, as the page opens
  const aim = { x: 0, y: 0 }, lean = { x: 0, y: 0 }; // it follows the pointer a little on the first screen

  // Scenes: 0 to 0.12 the opening on white, 0.34 to 0.54 SuqRx on black, 0.76 to 1 ServePoint on yellow
  function pose(p) {
    const T = (wide, narrow) => (tall ? narrow : wide);
    const loose = at(p, [[0, 1], [0.12, 0]]);
    phone.rotation.set(
      at(p, [[0, 0.04], [0.21, 0], [0.34, 0.12], [0.56, 0.1], [0.7, 0]]) + lean.y * loose,
      at(p, [[0, -0.5], [0.21, 0], [0.34, 0.62], [0.56, 0.5], [0.7, -0.42]]) + lean.x * loose - turn * 3.4,
      at(p, [[0, 0.07], [0.21, 0], [0.34, -0.08], [0.56, -0.06], [0.7, 0]]),
    );
    phone.position.set(
      at(p, [[0, 0], [0.56, 0], [0.7, T(16, 11)]]),
      at(p, [[0, T(-0.1, -3.6)], [0.21, 0], [0.56, 0], [0.7, T(-0.1, -2.1)]]) - turn * 1.6,
      at(p, [[0.56, 0], [0.7, 3.2]]),
    );
    phone.visible = p < 0.71;
    phone.screen.color.setScalar(at(p, [[0.26, 1], [0.34, 0.3], [0.52, 0.3], [0.6, 1]]));

    const lift = at(p, [[0.23, 0], [0.34, 1], [0.52, 1], [0.6, 0]]);
    card.visible = lift > 0.001;
    card.position.set(0.785 - lift * T(0.55, 1.15), 0.806 - lift * 0.35, 0.19 + lift * 2.1);
    card.scale.setScalar(1 + lift * T(0.75, 0.55));
    card.rotation.y = -lift * 0.42;

    const come = at(p, [[0.5, 0], [0.67, 1]]);
    laptop.visible = shadow.visible = come > 0.001;
    laptop.position.set(0, T(-3.55, -3.2) - (1 - come) * 7, at(p, [[0.5, -4], [0.67, -1]]));
    laptop.rotation.set(0.1, at(p, [[0.53, 0.7], [0.74, 0.16]]), 0);
    lid.rotation.x = at(p, [[0.57, 1.56], [0.76, -0.2]]);
    view.material.color.setScalar(at(p, [[0.67, 0], [0.75, 1]]));
    shadow.material.opacity = at(p, [[0.64, 0], [0.72, 1]]);

    // Camera: the width and height that must fit in view, and what it looks at
    const w = at(p, [[0, 5.8], [0.21, T(3.9, 3.7)], [0.34, 5.4], [0.56, 5.6], [0.72, T(18, 14.8)]]);
    const h = at(p, [[0, T(8.4, 11.6)], [0.21, 4.4], [0.34, T(8.6, 11.4)], [0.56, T(8.8, 11.6)], [0.72, T(12.8, 21)]]);
    const x = at(p, [[0, T(-3, 0)], [0.21, 0], [0.34, T(-3.3, 0)], [0.56, T(-3.3, 0)], [0.72, 0]]);
    const y = at(p, [[0, T(0, 0.7)], [0.21, T(0.6, 0.85)], [0.34, T(0.2, 1.75)], [0.56, T(0.2, 1.75)], [0.72, T(1.05, 2.2)]]);
    const half = Math.tan((camera.fov * Math.PI) / 360);
    camera.position.set(x, y, Math.max(h, w / camera.aspect) / 2 / half + 0.2);
    camera.lookAt(x, y, 0);

    track.style.setProperty("--night", at(p, [[0.1, 0], [0.21, 1]]).toFixed(3));
    track.style.setProperty("--sunny", at(p, [[0.55, 0], [0.72, 1]]).toFixed(3)); // yellow rises with the laptop
    for (const b of beats) {
      const [from, to] = [Number(b.dataset.from), Number(b.dataset.to)];
      const on = Math.min(from <= 0 ? 1 : clamp((p - from) / 0.03), to >= 1 ? 1 : clamp((to - p) / 0.03));
      b.style.opacity = on;
      b.style.transform = `translateY(${((1 - on) * (p < from + 0.03 ? 28 : -28)).toFixed(1)}px)`;
      b.style.visibility = on > 0.01 ? "visible" : "hidden";
    }
  }

  let last = 0;
  function tick(time) {
    frame = 0;
    // The film glides after the finger, at the same pace on fast and slow phones
    const passed = last ? Math.min(time - last, 100) : 16;
    const step = 1 - Math.exp(-passed / 130);
    now += (goal - now) * step;
    if (Math.abs(goal - now) < 0.0002) now = goal;
    for (const k of ["x", "y"]) lean[k] += (aim[k] - lean[k]) * step;
    turn = begun ? (1 - clamp((time - begun) / 1900)) ** 4 : 0;
    if (!turn) begun = 0;
    pose(now);
    renderer.render(scene, camera);
    const resting = now === goal && !begun && Math.hypot(aim.x - lean.x, aim.y - lean.y) < 0.002;
    last = resting ? 0 : time;
    if (!resting) wake();
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  /** The phone's screen has loaded. On a slow line a plain picture of it is already showing (see style.css), so it does not turn. */
  function arrive() {
    if (performance.now() < 2500 && scrollY < 50) begun = performance.now();
    root.classList.add("filming");
    dispatchEvent(new Event("filming"));
    wake();
  }
  function scrolled() {
    goal = clamp((scrollY - track.offsetTop) / (track.offsetHeight - innerHeight));
    if (goal === now) return; // below the film the 3D rests
    if (now < 0) now = goal;
    wake();
  }
  function sized() {
    const { clientWidth: cw, clientHeight: ch } = canvas;
    if (!cw) return; // the film is switched off
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    tall = camera.aspect < 0.9;
    scrolled();
    pose(now);
    renderer.render(scene, camera); // at once: a new size empties the canvas
  }
  addEventListener("scroll", scrolled, { passive: true });
  if (matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", (e) => {
      if (goal > 0.12) return;
      aim.x = (e.clientX / innerWidth - 0.5) * 0.35;
      aim.y = (e.clientY / innerHeight - 0.5) * 0.2;
      wake();
    }, { passive: true });
  }
  // The canvas, not the window: phone address bars change the window all the time
  new ResizeObserver(sized).observe(canvas);
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  try {
    start();
  } catch (error) {
    delete root.dataset.film; // no 3D here: the page stays a normal one with pictures
    root.classList.remove("film");
    console.warn("3D is not available", error);
  }
}
