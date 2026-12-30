// The film on the work page: devices moved by the scroll. Bundled into public/film/film.js (see README).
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
const START = 0.2; // the phone is already turning towards us when the film comes into view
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
  const load = (name) => {
    const t = images.load(`/film/${name}.webp`, wake);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const lit = (map, extra) => new MeshBasicMaterial({ map, toneMapped: false, ...extra });

  const titanium = new MeshStandardMaterial({ color: "#8f9197", metalness: 1, roughness: 0.27 });
  const aluminium = new MeshStandardMaterial({ color: "#c3c5ca", metalness: 1, roughness: 0.36 });
  const bezel = new MeshPhysicalMaterial({ color: "#020203", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 });
  const backGlass = new MeshPhysicalMaterial({ color: "#1d3a86", roughness: 0.36, metalness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.35 });
  const lens = new MeshPhysicalMaterial({ color: "#04050a", roughness: 0.04, clearcoat: 1 });

  function handheld(w, h, r, d, map, { camera: hole = true, lenses = true } = {}) {
    const g = new Group();
    g.add(new Mesh(slab(w, h, r, d, 0.075), titanium));
    const front = new Mesh(face(w - 0.09, h - 0.09, r - 0.045), bezel);
    front.position.z = d / 2 + 0.002;
    const back = new Mesh(face(w - 0.12, h - 0.12, r - 0.06), backGlass);
    back.rotation.y = Math.PI;
    back.position.z = -d / 2 - 0.002;
    const edge = 0.2;
    const screen = new Mesh(face(w - edge, h - edge, r - edge / 2), lit(map));
    screen.position.z = d / 2 + 0.006;
    g.add(front, back, screen);
    if (hole) {
      const dot = new Mesh(new CircleGeometry(0.085, 32), new MeshBasicMaterial({ color: "#000" }));
      dot.position.set(0, h / 2 - 0.3, d / 2 + 0.01);
      g.add(dot);
      for (const [y, len] of [[1.35, 0.95], [0.25, 0.6]]) {
        const b = new Mesh(new BoxGeometry(0.05, len, 0.12), titanium);
        b.position.set(w / 2 + 0.012, y, 0);
        g.add(b);
      }
    }
    if (lenses) {
      const island = new Mesh(slab(1.15, 2.5, 0.55, 0.12, 0.04), titanium);
      island.position.set(w / 2 - 0.85, h / 2 - 1.55, -d / 2 - 0.04);
      g.add(island);
      for (const y of [0.62, -0.62]) {
        const c = new Mesh(new CylinderGeometry(0.42, 0.42, 0.1, 48), lens);
        c.rotation.x = Math.PI / 2;
        c.position.set(w / 2 - 0.85, h / 2 - 1.55 + y, -d / 2 - 0.1);
        g.add(c);
        for (const [r, tint] of [[0.27, "#0d1430"], [0.12, "#3f62d8"]]) {
          const ring = new Mesh(new CircleGeometry(r, 40), new MeshStandardMaterial({ color: tint, roughness: 0.2, metalness: 0.4 }));
          ring.rotation.y = Math.PI;
          ring.position.set(c.position.x, c.position.y, -d / 2 - 0.152 - (r < 0.2 ? 0.002 : 0));
          g.add(ring);
        }
      }
    }
    g.screen = screen.material;
    scene.add(g);
    return g;
  }

  const phone = handheld(3.5, 7.1, 0.56, 0.36, load("suqrx"));
  const second = handheld(3.5, 7.1, 0.56, 0.36, load("bingo"));
  const tablet = handheld(8.4, 6.35, 0.42, 0.28, load("clinic"), { camera: false, lenses: false });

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

  // Soft shadow for the white ending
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

  function pose(p) {
    const T = (wide, narrow) => (tall ? narrow : wide);
    // Turn, from edge-on to facing us
    phone.rotation.set(
      at(p, [[0, 0.1], [0.24, 0], [0.42, 0], [0.54, 0.12], [0.66, 0.1], [0.76, 0], [0.86, 0]]),
      at(p, [[0, -2.55], [0.08, -2.3], [0.26, 0], [0.42, 0], [0.54, 0.62], [0.63, 0.5], [0.76, -0.42], [0.9, -0.2]]),
      at(p, [[0, 0.16], [0.24, 0], [0.42, 0], [0.54, -0.08], [0.66, -0.06], [0.76, 0]]),
    );
    phone.position.set(
      at(p, [[0, 0], [0.63, 0], [0.74, T(16, 11)], [0.86, T(16, 11)], [0.97, T(4.7, 2.2)]]),
      at(p, [[0, T(0, -3.4)], [0.1, T(0, -3.1)], [0.24, T(-0.9, -0.9)], [0.36, 0], [0.63, 0], [0.76, T(-0.1, -2.1)], [0.86, T(-0.1, -2.1)], [0.97, T(-0.15, -1.6)]]),
      at(p, [[0, 0], [0.63, 0], [0.76, 3.2], [0.97, 3.4]]),
    );
    phone.screen.color.setScalar(at(p, [[0, 0], [0.17, 0], [0.24, 1], [0.44, 1], [0.52, 0.3], [0.62, 0.3], [0.7, 1]]));

    const lift = at(p, [[0.43, 0], [0.54, 1], [0.61, 1], [0.68, 0]]);
    card.visible = lift > 0.001;
    card.position.set(0.785 - lift * T(0.55, 1.15), 0.806 - lift * 0.35, 0.19 + lift * 2.1);
    card.scale.setScalar(1 + lift * T(0.75, 0.55));
    card.rotation.y = -lift * 0.42;

    const come = at(p, [[0.63, 0], [0.76, 1]]);
    laptop.visible = come > 0.001;
    laptop.position.set(at(p, [[0.86, 0], [0.97, T(-1.6, -0.6)]]), T(-3.55, -3.2) - (1 - come) * 9, at(p, [[0.63, -4], [0.76, -1], [0.97, -1.6]]));
    laptop.rotation.set(0.1, at(p, [[0.63, 0.7], [0.78, 0.16], [0.97, 0]]), 0);
    lid.rotation.x = at(p, [[0.66, 1.56], [0.81, -0.2]]);
    view.material.color.setScalar(at(p, [[0.72, 0], [0.78, 1]]));

    // Everyone on stage
    const all = at(p, [[0.86, 0], [0.97, 1]]);
    second.visible = shadow.visible = all > 0.001;
    tablet.visible = second.visible && !tall; // four products crowd a phone
    second.position.set(T(-8.6, -3.3) - (1 - all) * 9, T(-0.15, -1.6), T(2.2, 3));
    second.rotation.y = 0.3 + (1 - all) * 1.2;
    tablet.position.set(8.8 + (1 - all) * 12, -0.35, -1.2);
    tablet.rotation.set(-0.1, -0.32 - (1 - all), 0);
    shadow.material.opacity = all;

    // Camera: the width and height that must fit in view, and what it looks at
    const w = at(p, [[0, 5.8], [0.24, 5.6], [0.3, 5.4], [0.41, T(3.5, 2.1)], [0.45, T(3.5, 2.1)], [0.55, 5.4], [0.63, 5.6], [0.76, T(18, 13.8)], [0.86, T(18, 13.8)], [0.97, T(29, 12.6)]]);
    const h = at(p, [[0, T(8.6, 11.6)], [0.24, T(11, 11.6)], [0.3, T(10.6, 11.4)], [0.41, 2.9], [0.45, 2.9], [0.55, T(8.6, 11.4)], [0.63, T(8.8, 11.6)], [0.76, T(12.8, 21)], [0.86, T(12.8, 21)], [0.97, T(16.3, 24)]]);
    const x = at(p, [[0, T(-3, 0)], [0.1, T(-3, 0)], [0.24, 0], [0.3, 0], [0.41, T(0.45, 0.72)], [0.45, T(0.45, 0.72)], [0.55, T(-3.3, 0)], [0.63, T(-3.3, 0)], [0.76, 0]]);
    const y = at(p, [[0, T(0, 0.7)], [0.24, 0.8], [0.3, 0.8], [0.41, T(0.55, 0.85)], [0.45, T(0.55, 0.85)], [0.55, T(0.2, 1.75)], [0.63, T(0.2, 1.75)], [0.76, T(1.5, 1.6)], [0.97, T(2.5, 4.4)]]);
    const half = Math.tan((camera.fov * Math.PI) / 360);
    camera.position.set(x, y, Math.max(h, w / camera.aspect) / 2 / half + 0.2);
    camera.lookAt(x, y, 0);

    const white = at(p, [[0.85, 0], [0.93, 1]]);
    root.style.setProperty("--white", white.toFixed(3));
    root.classList.toggle("light", white > 0.5);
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
    now += (goal - now) * (1 - Math.exp(-passed / 130));
    if (Math.abs(goal - now) < 0.0002) now = goal;
    pose(now);
    renderer.render(scene, camera);
    last = now === goal ? 0 : time;
    if (now !== goal) wake();
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function scrolled() {
    goal = START + (1 - START) * clamp((scrollY - track.offsetTop) / (track.offsetHeight - innerHeight));
    if (goal === now) return; // below the film the 3D rests
    if (now < 0) now = goal;
    wake();
  }
  let width = 0;
  function sized() {
    // Phone address bars change the height all the time; only a new width needs a new layout
    if (innerWidth !== width || matchMedia("(pointer: fine)").matches) {
      width = innerWidth;
      const { clientWidth: cw, clientHeight: ch } = canvas;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(cw, ch, false);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      tall = camera.aspect < 0.9;
    }
    scrolled();
    wake();
  }
  addEventListener("scroll", scrolled, { passive: true });
  addEventListener("resize", sized);
  sized();
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  try {
    start();
  } catch (error) {
    root.classList.remove("film"); // no 3D here: the page stays a normal one with pictures
    console.warn("3D is not available", error);
  }
}
