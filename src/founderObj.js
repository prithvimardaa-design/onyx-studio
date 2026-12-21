// The founder stop's object: the "O" of ONYX as a heavy polished chrome ring, holding a glossy
// black onyx stone with faint silver veins. It drops in from above, turns, and drifts across as you scroll.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { reduce } from './core.js';

function veins() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#060607'; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 9; k++) {   // thin silver veins wandering across the stone
    g.beginPath(); let x = Math.random() * 1024, y = Math.random() * 512; g.moveTo(x, y);
    for (let i = 0; i < 40; i++) { x += 22 + Math.random() * 10; y += (Math.random() - .5) * 38; g.lineTo(x, y); }
    g.strokeStyle = `rgba(200,204,214,${.12 + Math.random() * .22})`; g.lineWidth = .6 + Math.random() * 1.6; g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}

export function founderObject(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.z = 12;
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .02).texture;
  const obj = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, .34, 96, 192), new THREE.MeshPhysicalMaterial({ color: '#dfe2e8', metalness: 1, roughness: .07, clearcoat: 1, clearcoatRoughness: .05 }));
  const stone = new THREE.Mesh(new THREE.SphereGeometry(.86, 96, 64), new THREE.MeshPhysicalMaterial({ map: veins(), metalness: .15, roughness: .06, clearcoat: 1, clearcoatRoughness: .02, color: '#ffffff' }));
  stone.scale.set(1, .92, .78);
  obj.add(ring, stone); scene.add(obj);
  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(4, 6, 6);
  const blue = new THREE.PointLight('#2b36ff', 26, 20); blue.position.set(-4, -2, 4);   // a touch of the Onyx blue in the reflections
  scene.add(key, blue);
  let W = 1, H = 1;
  const size = () => { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  let f = 0, fs = 0, on = false, t = 0, last = performance.now(), mx = 0, my = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.1, (now - last) / 1000); last = now; t += dt;
    if (!on && fs < .001) return;
    fs += (f - fs) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60));
    const port = W < H, s = port ? .62 : 1;
    // falls from above the screen, slows in the middle while you read, then carries on down and across
    const y = 7.5 - fs * 15 + Math.sin(fs * Math.PI) * 1.6, x = port ? .6 - fs * 1.2 : 3.6 - fs * 2.2;
    obj.position.set(x + mx * .4, y - my * .3, 0); obj.scale.setScalar(s);
    obj.rotation.set(.5 + fs * 2.4 + (reduce ? 0 : Math.sin(t * .4) * .08), fs * 5.2 + (reduce ? 0 : t * .12), .35);
    stone.rotation.y = -fs * 2;
    renderer.render(scene, cam);
  })(last);
  return { set(progress, visible) { f = progress; on = visible; canvas.style.opacity = visible ? 1 : 0; } };
}
