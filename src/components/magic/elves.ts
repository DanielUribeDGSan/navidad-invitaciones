// Escena "duendes": caminan sobre la nieve al pie del hero, se detienen a saludar
// y siguen su camino cargando regalos. Canvas dentro del hero (detrás del contenido).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { christmasAudio } from './audio';
import { glowTexture, makeElf, type Elf } from './models';

const FOV = 28, CAM_Z = 16;
const ELF_HEIGHT = 1.25;

interface Walker { elf: Elf; shadow: THREE.Mesh; x: number; z: number; speed: number; dir: 1 | -1; phase: number; waveAt: number; waving: number; facing: number; scale: number }

export function mountElves(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .5;
  const camera = new THREE.PerspectiveCamera(FOV, 1, .1, 100);
  camera.position.set(0, 1.4, CAM_Z);
  camera.lookAt(0, .9, 0);
  scene.add(new THREE.HemisphereLight('#fff0d0', '#2a4a40', 1.2));
  const key = new THREE.DirectionalLight('#ffd9a0', 2.4);
  key.position.set(5, 7, 8);
  const rim = new THREE.DirectionalLight('#9ccaff', 1.2);
  rim.position.set(-5, 3, -6);
  scene.add(key, rim);

  const shadowTex = glowTexture('rgba(0,0,0,.55)', 'rgba(0,0,0,.25)');
  const walkers: Walker[] = [0, 1, 2].map((variant) => {
    const elf = makeElf(variant);
    scene.add(elf.group);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    scene.add(shadow);
    return {
      elf, shadow,
      x: variant === 1 ? 9 : -6 - variant * 5,
      z: [.6, -1.6, -3.2][variant],
      speed: [1.05, .85, .95][variant],
      dir: variant === 1 ? -1 : 1,
      phase: variant * 1.7,
      waveAt: 0,
      waving: 0,
      facing: 0,
      scale: [1, .92, .82][variant],
    };
  });

  let halfW = 8;
  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // mantiene a los duendes a una altura en píxeles constante (≈ 110px escritorio, 80px celular)
    const targetPx = w < 640 ? 95 : 140;
    const visibleH = (ELF_HEIGHT / targetPx) * h;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(visibleH / 2 / CAM_Z));
    camera.updateProjectionMatrix();
    halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAM_Z * camera.aspect;
    walkers.forEach((wk) => { wk.waveAt = (Math.random() - .5) * halfW; });
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let clock = 0, last = performance.now(), raf = 0, visible = true;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    clock += dt;

    walkers.forEach((wk) => {
      const { elf } = wk;
      const edge = halfW + 2;
      const stopped = wk.waving > 0;
      if (stopped) {
        wk.waving -= dt;
        // gira hacia la cámara y saluda con el brazo
        wk.facing = THREE.MathUtils.lerp(wk.facing, -Math.PI / 2 * wk.dir, .12);
        elf.arms[1].rotation.z = THREE.MathUtils.lerp(elf.arms[1].rotation.z, 2.3, .15);
        elf.arms[1].rotation.x = -.35 + Math.sin(clock * 14) * .45;
        elf.legs.forEach((l) => { l.rotation.z = THREE.MathUtils.lerp(l.rotation.z, 0, .2); });
        elf.body.position.y = Math.abs(Math.sin(clock * 6)) * .03;
        if (wk.waving <= 0) {
          elf.arms[1].rotation.set(0, 0, 0);
          wk.waveAt = wk.dir * (edge + 10);
        }
      } else {
        wk.facing = THREE.MathUtils.lerp(wk.facing, 0, .12);
        wk.x += wk.speed * wk.dir * dt;
        const t = clock * 7 * wk.speed + wk.phase;
        elf.legs[0].rotation.z = Math.sin(t) * .6;
        elf.legs[1].rotation.z = -Math.sin(t) * .6;
        elf.body.position.y = Math.abs(Math.cos(t)) * .06;
        elf.body.rotation.x = Math.sin(t) * .05;
        elf.gift.rotation.z = Math.sin(t) * .04;
        elf.head.rotation.z = Math.sin(t * .5) * .06;
        elf.hatTip.position.y = .28 + Math.cos(t) * .015;
        const passed = wk.dir > 0 ? wk.x > wk.waveAt : wk.x < wk.waveAt;
        if (passed && Math.abs(wk.waveAt) < halfW) {
          wk.waving = 2.6;
          christmasAudio.sleighBells(wk.x / halfW, .25);
        }
        if (wk.dir * wk.x > edge) {
          wk.x = -wk.dir * edge;
          wk.waveAt = (Math.random() - .5) * halfW * 1.4;
        }
      }
      elf.group.position.set(wk.x, 0, wk.z);
      elf.group.scale.setScalar(wk.scale);
      elf.group.rotation.y = (wk.dir > 0 ? 0 : Math.PI) + wk.facing;
      wk.shadow.position.set(wk.x, .01, wk.z);
      wk.shadow.scale.set(.9 * wk.scale, .5 * wk.scale, 1);
    });
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = performance.now(); });
  io.observe(canvas);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    pmrem.dispose();
    renderer.dispose();
  };
}
