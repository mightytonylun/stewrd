/* STEWRD demo: the place model. A deliberately simple massing of the Waller House (house block, roofs and chimneys) from
   Yilun Zhu's Rhino site model, with the floors of Yilun's light twin, shown with three.js as a white study model;
   pins carry the condition of the parts in each room; the walk-round route is traced through the house. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const V = (x, y, z) => new THREE.Vector3(x, z, -y); // plan (Blender) to three
const FFL = { GF: 0, LG: -2.45, ST: 0 };
const ROOFS = { A: { v: [[-0.45, -0.45, 2.776], [13.912, -0.45, 2.776], [13.912, 8.6288, 2.776], [-0.45, 8.6288, 2.776], [4.0894, 4.0894, 5.467], [9.3726, 4.0894, 5.467]], f: [[0, 1, 5, 4], [2, 3, 4, 5], [3, 0, 4], [1, 2, 5]] },
  B: { v: [[4.934, -8.401, 3.083], [12.719, -8.401, 3.083], [12.719, 0.5778, 3.083], [4.934, 0.5778, 3.083], [8.8265, -8.401, 5.467], [8.8265, 0.5778, 5.467]], f: [[0, 4, 5, 3], [1, 2, 5, 4]] },
  Bg: { v: [[5.334, -8.001, 3.083], [12.319, -8.001, 3.083], [8.8265, -8.001, 5.417], [5.334, 0.1778, 3.083], [12.319, 0.1778, 3.083], [8.8265, 0.1778, 5.417]], f: [[0, 1, 2], [3, 4, 5]] },
  D: { v: [[1.5494, 0.1405, 1], [6.7352, 0.1405, 3], [6.7352, -8.0086, 3], [1.5494, -8.0086, 1]], f: [[0, 1, 2, 3]] },
  G: { v: [[11.9211, 0.458, 0.6], [21.6577, 0.458, 0.05], [21.6577, -4.3045, 0.05], [11.9211, -4.3045, 0.6]], f: [[0, 1, 2, 3]] },
  P: { v: [[-9.1398, 1.093, 0], [-2.1548, 1.093, 0.5], [-2.1548, -1.7645, 0.5], [-9.1398, -1.7645, 0]], f: [[0, 1, 2, 3]] },
  Ga: { v: [[-1.905, 12.1158, 2.9], [0, 13.3858, 2.7864], [5.715, 17.9578, 2.4455], [6.477, 10.4648, 2.4], [0, 9.8298, 2.7864], [-1.905, 9.9568, 2.9]], f: [[0, 1, 2, 3, 4, 5]] } };

/* a floor texture laid from the page's own tile symbols */
function tileTexture(ids) {
  const n = 8, px = 96, c = document.createElement('canvas'); c.width = c.height = n * px;
  const defs = document.querySelector('svg defs').innerHTML;
  let body = ''; for (let i = 0; i < n * n; i++) { const id = ids[(i * 7 + (i >> 3) * 3) % ids.length]; body += `<use href="#${id}" x="${(i % n) * 100}" y="${(i >> 3) * 100}" width="100" height="100"/>`; }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${n * px}" height="${n * px}" viewBox="0 0 ${n * 100} ${n * 100}"><rect width="100%" height="100%" fill="#3A342D"/><defs>${defs}</defs>${body}</svg>`;
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0); tex.needsUpdate = true; };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return tex;
}
function planarUV(geo, m, s) { const p = geo.attributes.position, uv = new Float32Array(p.count * 2), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); uv[i * 2] = v.x / s; uv[i * 2 + 1] = v.z / s; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }

/* Load the glTF without the loader fetching its embedded data: URI (some hosts block that):
   read the JSON, decode the buffer, and hand the loader one in-memory GLB. */
let GLB = null; // fetched and packed once per page, reused each time a view mounts the model
function loadModel(url) { if (!GLB) GLB = packModel(url); GLB.catch(() => { GLB = null; });
  return GLB.then(buf => new Promise((ok, no) => new GLTFLoader().parse(buf, '', ok, no))); }
async function packModel(url) {
  const res = await fetch(url); if (!res.ok) throw new Error('model ' + res.status);
  const j = await res.json(), b64 = j.buffers[0].uri.split(',')[1], bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  delete j.buffers[0].uri; j.buffers[0].byteLength = bin.length;
  let js = new TextEncoder().encode(JSON.stringify(j)); const jl = (js.length + 3) & ~3, bl = (bin.length + 3) & ~3;
  const out = new Uint8Array(12 + 8 + jl + 8 + bl), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); out.fill(0x20, 20, 20 + jl); out.set(js, 20);
  const o = 20 + jl; dv.setUint32(o, bl, true); dv.setUint32(o + 4, 0x004E4942, true); out.set(bin, o + 8);
  return out.buffer;
}
export function still(host) {
  const st = host.querySelector('.p3-stage'), l = host.querySelector('.p3-load'); host.classList.add('is-still');
  if (st && !st.querySelector('img')) st.insertAdjacentHTML('beforeend', '<img class="p3-still" src="img/model-still.jpg" alt="The house model seen from above, with room pins">');
  if (l) l.textContent = '';
}
export function mount(host, D) {
  const stage = host.querySelector('.p3-stage'), pinsEl = host.querySelector('.p3-pins');
  let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { still(host); return null; } renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true;
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
  const ctl = new OrbitControls(cam, renderer.domElement); ctl.enableDamping = true; ctl.minDistance = 8; ctl.maxDistance = 90; ctl.maxPolarAngle = 1.35;
  // on touch screens one finger still scrolls the page up and down; sideways turns the model, two fingers zoom
  if (matchMedia('(pointer: coarse)').matches) renderer.domElement.style.touchAction = 'pan-y';
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99), low = new THREE.Plane(new THREE.Vector3(0, 1, 0), 99);
  scene.add(new THREE.HemisphereLight(0xfff6e8, 0x3a342d, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(20, 32, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 90 }); sun.target.position.set(8, 0, -1); scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.ShadowMaterial({ opacity: .35 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -2.47; ground.receiveShadow = true; scene.add(ground);
  /* a calm white study model: translucent walls and roofs with light edges, solid pale floors so the rooms read */
  const MAT = { wall: new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .8, flatShading: true, transparent: true, opacity: .72, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: [cut, low] }),
    ground: new THREE.MeshStandardMaterial({ color: '#5A5249', roughness: 1, transparent: true, opacity: .45, depthWrite: false }),
    floor: new THREE.MeshStandardMaterial({ color: '#E9E2D4', roughness: .95, flatShading: true, clippingPlanes: [cut, low] }),
    glass: new THREE.MeshStandardMaterial({ color: '#A9BFD6', roughness: .15, transparent: true, opacity: .35, clippingPlanes: [cut, low] }),
    roof: new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: .9, side: THREE.DoubleSide, flatShading: true, transparent: true, opacity: .3, depthWrite: false }),
    edge: new THREE.LineBasicMaterial({ color: '#F5F0E6', transparent: true, opacity: .55, clippingPlanes: [cut, low] }),
    redge: new THREE.LineBasicMaterial({ color: '#F5F0E6', transparent: true, opacity: .7 }) };
  const house = new THREE.Group(); scene.add(house);
  const roofG = new THREE.Group(); house.add(roofG); roofG.visible = false;
  /* laundry and garage roofs; the house roofs come from Yilun's Rhino model */
  loadModel(D.model).then(g => {
    g.scene.updateMatrixWorld(true);
    const roofs = [];
    g.scene.traverse(o => { if (!o.isMesh) return; const n = o.name;
      if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
      if (/Roof/.test(n)) { o.material = MAT.roof; o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 20), MAT.redge)); roofs.push(o); return; }
      if (/Ground/.test(n)) { o.material = MAT.ground; o.renderOrder = -1; return; }
      o.material = /Floor/.test(n) ? MAT.floor : /Window/.test(n) ? MAT.glass : MAT.wall;
      o.castShadow = false; o.receiveShadow = false; o.renderOrder = /Floor/.test(n) ? 0 : 1;
      if (!/Window|Floor/.test(n)) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 25), MAT.edge)); });
    roofs.forEach(o => roofG.add(o));
    house.add(g.scene); host.querySelector('.p3-load').hidden = true;
  }).catch(e => { console.error('model', e); still(host); });

  /* pins: one per room or wall, worst condition and count */
  const pins = D.pins.map(p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'p3-pin' + (p.worst ? ' ' + p.worst : '') + (p.route ? ' rt' : '');
    b.dataset.room = p.id; b.setAttribute('aria-label', p.label);
    b.innerHTML = (p.route ? '<b class="no">' + p.route + '</b>' : '<i aria-hidden="true">' + (p.sym || '') + '</i>') + '<span>' + p.name + (p.n ? ' <em>' + p.n + '</em>' : '') + '</span>';
    pinsEl.appendChild(b); return { p, b, v: V(p.x, p.y, FFL[p.lv] + (p.h || 1.4)) }; });
  /* the walk-round route */
  const rpts = D.route.map(r => V(r.x, r.y, FFL[r.lv] + (r.h || 1.4)));
  const routeLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(rpts, false, 'catmullrom', .2).getPoints(160)), new THREE.LineDashedMaterial({ color: '#D2AE5E', dashSize: .45, gapSize: .3, depthTest: false, transparent: true }));
  routeLine.computeLineDistances(); routeLine.renderOrder = 5; scene.add(routeLine);

  let level = 'ALL';
  function apply(o) { if (o.level) level = o.level; if (o.roof != null) roofG.visible = o.roof; if (o.route != null) routeLine.visible = o.route;
    cut.constant = level === 'LG' ? FFL.LG + 2.2 : level === 'GF' ? 2.4 : 99; low.constant = level === 'GF' ? 0.3 : 99;
    roofG.visible = roofG.visible && level === 'ALL';
    pins.forEach(x => { x.hidden = !(level === 'ALL' || x.p.lv === level || (level === 'GF' && x.p.lv === 'ST')) || (x.p.route && !routeLine.visible); }); }
  const T0 = V(10, 1, -1), P0 = T0.clone().add(new THREE.Vector3(19, 23, 27)); cam.position.copy(P0); ctl.target.copy(T0);
  let tw = null; const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let plan = false; const UP = new THREE.Vector3(0, 1, 0.001);
  function go(t1, p1) { tw = { s: performance.now(), d: RM ? 1 : 700, t0: ctl.target.clone(), p0: cam.position.clone(), t1, p1 }; }
  function fly(id) { const x = pins.find(q => q.p.id === id); if (!x) return; const t = x.v.clone(); go(t, plan ? t.clone().addScaledVector(UP, 26) : t.clone().add(new THREE.Vector3(12, 16, 17))); }
  function home() { go(T0, plan ? T0.clone().addScaledVector(UP, 62) : P0); }
  function setPlan(on) { if (on === plan) return; plan = on; ctl.enableRotate = !on; home(); }
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam._inset = -1; cam.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(stage); resize();
  const tmp = new THREE.Vector3();
  renderer.setAnimationLoop(() => { if (!document.body.contains(host)) { renderer.setAnimationLoop(null); ro.disconnect(); renderer.dispose(); return; }
    if (tw) { let k = Math.min(1, (performance.now() - tw.s) / tw.d); k = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; ctl.target.lerpVectors(tw.t0, tw.t1, k); cam.position.lerpVectors(tw.p0, tw.p1, k); if (k >= 1) tw = null; }
    const pop = host.parentElement && host.parentElement.querySelector('.p3-pop'), sw = stage.clientWidth, sh = stage.clientHeight;
    const inset = pop && pop.offsetParent && getComputedStyle(pop).position === 'absolute' ? pop.offsetWidth + 12 : 0;
    if (inset !== cam._inset) { cam._inset = inset; if (inset) cam.setViewOffset(sw, sh, inset / 2, 0, sw, sh); else cam.clearViewOffset(); }
    ctl.update(); renderer.render(scene, cam);
    const w = stage.clientWidth, h = stage.clientHeight;
    for (const x of pins) { if (x.hidden) { x.b.style.display = 'none'; continue; } tmp.copy(x.v).project(cam); const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
      x.b.style.display = vis ? '' : 'none'; x.b.style.transform = `translate(${(tmp.x + 1) / 2 * w}px,${(1 - tmp.y) / 2 * h}px) translate(-50%,-100%)`; } });
  apply({ level: 'ALL', route: true });
  return { apply, fly, home, plan: setPlan, select(id) { pins.forEach(x => x.b.setAttribute('aria-current', x.p.id === id)); } };
}
