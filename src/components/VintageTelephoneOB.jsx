import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import obs from '../data/bearers.js';
import './VintageTelephoneOBs.css';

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
    cx - 100,
    cy - 120,
    30,
    cx,
    cy,
    outerR
  );
  brassGrad.addColorStop(0, '#F0D58E');
  brassGrad.addColorStop(0.6, '#C49A4B');
  brassGrad.addColorStop(1, '#7A5922');

  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 12;
  ctx.strokeStyle = '#29221F';
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 8, 0, Math.PI * 2);
  ctx.stroke();

  const buttonOrbitR = 376;

  for (let i = 0; i < TOTAL_DIALS; i++) {
    const dialNum = i + 1;
    const isSelected = dialNum === activeDialNum;
    const theta = -Math.PI / 2 + (i * Math.PI * 2) / TOTAL_DIALS;

    const bx = cx + Math.cos(theta) * buttonOrbitR;
    const by = cy + Math.sin(theta) * buttonOrbitR;

    // Each number is a complete, raised-looking finger button.
    const buttonRadius = isSelected ? 48 : 43;
    const buttonGrad = ctx.createRadialGradient(
      bx - 10, by - 12, 4, bx, by, buttonRadius
    );
    buttonGrad.addColorStop(0, isSelected ? '#FFFDF0' : '#F8E8B7');
    buttonGrad.addColorStop(0.72, isSelected ? '#E9D39B' : '#D7B66D');
    buttonGrad.addColorStop(1, '#8A642B');

    ctx.fillStyle = buttonGrad;
    ctx.beginPath();
    ctx.arc(bx, by, buttonRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = isSelected ? 8 : 6;
    ctx.strokeStyle = '#29221F';
    ctx.stroke();

    // The number sits inside the circular button, not beside it.
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = isSelected ? '#702B3B' : '#181413';
    ctx.font = isSelected ? 'bold 43px Georgia, serif' : 'bold 37px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(dialNum), 0, 2);
    ctx.restore();
  }

  // Center medallion
  ctx.fillStyle = '#F5EBDD';
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 10;
  ctx.strokeStyle = '#702B3B';
  ctx.stroke();

  ctx.fillStyle = '#702B3B';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`#${activeDialNum}`, cx, cy - 12);

  ctx.fillStyle = '#29221F';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('DIAL 1–14', cx, cy + 32);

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

function buildAntiqueBlackBrassTelephone(activeDialNum) {
  const root = new THREE.Group();

  const pianoBlackMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#141213'),
    roughness: 0.18,
    metalness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1E1A1B'),
    roughness: 0.45,
    metalness: 0.3,
  });

  const antiqueBrassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C7A054'),
    roughness: 0.28,
    metalness: 0.85,
  });

  // 1. Wide lower desk base (kept below and behind the front dial so it never clips)
  const lowerPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(2.76, 0.22, 2.5),
    pianoBlackMat
  );
  lowerPlinth.position.set(0, -1.04, -0.05);
  root.add(lowerPlinth);

  const baseBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.44, 0.52, 2.1),
    pianoBlackMat
  );
  baseBody.position.set(0, -0.68, -0.14);
  root.add(baseBody);

  // Rear column rising to cradle
  const rearColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.72, 0.68, 28),
    pianoBlackMat
  );
  rearColumn.scale.set(1.08, 1, 0.95);
  rearColumn.position.set(0, -0.16, -0.38);
  root.add(rearColumn);

  // 2. Cradle & curved handset resting cleanly above
  const cradleShelf = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.15, 0.64),
    pianoBlackMat
  );
  cradleShelf.position.set(0, 0.22, -0.36);
  root.add(cradleShelf);

  const leftProng = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.24, 0.2),
    pianoBlackMat
  );
  leftProng.position.set(-0.56, 0.37, -0.32);

  const rightProng = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.24, 0.2),
    pianoBlackMat
  );
  rightProng.position.set(0.56, 0.37, -0.32);
  root.add(leftProng, rightProng);

  const handsetGroup = new THREE.Group();
  handsetGroup.position.set(0, 0.56, -0.32);

  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.14, -0.06, 0.02),
    new THREE.Vector3(-0.74, 0.16, 0.06),
    new THREE.Vector3(0, 0.24, 0.08),
    new THREE.Vector3(0.74, 0.16, 0.06),
    new THREE.Vector3(1.14, -0.06, 0.02),
  ]);
  const handsetGrip = new THREE.Mesh(
    new THREE.TubeGeometry(arcCurve, 40, 0.105, 18, false),
    pianoBlackMat
  );

  const leftEarBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 28, 20),
    pianoBlackMat
  );
  leftEarBulb.scale.set(1.05, 0.78, 1.05);
  leftEarBulb.position.set(-1.14, -0.14, 0.02);

  const leftEarRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.27, 0.08, 28),
    matteBlackMat
  );
  leftEarRim.position.set(-1.14, -0.32, 0.02);

  const rightMouthBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 28, 20),
    pianoBlackMat
  );
  rightMouthBulb.scale.set(1.05, 0.8, 1.05);
  rightMouthBulb.position.set(1.14, -0.14, 0.02);

  const rightMouthRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.28, 0.08, 28),
    matteBlackMat
  );
  rightMouthRim.position.set(1.14, -0.33, 0.02);

  handsetGroup.add(
    handsetGrip,
    leftEarBulb,
    leftEarRim,
    rightMouthBulb,
    rightMouthRim
  );
  root.add(handsetGroup);

  const cordPts = [];
  const coilTurns = 16;
  const totalSamples = 96;
  for (let i = 0; i <= totalSamples; i++) {
    const t = i / totalSamples;
    const angle = t * Math.PI * 2 * coilTurns;
    const coilR = 0.06;
    const x = -1.24 - t * 0.18 + Math.cos(angle) * coilR;
    const y = 0.24 - t * 1.24 + Math.sin(angle) * coilR * 0.45;
    const z = -0.24 + t * 0.48 + Math.sin(angle) * coilR;
    cordPts.push(new THREE.Vector3(x, y, z));
  }
  const coiledCord = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 120, 0.023, 10, false),
    matteBlackMat
  );
  root.add(coiledCord);

  // 3. Fully clear, unobstructed 1-14 rotary dial mounted on front-lower bracket
  const dialMount = new THREE.Group();
  dialMount.position.set(0, -0.26, 0.88);
  dialMount.rotation.x = -0.45;

  const dialBezelRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.74, 0.045, 18, 56),
    antiqueBrassMat
  );
  dialBezelRing.position.z = 0.05;
  dialMount.add(dialBezelRing);

  const dialBacking = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.75, 0.1, 48),
    matteBlackMat
  );
  dialBacking.rotation.x = Math.PI / 2;
  dialMount.add(dialBacking);

  // Pointer mark at 12 o'clock above the rotating dial
  const pointerTex = createDialPointerTexture();
  if (pointerTex) {
    const pointerMat = new THREE.MeshBasicMaterial({
      map: pointerTex,
      transparent: true,
      toneMapped: false,
    });
    const pointerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.18),
      pointerMat
    );
    pointerMesh.position.set(0, 0.88, 0.12);
    dialMount.add(pointerMesh);
  }

  // Rotating 1-14 dial wheel
  const dialWheel = new THREE.Group();
  dialWheel.position.z = 0.08;

  const dialTex = createAntiqueBrassDialTexture(activeDialNum);
  const dialMat = new THREE.MeshBasicMaterial({
    map: dialTex,
    transparent: true,
    toneMapped: false,
  });

  const dialDiscMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.69, 64),
    dialMat
  );
  dialDiscMesh.name = 'antique-rotary-dial';
  dialWheel.add(dialDiscMesh);

  dialWheel.rotation.z = angleForDialNumber(activeDialNum);
  dialMount.add(dialWheel);
  root.add(dialMount);

  root.position.set(0, 0.24, 0);
  root.rotation.set(0.16, 0.06, 0);

  return { root, dialWheel, dialDiscMesh };
}

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function VintageTelephoneOBs() {
  const [selectedDial, setSelectedDial] = useState(1);
  const [webglFailed, setWebglFailed] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  const mountRef = useRef(null);
  const dialWheelRef = useRef(null);
  const dialDiscMeshRef = useRef(null);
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
    if (!mesh || !mesh.material) return;
    const nextTex = createAntiqueBrassDialTexture(dialNum);
    if (!nextTex) return;
    if (mesh.material.map) {
      mesh.material.map.dispose();
    }
    mesh.material.map = nextTex;
    mesh.material.needsUpdate = true;
  }, []);

  const selectDial = useCallback(
    (dialNum) => {
      const normalized = (((dialNum - 1) % TOTAL_DIALS) + TOTAL_DIALS) % TOTAL_DIALS + 1;
      selectedDialRef.current = normalized;
      setSelectedDial(normalized);
      refreshDialTexture(normalized);

      const desiredAngle = angleForDialNumber(normalized);
      targetWheelRotRef.current = shortestAngleTarget(
        desiredAngle,
        targetWheelRotRef.current
      );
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

    const { root: phoneRig, dialWheel, dialDiscMesh } =
      buildAntiqueBlackBrassTelephone(selectedDialRef.current);
    dialWheelRef.current = dialWheel;
    dialDiscMeshRef.current = dialDiscMesh;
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

  // Convert a screen pointer position into the rotating dial's local XY plane.
  // Using the actual 3D dial plane (rather than horizontal pixel movement) makes
  // dragging work in every direction, including on the tilted perspective dial.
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

  const angleAtPointer = (clientX, clientY) => {
    const localPoint = getDialLocalPoint(clientX, clientY);
    if (!localPoint) return null;

    const radius = Math.hypot(localPoint.x, localPoint.y);
    if (radius < 0.20 || radius > 0.82) return null;

    // Zero is 12 o'clock; positive angles travel clockwise around the dial.
    return Math.atan2(localPoint.x, localPoint.y);
  };

  const pickDialFromPointer = (clientX, clientY) => {
    const angle = angleAtPointer(clientX, clientY);
    if (angle === null) return null;

    const slice = (Math.PI * 2) / TOTAL_DIALS;
    const normalizedAngle = (angle + Math.PI * 2) % (Math.PI * 2);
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

    // Wrap the angular difference into [-PI, PI] to avoid jumps at 0/360°.
    let delta = nextAngle - drag.lastAngle;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    drag.lastAngle = nextAngle;

    if (Math.abs(delta) > 0.006) {
      drag.moved = true;
      // Three.js positive Z is counter-clockwise; our dial angle is clockwise.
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

    // Number i is aligned with the fixed top pointer at rotation i * slice.
    const slice = (Math.PI * 2) / TOTAL_DIALS;
    const nearestIndex =
      Math.round(targetWheelRotRef.current / slice) % TOTAL_DIALS;
    selectDial(nearestIndex + 1);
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
            aria-label={`Antique black and brass 3D rotary telephone set to number ${activeEntry.num} (${activeEntry.category}). Click or drag numbers 1 to 14 toward the top pointer mark.`}
          >
            {webglFailed ? (
              <div className="ob-tel-fallback">
                Dial #{activeEntry.num} — {activeEntry.category}
              </div>
            ) : (
              <div ref={mountRef} className="ob-tel-webgl" />
            )}
          </div>

          <div className="ob-tel-dial-buttons" role="group" aria-label="Dial numbers 1 to 14">
            {DIAL_CATEGORIES.map((item) => (
              <button
                key={item.num}
                type="button"
                className={`ob-tel-num-btn ${item.num === selectedDial ? 'is-active' : ''}`}
                onClick={() => selectDial(item.num)}
                aria-pressed={item.num === selectedDial}
              >
                {item.num}
              </button>
            ))}
          </div>

          <div className="ob-tel-dial-controls">
            <button
              type="button"
              className="ob-tel-btn"
              onClick={() => selectDial(selectedDial - 1)}
            >
              Prev (#{selectedDial === 1 ? TOTAL_DIALS : selectedDial - 1})
            </button>

            <div className="ob-tel-pointer-readout">
              <span className="ob-tel-pointer-badge">Pointer ▲ #{activeEntry.num}</span>
              <strong className="ob-tel-pointer-title">{activeEntry.category}</strong>
            </div>

            <button
              type="button"
              className="ob-tel-btn ob-tel-btn--primary"
              onClick={() => selectDial(selectedDial + 1)}
            >
              Next (#{selectedDial === TOTAL_DIALS ? 1 : selectedDial + 1})
            </button>
          </div>
        </div>

        <aside className="ob-tel-directory-col" aria-label="Telephone Dial Directory 1 to 14">
          <div className="ob-tel-dir-header">
            <h3 className="ob-tel-dir-title">Telephone Directory (1–14)</h3>
            <span className="ob-tel-dir-hint">Click number to rotate to ▲</span>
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

export default VintageTelephoneOBs;