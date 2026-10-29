// Modelos 3D procedurales con estética de juguete de plastilina (igual que el fondo).
import * as THREE from 'three';

const std = (color: THREE.ColorRepresentation, roughness = .7, metalness = 0, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });

export const MAT = {
  red: std('#c0141f', .42, 0, { clearcoat: .7, clearcoatRoughness: .25 }),
  velvet: std('#b5121c', .78, 0, { sheen: 1, sheenColor: new THREE.Color('#ff6b6b'), sheenRoughness: .5 }),
  fur: std('#fbf6ec', .95, 0, { sheen: 1, sheenColor: new THREE.Color('#ffffff') }),
  skin: std('#f2b694', .62),
  cheek: std('#ec8a7a', .6),
  black: std('#1c1414', .45),
  gold: std('#e2b04a', .28, .9),
  brown: std('#8a5632', .82),
  tan: std('#d6ad7b', .8),
  darkBrown: std('#3a2416', .7),
  antler: std('#e8d6ac', .7),
  green: std('#1f7a46', .7, 0, { sheen: .6, sheenColor: new THREE.Color('#7ff0a8') }),
  darkGreen: std('#145238', .75),
  sack: std('#7a3b22', .92),
  cushion: std('#13563d', .85),
  white: std('#ffffff', .6),
  eye: std('#0d0a0a', .15),
  rudolph: new THREE.MeshStandardMaterial({ color: '#ff2a2a', emissive: '#ff1818', emissiveIntensity: 2.4, roughness: .3 }),
};

const giftPalettes: [string, string][] = [
  ['#c8202c', '#f1c45e'], ['#1d7a4a', '#f4e4c1'], ['#f1c45e', '#b3121c'], ['#2f5f9e', '#f6f0e2'], ['#7a2c6b', '#f1c45e'], ['#f6f0e2', '#c8202c'],
];

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
}

const sphere = (r: number, seg = 24) => new THREE.SphereGeometry(r, seg, Math.round(seg * .75));

/** Cápsula (o cilindro) que une dos puntos: brazos, piernas, cuellos. */
function limb(a: THREE.Vector3, b: THREE.Vector3, radius: number, material: THREE.Material) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const length = dir.length();
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(.001, length), 6, 14), material);
  m.position.copy(a).addScaledVector(dir, .5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

function tube(points: [number, number, number][], radius: number, material: THREE.Material, segments = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 10, false), material);
}

// ───────────────────────── Regalos ─────────────────────────
export function makeGift(size = .32, paletteIndex = Math.floor(Math.random() * giftPalettes.length)) {
  const [box, ribbon] = giftPalettes[paletteIndex % giftPalettes.length];
  const boxMat = std(box, .5, 0, { clearcoat: .5, clearcoatRoughness: .3 });
  const ribbonMat = std(ribbon, .35, .25, { sheen: 1, sheenColor: new THREE.Color('#ffffff') });
  const g = new THREE.Group();
  const w = size, h = size * .85, d = size;
  g.add(mesh(new THREE.BoxGeometry(w, h, d, 1, 1, 1), boxMat));
  g.add(mesh(new THREE.BoxGeometry(w * 1.02, h * 1.02, d * .18), ribbonMat));
  g.add(mesh(new THREE.BoxGeometry(w * .18, h * 1.02, d * 1.02), ribbonMat));
  const lid = mesh(new THREE.BoxGeometry(w * 1.08, h * .16, d * 1.08), boxMat, 0, h * .5, 0);
  g.add(lid);
  const loop = new THREE.TorusGeometry(size * .16, size * .05, 8, 20);
  const left = mesh(loop, ribbonMat, -size * .13, h * .62, 0);
  left.rotation.set(0, Math.PI / 2, .7);
  const right = mesh(loop, ribbonMat, size * .13, h * .62, 0);
  right.rotation.set(0, Math.PI / 2, -.7);
  g.add(left, right, mesh(sphere(size * .07, 10), ribbonMat, 0, h * .6, 0));
  return g;
}

// ───────────────────────── Santa en su trineo ─────────────────────────
function makeSleigh() {
  const g = new THREE.Group();
  // perfil lateral del trineo, con la voluta delantera
  const s = new THREE.Shape();
  s.moveTo(-1.0, 0);
  s.lineTo(.62, 0);
  s.bezierCurveTo(1.05, 0, 1.22, .38, 1.12, .72);
  s.bezierCurveTo(1.05, .98, .78, 1.0, .72, .82);
  s.bezierCurveTo(.68, .66, .86, .62, .9, .72);
  s.bezierCurveTo(.88, .52, .66, .5, .45, .52);
  s.lineTo(-.55, .52);
  s.bezierCurveTo(-.7, .52, -.72, 1.12, -.92, 1.16);
  s.bezierCurveTo(-1.12, 1.18, -1.18, .9, -1.12, .55);
  s.bezierCurveTo(-1.1, .25, -1.08, .05, -1.0, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: .9, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 4, curveSegments: 24 });
  geo.translate(0, 0, -.45);
  g.add(new THREE.Mesh(geo, MAT.red));

  // ribetes dorados y patines
  for (const z of [-.53, .53]) {
    g.add(tube([[-1.08, .7, z], [-.95, 1.13, z], [-.7, .9, z], [-.55, .56, z], [.45, .56, z], [.88, .74, z], [1.1, .7, z], [.95, .95, z]], .028, MAT.gold, 80));
    g.add(tube([[-1.15, -.32, z * .85], [-.4, -.36, z * .85], [.7, -.36, z * .85], [1.25, -.25, z * .85], [1.4, .05, z * .85], [1.26, .22, z * .85], [1.12, .1, z * .85]], .045, MAT.gold, 80));
    for (const x of [-.7, .45]) g.add(limb(new THREE.Vector3(x, .02, z * .8), new THREE.Vector3(x, -.33, z * .85), .035, MAT.gold));
  }
  // asiento acolchonado
  const seat = mesh(new THREE.BoxGeometry(.9, .18, .86), MAT.cushion, -.15, .6, 0);
  g.add(seat);
  return g;
}

function makeSanta() {
  const g = new THREE.Group();
  const torso = mesh(sphere(.42, 32), MAT.velvet, -.2, .98, 0);
  torso.scale.set(1, 1.12, 1);
  g.add(torso);
  // ribete de piel al frente y cinturón
  const furFront = mesh(new THREE.CapsuleGeometry(.07, .62, 6, 12), MAT.fur, .18, 1.0, 0);
  furFront.rotation.z = .12;
  g.add(furFront);
  const belt = mesh(new THREE.CylinderGeometry(.43, .43, .1, 32), MAT.black, -.2, .84, 0);
  g.add(belt, mesh(new THREE.BoxGeometry(.06, .13, .16), MAT.gold, .23, .84, 0));

  // cabeza
  const head = new THREE.Group();
  head.position.set(-.12, 1.56, 0);
  head.add(mesh(sphere(.23, 32), MAT.skin));
  head.add(mesh(sphere(.07, 16), MAT.cheek, .15, -.02, .1), mesh(sphere(.07, 16), MAT.cheek, .15, -.02, -.1));
  head.add(mesh(sphere(.055, 16), MAT.cheek, .23, .0, 0));
  head.add(mesh(sphere(.028, 10), MAT.eye, .19, .07, .08), mesh(sphere(.028, 10), MAT.eye, .19, .07, -.08));
  // cejas
  for (const z of [-.085, .085]) {
    const brow = mesh(new THREE.CapsuleGeometry(.022, .07, 4, 8), MAT.fur, .2, .13, z);
    brow.rotation.x = Math.PI / 2;
    head.add(brow);
  }
  // barba esponjosa
  const beard = mesh(sphere(.22, 24), MAT.fur, .07, -.18, 0);
  beard.scale.set(.85, 1.25, 1.15);
  head.add(beard);
  [[.12, -.32, .08], [.12, -.32, -.08], [.1, -.4, 0], [.02, -.1, .17], [.02, -.1, -.17]].forEach(([x, y, z]) => head.add(mesh(sphere(.11, 16), MAT.fur, x, y, z)));
  for (const z of [-.08, .08]) {
    const stache = mesh(sphere(.075, 14), MAT.fur, .23, -.06, z);
    stache.scale.set(.7, .7, 1.4);
    stache.rotation.x = z > 0 ? .4 : -.4;
    head.add(stache);
  }
  head.add(mesh(sphere(.2, 20), MAT.fur, -.08, .02, 0));
  // gorro
  const hat = new THREE.Group();
  hat.position.set(-.03, .17, 0);
  const brim = mesh(new THREE.TorusGeometry(.2, .065, 12, 32), MAT.fur);
  brim.rotation.x = Math.PI / 2;
  const cone = mesh(new THREE.ConeGeometry(.21, .48, 28, 1, true), MAT.velvet, -.12, .2, 0);
  cone.rotation.z = .75;
  hat.add(brim, cone, mesh(sphere(.075, 16), MAT.fur, -.33, .32, 0));
  head.add(hat);
  g.add(head);

  // sombrero/hombros/brazos hacia las riendas
  const hands: THREE.Vector3[] = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Vector3(-.15, 1.2, side * .36);
    const elbow = new THREE.Vector3(.12, .98, side * .44);
    const hand = new THREE.Vector3(.42, 1.04, side * .26);
    g.add(limb(shoulder, elbow, .11, MAT.velvet), limb(elbow, hand, .1, MAT.velvet));
    g.add(mesh(new THREE.TorusGeometry(.1, .045, 8, 18), MAT.fur, hand.x - .07, hand.y - .01, hand.z).rotateY(Math.PI / 2));
    g.add(mesh(sphere(.09, 16), MAT.black, hand.x + .03, hand.y, hand.z));
    hands.push(hand.clone().add(new THREE.Vector3(.05, 0, 0)));
  }
  // costal de regalos
  const sack = mesh(sphere(.42, 28), MAT.sack, -.82, 1.02, 0);
  sack.scale.set(.95, 1.05, 1.05);
  g.add(sack);
  const giftsInSack = [makeGift(.26, 0), makeGift(.22, 1), makeGift(.2, 2)];
  giftsInSack[0].position.set(-.82, 1.42, .1);
  giftsInSack[0].rotation.set(.2, .4, .3);
  giftsInSack[1].position.set(-.95, 1.38, -.16);
  giftsInSack[1].rotation.set(-.3, .2, -.4);
  giftsInSack[2].position.set(-.62, 1.36, -.1);
  giftsInSack[2].rotation.set(.1, -.5, .2);
  g.add(...giftsInSack);
  return { group: g, hands, head };
}

export interface Reindeer { group: THREE.Group; legs: THREE.Group[]; head: THREE.Group; harness: THREE.Vector3; phase: number }

function makeReindeer(isRudolph: boolean): Reindeer {
  const g = new THREE.Group();
  const body = mesh(new THREE.CapsuleGeometry(.22, .5, 8, 20), MAT.brown, 0, .78, 0);
  body.rotation.z = Math.PI / 2;
  const belly = mesh(new THREE.CapsuleGeometry(.17, .38, 6, 16), MAT.tan, 0, .7, 0);
  belly.rotation.z = Math.PI / 2;
  g.add(body, belly);
  g.add(mesh(sphere(.09, 12), MAT.fur, -.48, .88, 0));
  // arnés con cascabeles
  const strap = mesh(new THREE.TorusGeometry(.225, .035, 8, 28), MAT.red, .12, .78, 0);
  strap.rotation.y = Math.PI / 2;
  g.add(strap);
  for (const a of [-.9, -.3, .3, .9]) g.add(mesh(sphere(.045, 12), MAT.gold, .12 + Math.sin(a) * .02, .78 - Math.cos(a) * .24, Math.sin(a) * .24));

  const head = new THREE.Group();
  head.position.set(.42, 1.12, 0);
  head.add(limb(new THREE.Vector3(-.16, -.22, 0), new THREE.Vector3(0, 0, 0), .1, MAT.brown));
  const skull = mesh(sphere(.15, 24), MAT.brown, .04, .02, 0);
  skull.scale.set(1.2, 1, .95);
  const snout = mesh(sphere(.1, 20), MAT.tan, .2, -.04, 0);
  snout.scale.set(1.2, .85, .9);
  head.add(skull, snout);
  head.add(mesh(sphere(isRudolph ? .06 : .045, 16), isRudolph ? MAT.rudolph : MAT.black, .32, -.02, 0));
  head.add(mesh(sphere(.026, 10), MAT.eye, .14, .08, .1), mesh(sphere(.026, 10), MAT.eye, .14, .08, -.1));
  for (const side of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(.05, .16, 12), MAT.brown, -.02, .1, side * .14);
    ear.rotation.x = side * -1.1;
    head.add(ear);
    head.add(tube([[-.02, .1, side * .07], [-.06, .3, side * .14], [-.16, .46, side * .2], [-.28, .52, side * .2]], .022, MAT.antler, 24));
    head.add(tube([[-.07, .32, side * .15], [.02, .44, side * .2]], .016, MAT.antler, 8));
    head.add(tube([[-.14, .44, side * .19], [-.1, .58, side * .24]], .015, MAT.antler, 8));
  }
  // collar con cascabel
  const collar = mesh(new THREE.TorusGeometry(.1, .025, 8, 20), MAT.red, -.1, -.13, 0);
  collar.rotation.set(Math.PI / 2, 0, .7);
  head.add(collar, mesh(sphere(.045, 12), MAT.gold, -.04, -.2, 0));
  g.add(head);

  const legs: THREE.Group[] = [];
  for (const [x, z] of [[.24, .12], [.24, -.12], [-.24, .12], [-.24, -.12]]) {
    const pivot = new THREE.Group();
    pivot.position.set(x, .68, z);
    pivot.add(limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -.26, 0), .06, MAT.brown));
    const lower = new THREE.Group();
    lower.position.y = -.28;
    lower.add(limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3(.02, -.24, 0), .045, MAT.brown));
    lower.add(mesh(new THREE.CylinderGeometry(.05, .06, .07, 12), MAT.darkBrown, .02, -.3, 0));
    pivot.add(lower);
    g.add(pivot);
    legs.push(pivot);
  }
  return { group: g, legs, head, harness: new THREE.Vector3(.12, .9, 0), phase: Math.random() * Math.PI * 2 };
}

export interface SleighRig {
  root: THREE.Group;
  reindeer: Reindeer[];
  reins: THREE.LineSegments;
  hands: THREE.Vector3[];
  sackAnchor: THREE.Vector3;
  santaCenter: THREE.Vector3;
  runners: [number, number];
  rudolphNose: THREE.Vector3;
  santaHead: THREE.Group;
  update: (time: number) => void;
}

const TEAM_OFFSET = -2.7, REINDEER_SCALE = 1.45, REINDEER_Y = -.3;

export function makeSleighRig(): SleighRig {
  const root = new THREE.Group();
  const team = new THREE.Group();
  root.add(team);
  team.add(makeSleigh());
  const santa = makeSanta();
  santa.group.position.y = .12;
  santa.group.scale.setScalar(1.12);
  team.add(santa.group);

  const layout: [number, number, boolean][] = [[2.3, .42, false], [2.3, -.42, false], [3.8, .42, false], [3.8, -.42, false], [5.3, 0, true]];
  const reindeer = layout.map(([x, z, isRudolph]) => {
    const r = makeReindeer(isRudolph);
    r.group.position.set(x, REINDEER_Y, z);
    r.group.scale.setScalar(REINDEER_SCALE);
    team.add(r.group);
    return r;
  });

  const reinPositions = new Float32Array(reindeer.length * 2 * 3 * 2);
  const reinGeo = new THREE.BufferGeometry();
  reinGeo.setAttribute('position', new THREE.BufferAttribute(reinPositions, 3));
  const reins = new THREE.LineSegments(reinGeo, new THREE.LineBasicMaterial({ color: '#e7c27a', transparent: true, opacity: .85 }));
  team.add(reins);

  // centra el conjunto en el origen
  team.position.x = TEAM_OFFSET;
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();

  const update = (time: number) => {
    let i = 0;
    reindeer.forEach((r, idx) => {
      const t = time * 9 + r.phase;
      // galope: patas delanteras y traseras desfasadas, cuerpo que sube y baja
      r.legs.forEach((leg, li) => {
        const front = li < 2;
        const swing = Math.sin(t + (front ? 0 : Math.PI * .8) + (li % 2) * .35);
        leg.rotation.z = swing * .75;
        (leg.children[1] as THREE.Group).rotation.z = Math.max(0, -Math.cos(t + (front ? 0 : 2.5))) * (front ? -1.2 : 1.1);
      });
      r.group.position.y = REINDEER_Y + Math.abs(Math.sin(t * .5)) * .15;
      r.group.rotation.z = Math.sin(t) * .06;
      r.head.rotation.z = Math.sin(t + 1) * .1;
      // riendas: mano de Santa → arnés del reno
      const hand = tmp2.copy(santa.hands[idx % 2]).applyMatrix4(santa.group.matrix);
      tmp.copy(r.harness).applyMatrix4(r.group.matrix);
      reinPositions.set([hand.x, hand.y, hand.z, tmp.x, tmp.y, tmp.z], i);
      i += 6;
      if (idx >= 2) {
        const prev = reindeer[idx - 2] ?? reindeer[0];
        const p = new THREE.Vector3(.35, .9, 0).applyMatrix4(prev.group.matrix);
        reinPositions.set([p.x, p.y, p.z, tmp.x, tmp.y, tmp.z], i);
        i += 6;
      }
    });
    reinGeo.attributes.position.needsUpdate = true;
    reinGeo.setDrawRange(0, i / 3);
    santa.head.rotation.z = Math.sin(time * 2.2) * .06;
    santa.head.rotation.y = Math.sin(time * 1.3) * .15;
  };

  return {
    root,
    reindeer,
    reins,
    hands: santa.hands,
    sackAnchor: new THREE.Vector3(TEAM_OFFSET - .95, 1.75, 0),
    santaCenter: new THREE.Vector3(TEAM_OFFSET - .2, 1.1, 0),
    runners: [TEAM_OFFSET - 1.1, TEAM_OFFSET + 1.3],
    rudolphNose: new THREE.Vector3(TEAM_OFFSET + 5.3 + .74 * REINDEER_SCALE, REINDEER_Y + 1.1 * REINDEER_SCALE, 0),
    santaHead: santa.head,
    update,
  };
}

// ───────────────────────── Duendes ─────────────────────────
export interface Elf { group: THREE.Group; legs: THREE.Group[]; arms: THREE.Group[]; body: THREE.Group; head: THREE.Group; hatTip: THREE.Group; gift: THREE.Group }

/** Tubo que se adelgaza a lo largo de una curva: el gorro flexible del duende. */
function taperedTube(points: [number, number, number][], r0: number, r1: number, material: THREE.Material, tubular = 40, radial = 20) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const frames = curve.computeFrenetFrames(tubular, false);
  const pos: number[] = [];
  const idx: number[] = [];
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i <= tubular; i += 1) {
    const t = i / tubular;
    curve.getPointAt(t, p);
    const r = THREE.MathUtils.lerp(r0, r1, t ** .75);
    for (let j = 0; j <= radial; j += 1) {
      const a = (j / radial) * Math.PI * 2;
      n.copy(frames.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
      pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
    }
  }
  for (let i = 0; i < tubular; i += 1) {
    for (let j = 0; j < radial; j += 1) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material);
  m.userData.tip = curve.getPointAt(1);
  return m;
}

export function makeElf(variant = 0): Elf {
  const green = variant % 2 === 0;
  const outfit = green ? MAT.green : std('#b3202a', .72, 0, { sheen: .6, sheenColor: new THREE.Color('#ff9a9a') });
  const accent = green ? MAT.velvet : MAT.green;
  const hair = std(['#8a4b23', '#c9772c', '#5a3420'][variant % 3], .85);
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);

  // piernas a rayas con botas de punta enroscada
  const cream = std('#f6efe2', .7);
  const legs: THREE.Group[] = [];
  for (const z of [.075, -.075]) {
    const leg = new THREE.Group();
    leg.position.set(0, .3, z);
    for (let k = 0; k < 4; k += 1) leg.add(mesh(new THREE.CylinderGeometry(.045, .045, .058, 14), k % 2 ? cream : accent, 0, -.029 - k * .058, 0));
    const boot = mesh(sphere(.07, 18), MAT.darkBrown, .04, -.25, 0);
    boot.scale.set(1.5, .8, .9);
    leg.add(boot, tube([[.1, -.25, 0], [.16, -.22, 0], [.17, -.16, 0], [.13, -.15, 0]], .022, MAT.darkBrown, 16));
    leg.add(mesh(sphere(.025, 10), MAT.gold, .13, -.15, 0));
    g.add(leg);
    legs.push(leg);
  }

  // túnica con picos, cinturón y cuello
  const tunic = mesh(new THREE.CylinderGeometry(.13, .19, .3, 10), outfit, 0, .42, 0);
  const hem = mesh(new THREE.ConeGeometry(.2, .1, 10), outfit, 0, .29, 0);
  hem.rotation.x = Math.PI;
  const chest = mesh(sphere(.15, 24), outfit, 0, .52, 0);
  chest.scale.set(1, .9, 1);
  body.add(tunic, hem, chest);
  body.add(mesh(new THREE.CylinderGeometry(.15, .155, .045, 24), MAT.black, 0, .4, 0));
  body.add(mesh(new THREE.BoxGeometry(.02, .065, .07), MAT.gold, .15, .4, 0));
  const collar = mesh(new THREE.ConeGeometry(.16, .08, 8), accent, 0, .64, 0);
  collar.rotation.x = Math.PI;
  body.add(collar);
  [.5, .44].forEach((y) => body.add(mesh(sphere(.016, 8), MAT.gold, .148, y + .04, 0)));

  // cabeza grande y tierna
  const head = new THREE.Group();
  head.position.set(0, .84, 0);
  const skull = mesh(sphere(.2, 32), MAT.skin);
  skull.scale.set(1, .95, 1);
  head.add(skull);
  const white = std('#ffffff', .2);
  for (const z of [-.07, .07]) {
    const eye = mesh(sphere(.042, 16), white, .168, 0, z);
    eye.scale.set(.6, 1, 1);
    head.add(eye, mesh(sphere(.026, 12), MAT.eye, .193, -.005, z), mesh(sphere(.008, 6), white, .207, .01, z + .008));
    head.add(mesh(sphere(.042, 12), MAT.cheek, .15, -.085, z * 1.55));
  }
  head.add(mesh(sphere(.032, 12), MAT.cheek, .205, -.045, 0));
  const smile = mesh(new THREE.TorusGeometry(.045, .011, 6, 18, Math.PI), MAT.darkBrown, .175, -.095, 0);
  smile.rotation.set(0, Math.PI / 2, Math.PI);
  head.add(smile);
  // orejas puntiagudas hacia arriba y afuera
  for (const side of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(.05, .2, 14), MAT.skin, -.01, .02, side * .21);
    ear.scale.set(.6, 1, 1);
    ear.rotation.set(side * -1.0, 0, -.35);
    head.add(ear);
    // mechones que salen bajo el gorro, junto a las orejas
    [[.02, -.03], [-.08, -.06]].forEach(([x, y]) => head.add(mesh(sphere(.05, 12), hair, x, y, side * .175)));
  }
  // pelo que cubre nuca y costados: deja libre solo la cara
  const hairCap = mesh(sphere(.2, 32), hair, -.025, -.01, 0);
  hairCap.scale.set(1, .95, 1.03);
  head.add(hairCap);
  // doble cara: las piezas abiertas del gorro no deben verse huecas
  const hatMat = accent.clone();
  hatMat.side = THREE.DoubleSide;
  // capucha del gorro: envuelve coronilla, costados y nuca; solo deja abierta la cara
  const hood = mesh(new THREE.SphereGeometry(.232, 40, 20, Math.PI + .85, Math.PI * 2 - 1.7, 0, Math.PI * .6), hatMat);
  hood.scale.y = .96;
  head.add(hood);
  // gorro: asienta sobre la frente y cae doblado hacia atrás con su pompón
  const hat = new THREE.Group();
  hat.position.set(-.01, .045, 0);
  hat.rotation.z = .18;
  const brim = mesh(new THREE.TorusGeometry(.215, .055, 14, 36), MAT.fur);
  brim.rotation.x = Math.PI / 2;
  const cone = taperedTube([[0, -.06, 0], [-.01, .14, 0], [-.05, .3, 0], [-.16, .42, 0], [-.3, .4, 0], [-.38, .28, 0]], .22, .025, hatMat);
  // cúpula sólida que tapa toda la coronilla bajo el borde
  const crown = mesh(new THREE.SphereGeometry(.222, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), hatMat, 0, -.05, 0);
  crown.scale.y = .75;
  const hatTip = new THREE.Group();
  hatTip.position.copy(cone.userData.tip as THREE.Vector3);
  hatTip.add(mesh(sphere(.055, 16), MAT.fur));
  hat.add(crown, cone, brim, hatTip);
  head.add(hat);
  body.add(head);

  // brazos (pivotes en hombros) sosteniendo un regalo
  const arms: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(0, .58, side * .15);
    arm.add(limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3(.16, -.1, side * .01), .04, outfit));
    arm.add(mesh(sphere(.045, 12), MAT.skin, .19, -.11, side * .01));
    body.add(arm);
    arms.push(arm);
  }
  const gift = makeGift(.19, variant + 2);
  gift.position.set(.25, .46, 0);
  body.add(gift);
  return { group: g, legs, arms, body, head, hatTip, gift };
}

/** Textura radial suave para chispas y resplandores. */
export function glowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,220,150,.5)') {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, inner);
    grd.addColorStop(.3, mid);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
