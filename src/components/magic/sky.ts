// Escena "cielo": Santa vuela en 3D por toda la ventana, lanza regalos que estallan
// en chispas y suena con cascabeles posicionales. Canvas fijo, sin capturar clics.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { christmasAudio } from './audio';
import { glowTexture, makeGift, makeSleighRig } from './models';

export interface SkyOptions { firstDelay?: number }

interface Gift { obj: THREE.Group; vel: THREE.Vector3; spin: THREE.Vector3; landY: number; age: number }
interface Pass { curve: THREE.CatmullRomCurve3; duration: number; t: number; whooshed: boolean; nextGift: number; nextBell: number }

const FOV = 35, CAM_Z = 22;
const POOL = 1400;

export function mountSky(canvas: HTMLCanvasElement, options: SkyOptions) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .55;
  const camera = new THREE.PerspectiveCamera(FOV, 1, .1, 200);
  camera.position.set(0, 0, CAM_Z);

  scene.add(new THREE.HemisphereLight('#fff1d6', '#18352f', 1.1));
  const key = new THREE.DirectionalLight('#ffe2b0', 2.6);
  key.position.set(4, 8, 10);
  const rim = new THREE.DirectionalLight('#8fc6ff', 1.6);
  rim.position.set(-6, 4, -8);
  scene.add(key, rim);

  // ── Trineo ──
  const rig = makeSleighRig();
  const flyer = new THREE.Group();
  const banker = new THREE.Group();
  flyer.add(banker);
  banker.add(rig.root);
  scene.add(flyer);
  const redGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,70,60,.9)', 'rgba(200,20,30,.35)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55 }));
  redGlow.scale.set(5.5, 4, 1);
  redGlow.position.copy(rig.santaCenter).add(new THREE.Vector3(0, 0, -.6));
  rig.root.add(redGlow);
  const noseGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,90,80,1)', 'rgba(255,0,0,.4)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  noseGlow.scale.setScalar(1.1);
  noseGlow.position.copy(rig.rudolphNose);
  rig.root.add(noseGlow);
  const noseLight = new THREE.PointLight('#ff3020', 3, 4, 2);
  noseLight.position.copy(rig.rudolphNose);
  rig.root.add(noseLight);
  const santaLight = new THREE.PointLight('#ff5a40', 6, 6, 2);
  santaLight.position.copy(rig.santaCenter).add(new THREE.Vector3(.6, 1, 1.6));
  rig.root.add(santaLight);
  flyer.visible = false;

  // ── Partículas (estela mágica y explosiones de regalos) ──
  const pPos = new Float32Array(POOL * 3);
  const pCol = new Float32Array(POOL * 3);
  const pVel = new Float32Array(POOL * 3);
  const pLife = new Float32Array(POOL);
  const pMax = new Float32Array(POOL);
  const pBase = new Float32Array(POOL * 3);
  let pCursor = 0;
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  // Aditivo puro sin escribir alfa: sobre el canvas transparente la luz se suma a la página
  // y las chispas que se apagan (color negro) desaparecen en vez de verse como puntos oscuros.
  const sparkMaterial = new THREE.PointsMaterial({ size: .32, map: glowTexture(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true });
  sparkMaterial.blending = THREE.CustomBlending;
  sparkMaterial.blendSrc = THREE.SrcAlphaFactor;
  sparkMaterial.blendDst = THREE.OneFactor;
  sparkMaterial.blendSrcAlpha = THREE.ZeroFactor;
  sparkMaterial.blendDstAlpha = THREE.OneFactor;
  const points = new THREE.Points(pGeo, sparkMaterial);
  points.frustumCulled = false;
  scene.add(points);
  const sparkColors = ['#ffe08a', '#fff6dd', '#ffb347', '#ff6b6b', '#9fe8c0'].map((c) => new THREE.Color(c));

  const emit = (pos: THREE.Vector3, vel: THREE.Vector3, life: number, color: THREE.Color) => {
    const i = pCursor;
    pCursor = (pCursor + 1) % POOL;
    pPos.set([pos.x, pos.y, pos.z], i * 3);
    pVel.set([vel.x, vel.y, vel.z], i * 3);
    pBase.set([color.r, color.g, color.b], i * 3);
    pLife[i] = life;
    pMax[i] = life;
  };

  // ── Regalos ──
  const gifts: Gift[] = [];
  const giftTemplates = Array.from({ length: 6 }, (_, i) => makeGift(.42, i));
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();

  // ── Geometría de la vista ──
  let width = 1, height = 1;
  const halfH = (z: number) => Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * (CAM_Z - z);
  const halfW = (z: number) => halfH(z) * camera.aspect;
  const resize = () => {
    // una pestaña oculta o minimizada puede reportar 0×0: nunca dividir entre cero
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Escala del trineo según el ancho visible (más grande en pantallas anchas, legible en celular)
    const visibleW = halfW(0) * 2;
    rig.root.scale.setScalar(THREE.MathUtils.clamp(visibleW / 24, .4, 1));
  };
  resize();
  window.addEventListener('resize', resize);

  // ── Rutas de vuelo ──
  const makePass = (): Pass => {
    const W = halfW(0), H = halfH(0);
    const dir = Math.random() < .5 ? 1 : -1;
    const kind = Math.floor(Math.random() * 4);
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    let pts: THREE.Vector3[];
    if (kind === 0) {
      // barrido ondulado de lado a lado
      pts = [-1.5, -.8, -.25, .3, .85, 1.5].map((f, i) => new THREE.Vector3(f * W * dir, H * (.35 + Math.sin(i * 1.7) * .25) + rnd(-1, 1), rnd(-6, 2)));
    } else if (kind === 1) {
      // aparece al fondo, se acerca a la cámara y se aleja
      pts = [
        new THREE.Vector3(-W * 1.1 * dir, H * .8, -40),
        new THREE.Vector3(-W * .4 * dir, H * .55, -18),
        new THREE.Vector3(W * .05 * dir, H * .2, -2),
        new THREE.Vector3(W * .5 * dir, H * .1, 5),
        new THREE.Vector3(W * 1.7 * dir, H * .3, 7),
      ];
    } else if (kind === 2) {
      // picada en diagonal desde arriba
      pts = [
        new THREE.Vector3(-W * 1.5 * dir, H * 1.3, -8),
        new THREE.Vector3(-W * .5 * dir, H * .5, -3),
        new THREE.Vector3(W * .1 * dir, -H * .1, 1),
        new THREE.Vector3(W * .7 * dir, H * .2, -2),
        new THREE.Vector3(W * 1.6 * dir, H * .9, -10),
      ];
    } else {
      // gira alrededor del centro de la pantalla (vuelta en profundidad)
      pts = [
        new THREE.Vector3(-W * 1.5 * dir, H * .4, 0),
        new THREE.Vector3(-W * .3 * dir, H * .5, 3),
        new THREE.Vector3(W * .45 * dir, H * .25, -4),
        new THREE.Vector3(0, H * .05, -14),
        new THREE.Vector3(-W * .5 * dir, H * .3, -10),
        new THREE.Vector3(-W * .1 * dir, H * .6, -2),
        new THREE.Vector3(W * 1.6 * dir, H * .5, 1),
      ];
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const length = curve.getLength();
    const duration = Number.isFinite(length) ? THREE.MathUtils.clamp(length / 3.2, 9, 20) : 12;
    return { curve, duration, t: 0, whooshed: false, nextGift: 1.2, nextBell: 0 };
  };

  let pass: Pass | null = null;
  let waitUntil = (options.firstDelay ?? 1.5);
  let clock = 0;
  let bank = 0;
  const up = new THREE.Vector3(0, 1, 0);
  const basis = new THREE.Matrix4();
  const side = new THREE.Vector3();
  const realUp = new THREE.Vector3();
  const prevTangent = new THREE.Vector3(1, 0, 0);

  const toScreen = (v: THREE.Vector3) => tmp2.copy(v).project(camera);

  const throwGift = (spread = 1) => {
    const tpl = giftTemplates[Math.floor(Math.random() * giftTemplates.length)];
    const obj = tpl.clone();
    rig.root.localToWorld(tmp.copy(rig.sackAnchor));
    obj.position.copy(tmp);
    obj.scale.setScalar(rig.root.scale.x);
    obj.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    scene.add(obj);
    const vel = new THREE.Vector3((Math.random() - .5) * 3 * spread, 2.5 + Math.random() * 2.5, 2 + Math.random() * 4 * spread);
    if (pass) vel.addScaledVector(pass.curve.getTangentAt(Math.min(pass.t, .999)), 2.5);
    const landNdc = -.35 - Math.random() * .55;
    gifts.push({ obj, vel, spin: new THREE.Vector3(Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 6 - 3), landY: landNdc, age: 0 });
  };

  const burst = (pos: THREE.Vector3, count = 60) => {
    for (let i = 0; i < count; i += 1) {
      tmp.set(Math.random() - .5, Math.random() - .3, Math.random() - .5).normalize().multiplyScalar(2 + Math.random() * 5);
      emit(pos, tmp, .8 + Math.random() * .9, sparkColors[i % sparkColors.length]);
    }
    const ndc = toScreen(pos);
    christmasAudio.pop(ndc.x, .7);
  };

  // Tocar a Santa: cascabeles y una lluvia de regalos
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const hitSphere = new THREE.Sphere();
  const onPointer = (e: PointerEvent) => {
    if (!flyer.visible) return;
    pointer.set((e.clientX / width) * 2 - 1, -(e.clientY / height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    new THREE.Box3().setFromObject(rig.root).getBoundingSphere(hitSphere);
    hitSphere.radius *= .8;
    if (raycaster.ray.intersectsSphere(hitSphere)) {
      christmasAudio.sleighBells(pointer.x, 1);
      for (let i = 0; i < 5; i += 1) window.setTimeout(() => throwGift(1.6), i * 120);
    }
  };
  window.addEventListener('pointerdown', onPointer);

  // ── Bucle ──
  let last = performance.now();
  let raf = 0;
  let running = true;
  let idleFrames = 0;
  const color = new THREE.Color();

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    clock += dt;

    if (!pass && clock > waitUntil) {
      if (window.innerWidth > 0 && window.innerHeight > 0) {
        if (width !== window.innerWidth || height !== window.innerHeight) resize();
        pass = makePass();
        flyer.visible = true;
      } else waitUntil = clock + 1;
    }

    if (pass) {
      pass.t += dt / pass.duration;
      if (pass.t >= 1 || !Number.isFinite(pass.t)) {
        pass = null;
        flyer.visible = false;
        waitUntil = clock + 5 + Math.random() * 7;
      } else {
        const p = pass.curve.getPointAt(pass.t);
        const tangent = pass.curve.getTangentAt(pass.t);
        flyer.position.copy(p);
        // orientación: +X del modelo sigue la ruta; el alabeo depende de la curvatura
        side.crossVectors(tangent, up);
        if (side.lengthSq() < 1e-4) side.set(0, 0, 1);
        side.normalize();
        realUp.crossVectors(side, tangent).normalize();
        basis.makeBasis(tangent, realUp, side);
        flyer.quaternion.setFromRotationMatrix(basis);
        const turn = prevTangent.clone().cross(tangent).y / Math.max(dt, 1e-3);
        bank = THREE.MathUtils.lerp(bank, THREE.MathUtils.clamp(-turn * .9, -.7, .7), .05);
        banker.rotation.x = bank;
        prevTangent.copy(tangent);
        rig.update(clock);
        banker.position.y = Math.sin(clock * 2.1) * .15;

        // estela de polvo de estrellas desde patines y nariz de Rudolph
        for (let k = 0; k < 3; k += 1) {
          rig.root.localToWorld(tmp.set(THREE.MathUtils.lerp(rig.runners[0], rig.runners[1], Math.random()), -.3, (Math.random() - .5) * .8));
          emit(tmp, tmp2.set((Math.random() - .5) * .4, -.6 - Math.random() * .6, (Math.random() - .5) * .4), 1.2 + Math.random() * 1.2, sparkColors[k % 2]);
        }
        rig.root.localToWorld(tmp.copy(rig.rudolphNose));
        emit(tmp, tmp2.set(0, -.2, 0), .5, sparkColors[3]);

        const ndc = toScreen(flyer.position);
        const onScreen = Math.abs(ndc.x) < 1.1 && Math.abs(ndc.y) < 1.1 && ndc.z < 1;
        const closeness = THREE.MathUtils.clamp((flyer.position.z + 20) / 28, .15, 1);
        if (onScreen && clock > pass.nextBell) {
          christmasAudio.sleighBells(ndc.x, closeness);
          pass.nextBell = clock + .22 + Math.random() * .2;
        }
        if (onScreen && !pass.whooshed && flyer.position.z > 0) {
          pass.whooshed = true;
          christmasAudio.whoosh(ndc.x, closeness);
        }
        if (onScreen && Math.abs(ndc.x) < .85 && clock > pass.nextGift) {
          throwGift();
          pass.nextGift = clock + .7 + Math.random() * 1.1;
        }
      }
    }

    // física de regalos
    for (let i = gifts.length - 1; i >= 0; i -= 1) {
      const g = gifts[i];
      g.age += dt;
      g.vel.y -= 9.5 * dt;
      g.vel.multiplyScalar(1 - .25 * dt);
      g.obj.position.addScaledVector(g.vel, dt);
      g.obj.rotation.x += g.spin.x * dt;
      g.obj.rotation.y += g.spin.y * dt;
      g.obj.rotation.z += g.spin.z * dt;
      if (Math.random() < .5) emit(g.obj.position, tmp.set(0, .3, 0), .5, sparkColors[0]);
      const ndc = toScreen(g.obj.position);
      if ((g.vel.y < 0 && ndc.y < g.landY) || g.age > 6 || g.obj.position.z > CAM_Z - 2) {
        burst(g.obj.position);
        scene.remove(g.obj);
        gifts.splice(i, 1);
      }
    }

    // partículas
    let alive = 0;
    for (let i = 0; i < POOL; i += 1) {
      if (pLife[i] <= 0) { pCol[i * 3] = pCol[i * 3 + 1] = pCol[i * 3 + 2] = 0; continue; }
      alive += 1;
      pLife[i] -= dt;
      const k = Math.max(0, pLife[i] / pMax[i]);
      pVel[i * 3 + 1] -= 1.6 * dt;
      for (let a = 0; a < 3; a += 1) {
        pVel[i * 3 + a] *= 1 - 1.2 * dt;
        pPos[i * 3 + a] += pVel[i * 3 + a] * dt;
      }
      const twinkle = .7 + .3 * Math.sin(clock * 20 + i);
      color.setRGB(pBase[i * 3], pBase[i * 3 + 1], pBase[i * 3 + 2]).multiplyScalar(k * twinkle);
      pCol.set([color.r, color.g, color.b], i * 3);
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;

    // sin nada en pantalla: no gastar GPU
    if (!flyer.visible && gifts.length === 0 && alive === 0) {
      idleFrames += 1;
      if (idleFrames > 2) return;
    } else idleFrames = 0;
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  const onVisibility = () => {
    if (document.hidden && running) { cancelAnimationFrame(raf); running = false; }
    else if (!document.hidden && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  };
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointerdown', onPointer);
    document.removeEventListener('visibilitychange', onVisibility);
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points || o instanceof THREE.LineSegments) o.geometry.dispose();
    });
    pmrem.dispose();
    renderer.dispose();
  };
}
