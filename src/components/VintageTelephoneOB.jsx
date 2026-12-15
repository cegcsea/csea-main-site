import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import obs from '../data/bearers.js';
import './VintageTelephoneOB.css';

const DIAL_CATEGORIES = [
  { num: 1, category: 'Chairperson' },
  { num: 2, category: 'Vice Chairperson' },
  { num: 3, category: 'General Secretary' },
  { num: 4, category: 'Secretary - Contents' },
  { num: 5, category: 'Secretary - Courses' },
  { num: 6, category: 'Secretary - Design' },
  { num: 7, category: 'Secretary - Events' },
  { num: 8, category: 'Secretary - HR & Hospitality' },
  { num: 9, category: 'Secretary - Industrial Relations' },
  { num: 10, category: 'Secretary - Logistics' },
  { num: 11, category: 'Secretary - Marketing & Media' },
  { num: 12, category: 'Quality Assurance and Control' },
  { num: 13, category: 'Secretary - Tech' },
  { num: 14, category: 'Secretary - Community Development' },
];

const TOTAL_DIALS = DIAL_CATEGORIES.length; // 14

// Rotating dialWheel by -angleForDialNumber(dialNum) brings dialNum's button
// to the top pointer (12 o'clock / +Y in dialMount local space).
function angleForDialNumber(dialNum) {
  const index = Math.max(0, Math.min(TOTAL_DIALS - 1, dialNum - 1));
  return (index * Math.PI * 2) / TOTAL_DIALS;
}

function shortestAngleTarget(desired, current) {
  const twoPi = Math.PI * 2;
  let delta = (desired - current) % twoPi;
  if (delta > Math.PI) delta -= twoPi;
  if (delta < -Math.PI) delta += twoPi;
  return current + delta;
}

function createAntiqueBrassDialTexture(activeDialNum) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;
  const outerR = 476;

  ctx.clearRect(0, 0, size, size);

  const brassGrad = ctx.createRadialGradient(
    cx - 90,
    cy - 110,
    25,
    cx,
    cy,
    outerR
  );

  brassGrad.addColorStop(0, '#F0D58E');
  brassGrad.addColorStop(0.62, '#C49A4B');
  brassGrad.addColorStop(1, '#7A5922');

  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 16;
  ctx.strokeStyle = '#29221F';
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 8, 0, Math.PI * 2);
  ctx.stroke();

  const buttonOrbitR = 374;

  for (let i = 0; i < TOTAL_DIALS; i++) {
    const dialNum = i + 1;
    const isSelected = dialNum === activeDialNum;

    const theta = -Math.PI / 2 + (i * Math.PI * 2) / TOTAL_DIALS;

    const bx = cx + Math.cos(theta) * buttonOrbitR;
    const by = cy + Math.sin(theta) * buttonOrbitR;

    const buttonRadius = isSelected ? 64 : 58;

    const buttonGrad = ctx.createRadialGradient(
      bx - 15,
      by - 17,
      4,
      bx,
      by,
      buttonRadius
    );

    buttonGrad.addColorStop(0, isSelected ? '#FFFDF0' : '#F8E8B7');
    buttonGrad.addColorStop(0.72, isSelected ? '#E9D39B' : '#D7B66D');
    buttonGrad.addColorStop(1, '#8A642B');

    ctx.fillStyle = buttonGrad;

    ctx.beginPath();
    ctx.arc(bx, by, buttonRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = isSelected ? 10 : 8;
    ctx.strokeStyle = '#29221F';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bx, by, buttonRadius - 8, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 253, 240, 0.65)';
    ctx.stroke();

    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = isSelected ? '#702B3B' : '#181413';
    ctx.font = isSelected
      ? 'Bold 100px Georgia, "Times New Roman", serif'
      : 'Bold 90px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = isSelected ? '#702B3B' : '#181413';
    ctx.strokeText(String(dialNum), 0, 2);
    ctx.fillText(String(dialNum), 0, 2);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;

  return tex;
}

// Stationary upright center medallion so the active number never tilts or rotates
function createUprightCenterMedallionTexture(activeDialNum) {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  ctx.fillStyle = '#F5EBDD';
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 18;
  ctx.strokeStyle = '#702B3B';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 204, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#C7A054';
  ctx.stroke();

  ctx.fillStyle = '#702B3B';
  ctx.font = 'Bold 168px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(activeDialNum), cx, cy + 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;

  return tex;
}

function createDialPointerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, 256, 128);

  ctx.fillStyle = '#29221F';
  ctx.beginPath();
  ctx.moveTo(128, 116);
  ctx.lineTo(68, 28);
  ctx.lineTo(188, 28);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#702B3B';
  ctx.beginPath();
  ctx.moveTo(128, 102);
  ctx.lineTo(82, 38);
  ctx.lineTo(174, 38);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function buildBurgundyBrassTelephone(activeDialNum) {
  const root = new THREE.Group();

  const glossyBurgundyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#702B3B'),
    roughness: 0.18,
    metalness: 0.2,
    clearcoat: 0.88,
    clearcoatRoughness: 0.14,
  });

  const deepBurgundyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4E1B27'),
    roughness: 0.4,
    metalness: 0.25,
  });

  const antiqueBrassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C7A054'),
    roughness: 0.26,
    metalness: 0.86,
  });

  const lowerPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(2.84, 0.22, 2.54),
    glossyBurgundyMat
  );
  lowerPlinth.position.set(0, -1.04, -0.02);
  root.add(lowerPlinth);

  const midSteppedBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.56, 0.22, 2.24),
    deepBurgundyMat
  );
  midSteppedBase.position.set(0, -0.85, -0.06);
  root.add(midSteppedBase);

  const slopedBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 1.48, 0.82, 4, 1),
    glossyBurgundyMat
  );
  slopedBody.rotation.y = Math.PI / 4;
  slopedBody.scale.set(1.06, 1, 0.96);
  slopedBody.position.set(0, -0.34, -0.14);
  root.add(slopedBody);

  const cradleShelf = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.16, 0.64),
    glossyBurgundyMat
  );
  cradleShelf.position.set(0, 0.16, -0.26);
  root.add(cradleShelf);

  const leftProng = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.26, 0.22),
    glossyBurgundyMat
  );
  leftProng.position.set(-0.56, 0.32, -0.22);

  const rightProng = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.26, 0.22),
    glossyBurgundyMat
  );
  rightProng.position.set(0.56, 0.32, -0.22);
  root.add(leftProng, rightProng);

  const handsetGroup = new THREE.Group();
  handsetGroup.position.set(0, 0.52, -0.22);

  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.18, -0.05, 0.02),
    new THREE.Vector3(-0.76, 0.18, 0.06),
    new THREE.Vector3(0, 0.26, 0.08),
    new THREE.Vector3(0.76, 0.18, 0.06),
    new THREE.Vector3(1.18, -0.05, 0.02),
  ]);
  const handsetGrip = new THREE.Mesh(
    new THREE.TubeGeometry(arcCurve, 44, 0.108, 18, false),
    glossyBurgundyMat
  );

  const leftEarBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 28, 22),
    glossyBurgundyMat
  );
  leftEarBulb.scale.set(1.06, 0.82, 1.06);
  leftEarBulb.position.set(-1.18, -0.14, 0.02);

  const leftBrassRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.285, 0.015, 12, 36),
    antiqueBrassMat
  );
  leftBrassRing.rotation.x = Math.PI / 2;
  leftBrassRing.position.set(-1.18, -0.26, 0.02);

  const leftEarRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.27, 0.08, 28),
    deepBurgundyMat
  );
  leftEarRim.position.set(-1.18, -0.32, 0.02);

  const rightMouthBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 28, 22),
    glossyBurgundyMat
  );
  rightMouthBulb.scale.set(1.06, 0.84, 1.06);
  rightMouthBulb.position.set(1.18, -0.14, 0.02);

  const rightBrassRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.295, 0.015, 12, 36),
    antiqueBrassMat
  );
  rightBrassRing.rotation.x = Math.PI / 2;
  rightBrassRing.position.set(1.18, -0.27, 0.02);

  const rightMouthRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.28, 0.08, 28),
    deepBurgundyMat
  );
  rightMouthRim.position.set(1.18, -0.33, 0.02);

  handsetGroup.add(
    handsetGrip,
    leftEarBulb,
    leftBrassRing,
    leftEarRim,
    rightMouthBulb,
    rightBrassRing,
    rightMouthRim
  );
  root.add(handsetGroup);

  const cordPts = [];
  const coilTurns = 16;
  const totalSamples = 96;
  for (let i = 0; i <= totalSamples; i++) {
    const t = i / totalSamples;
    const angle = t * Math.PI * 2 * coilTurns;
    const coilR = 0.055;
    const x = -1.28 - t * 0.16 + Math.cos(angle) * coilR;
    const y = 0.22 - t * 1.2 + Math.sin(angle) * coilR * 0.45;
    const z = -0.18 + t * 0.42 + Math.sin(angle) * coilR;
    cordPts.push(new THREE.Vector3(x, y, z));
  }
  const coiledCord = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 120, 0.022, 10, false),
    deepBurgundyMat
  );
  root.add(coiledCord);

  const dialMount = new THREE.Group();
  dialMount.position.set(0, -0.32, 0.72);
  dialMount.rotation.x = -0.52;

  const dialRadius = 0.40;

  const dialBezelRing = new THREE.Mesh(
    new THREE.TorusGeometry(dialRadius + 0.032, 0.032, 18, 56),
    antiqueBrassMat
  );
  dialBezelRing.position.z = 0.035;
  dialMount.add(dialBezelRing);

  const dialBacking = new THREE.Mesh(
    new THREE.CylinderGeometry(dialRadius + 0.015, dialRadius + 0.03, 0.08, 48),
    deepBurgundyMat
  );
  dialBacking.rotation.x = Math.PI / 2;
  dialMount.add(dialBacking);

  const pointerTex = createDialPointerTexture();
  if (pointerTex) {
    const pointerMat = new THREE.MeshBasicMaterial({
      map: pointerTex,
      transparent: true,
      toneMapped: false,
    });
    const pointerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.12),
      pointerMat
    );
    pointerMesh.position.set(0, dialRadius + 0.11, 0.09);
    dialMount.add(pointerMesh);
  }

  const dialWheel = new THREE.Group();
  dialWheel.position.z = 0.06;

  const dialTex = createAntiqueBrassDialTexture(activeDialNum);
  const dialMat = new THREE.MeshBasicMaterial({
    map: dialTex,
    transparent: true,
    toneMapped: false,
  });

  const dialDiscMesh = new THREE.Mesh(
    new THREE.CircleGeometry(dialRadius, 64),
    dialMat
  );
  dialDiscMesh.name = 'antique-rotary-dial';
  dialWheel.add(dialDiscMesh);

  dialWheel.rotation.z = angleForDialNumber(activeDialNum);
  dialMount.add(dialWheel);

  // Stationary upright center medallion mounted in front of dialWheel
  const medallionTex = createUprightCenterMedallionTexture(activeDialNum);
  const medallionMat = new THREE.MeshBasicMaterial({
    map: medallionTex,
    transparent: true,
    toneMapped: false,
  });
  const centerMedallionMesh = new THREE.Mesh(
    new THREE.CircleGeometry(dialRadius * 0.315, 48),
    medallionMat
  );
  centerMedallionMesh.position.z = 0.065;
  dialMount.add(centerMedallionMesh);

  root.add(dialMount);

  root.position.set(0, 0.2, 0);
  root.rotation.set(0.16, 0.06, 0);

  return { root, dialWheel, dialDiscMesh, centerMedallionMesh };
}

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function VintageTelephoneOB() {
  const [selectedDial, setSelectedDial] = useState(1);
  const [webglFailed, setWebglFailed] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  const mountRef = useRef(null);
  const dialWheelRef = useRef(null);
  const dialDiscMeshRef = useRef(null);
  const centerMedallionMeshRef = useRef(null);
  const cameraRef = useRef(null);
  const targetWheelRotRef = useRef(angleForDialNumber(1));
  const selectedDialRef = useRef(1);
  const dragRef = useRef(null);

  const activeEntry = useMemo(
    () => DIAL_CATEGORIES.find((item) => item.num === selectedDial) ?? DIAL_CATEGORIES[0],
    [selectedDial]
  );

  const filteredOBs = useMemo(
    () => obs.filter((member) => member.designation === activeEntry.category),
    [activeEntry.category]
  );

  const refreshDialTexture = useCallback((dialNum) => {
    const mesh = dialDiscMeshRef.current;
    if (mesh?.material) {
      const nextTex = createAntiqueBrassDialTexture(dialNum);
      if (nextTex) {
        if (mesh.material.map) {
          mesh.material.map.dispose();
        }
        mesh.material.map = nextTex;
        mesh.material.needsUpdate = true;
      }
    }

    const medallion = centerMedallionMeshRef.current;
    if (medallion?.material) {
      const nextMedallionTex = createUprightCenterMedallionTexture(dialNum);
      if (nextMedallionTex) {
        if (medallion.material.map) {
          medallion.material.map.dispose();
        }
        medallion.material.map = nextMedallionTex;
        medallion.material.needsUpdate = true;
      }
    }
  }, []);

  const selectDial = useCallback(
    (dialNum) => {
      const normalized = (((dialNum - 1) % TOTAL_DIALS) + TOTAL_DIALS) % TOTAL_DIALS + 1;
      selectedDialRef.current = normalized;
      setSelectedDial(normalized);
      refreshDialTexture(normalized);

      const currentRot = dialWheelRef.current
        ? dialWheelRef.current.rotation.z
        : targetWheelRotRef.current;
      const desiredAngle = angleForDialNumber(normalized);
      targetWheelRotRef.current = shortestAngleTarget(desiredAngle, currentRot);
    },
    [refreshDialTexture]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    if (!renderer.getContext()) {
      setWebglFailed(true);
      return undefined;
    }

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    container.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 0.34, 5.25);
    camera.lookAt(0, 0.02, 0);
    cameraRef.current = camera;

    const ambient = new THREE.AmbientLight('#F5EBDD', 1.15);
    const keyLight = new THREE.DirectionalLight('#FFF3D6', 1.75);
    keyLight.position.set(3.2, 4.6, 5.5);
    const rimLight = new THREE.DirectionalLight('#E3C382', 1.05);
    rimLight.position.set(-3.5, 2.2, -2.5);
    const dialLight = new THREE.PointLight('#F3D38E', 1.15, 12);
    dialLight.position.set(0.4, -0.2, 3.8);

    scene.add(ambient, keyLight, rimLight, dialLight);

    const { root: phoneRig, dialWheel, dialDiscMesh, centerMedallionMesh } =
      buildBurgundyBrassTelephone(selectedDialRef.current);
    dialWheelRef.current = dialWheel;
    dialDiscMeshRef.current = dialDiscMesh;
    centerMedallionMeshRef.current = centerMedallionMesh;
    scene.add(phoneRig);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (dialWheelRef.current) {
        dialWheelRef.current.rotation.z +=
          (targetWheelRotRef.current - dialWheelRef.current.rotation.z) *
          Math.min(1, dt * 11);
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => {
              if (m.map) m.map.dispose();
              m.dispose();
            });
          } else {
            if (obj.material.map) obj.material.map.dispose();
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  const getDialLocalPoint = (clientX, clientY) => {
    const container = mountRef.current;
    const camera = cameraRef.current;
    const discMesh = dialDiscMeshRef.current;
    const wheel = dialWheelRef.current;
    if (!container || !camera || !discMesh || !wheel) return null;

    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    const pointer = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);

    discMesh.updateWorldMatrix(true, false);
    wheel.updateWorldMatrix(true, false);

    const discPosition = new THREE.Vector3();
    const discQuaternion = new THREE.Quaternion();
    discMesh.getWorldPosition(discPosition);
    discMesh.getWorldQuaternion(discQuaternion);

    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(discQuaternion);
    const dialPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      normal,
      discPosition
    );

    const worldPoint = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(dialPlane, worldPoint)) return null;

    const dialMount = wheel.parent;
    return dialMount ? dialMount.worldToLocal(worldPoint) : null;
  };

  // Clockwise angle from top (+Y) in dialMount local space: 0 at top, +PI/2 at right (+X)
  const angleAtPointer = (clientX, clientY) => {
    const localPoint = getDialLocalPoint(clientX, clientY);
    if (!localPoint) return null;

    const radius = Math.hypot(localPoint.x, localPoint.y);
    if (radius < 0.14 || radius > 0.58) return null;

    return Math.atan2(localPoint.x, localPoint.y);
  };

  // Account for current wheel rotation so clicking any button returns its true dial number
  const pickDialFromPointer = (clientX, clientY) => {
    const screenAngle = angleAtPointer(clientX, clientY);
    if (screenAngle === null) return null;

    const wheelRot = dialWheelRef.current
      ? dialWheelRef.current.rotation.z
      : targetWheelRotRef.current;
    const unrotatedAngle = screenAngle + wheelRot;

    const slice = (Math.PI * 2) / TOTAL_DIALS;
    const normalizedAngle =
      ((unrotatedAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return (Math.round(normalizedAngle / slice) % TOTAL_DIALS) + 1;
  };

  const handlePointerDown = (e) => {
    const angle = angleAtPointer(e.clientX, e.clientY);
    if (angle === null) return;

    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);

    dragRef.current = {
      pointerId: e.pointerId,
      lastAngle: angle,
      moved: false,
      clickedDial: pickDialFromPointer(e.clientX, e.clientY),
    };
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const nextAngle = angleAtPointer(e.clientX, e.clientY);
    if (nextAngle === null) return;

    let delta = nextAngle - drag.lastAngle;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    drag.lastAngle = nextAngle;

    if (Math.abs(delta) > 0.006) {
      drag.moved = true;
      targetWheelRotRef.current -= delta;
    }
  };

  const finishDialDrag = (e) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!drag.moved && drag.clickedDial) {
      selectDial(drag.clickedDial);
      return;
    }

    // Current wheel rotation maps dial index k to top when wheelRot ≈ -k * slice
    const slice = (Math.PI * 2) / TOTAL_DIALS;
    const effectiveRot = dialWheelRef.current
      ? dialWheelRef.current.rotation.z
      : targetWheelRotRef.current;
    const indexAtTop =
      (((Math.round(effectiveRot / slice) % TOTAL_DIALS) + TOTAL_DIALS) %
        TOTAL_DIALS);
    selectDial(indexAtTop + 1);
  };

  const handlePointerUp = (e) => finishDialDrag(e);

  const handleImageError = (id) => {
    setBrokenImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="ob-tel-wrapper">
      <div className="ob-tel-top-split">
        <div className="ob-tel-visual-col">
          <div
            className="ob-tel-canvas-box"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            role="img"
            aria-label={`Burgundy and brass 3D rotary telephone set to number ${activeEntry.num} (${activeEntry.category}). Click or drag numbers 1 to 14 toward the top pointer mark.`}
          >
            {webglFailed ? (
              <div className="ob-tel-fallback">
                Dial #{activeEntry.num} — {activeEntry.category}
              </div>
            ) : (
              <div ref={mountRef} className="ob-tel-webgl" />
            )}
          </div>

          
        </div>

        <aside className="ob-tel-directory-col" aria-label="Telephone Dial Directory 1 to 14">
          <div className="ob-tel-dir-header">
            <h3 className="ob-tel-dir-title">Telephone Directory (1–14)</h3>
            <span className="ob-tel-dir-hint">Rotate the dial or click number to rotate to ▲</span>
          </div>

          <ul className="ob-tel-dir-list">
            {DIAL_CATEGORIES.map((item) => {
              const isSelected = item.num === selectedDial;
              const memberCount = obs.filter(
                (person) => person.designation === item.category
              ).length;

              return (
                <li key={item.num} className="ob-tel-dir-item">
                  <button
                    type="button"
                    className={`ob-tel-dir-btn ${isSelected ? 'is-active' : ''}`}
                    onClick={() => selectDial(item.num)}
                    aria-pressed={isSelected}
                  >
                    <span className="ob-tel-dir-num">{item.num}</span>
                    <span className="ob-tel-dir-cat">{item.category}</span>
                    <span className="ob-tel-dir-count">{memberCount}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>

      <div className="ob-tel-members-grid">
        {filteredOBs.map((member) => {
          const showFallback = brokenImages[member.id] || !member.imgUrl;
          const hasValidLinkedin = member.linkedin && member.linkedin !== '#';

          return (
            <article key={member.id} className="ob-tel-card">
              <div className="ob-tel-card-photo-wrap">
                {showFallback ? (
                  <div className="ob-tel-card-initials" aria-hidden="true">
                    {getInitials(member.name)}
                  </div>
                ) : (
                  <img
                    src={member.imgUrl}
                    alt={member.name}
                    className="ob-tel-card-photo"
                    loading="lazy"
                    onError={() => handleImageError(member.id)}
                  />
                )}
              </div>

              <div className="ob-tel-card-content">
                <h4 className="ob-tel-card-name">{member.name}</h4>
                <p className="ob-tel-card-role">{member.designation}</p>
                {hasValidLinkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="ob-tel-card-link"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default VintageTelephoneOB;