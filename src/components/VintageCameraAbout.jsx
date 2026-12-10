import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import './VintageCameraAbout.css';

const ABOUT_PARAGRAPH =
  'The Computer Science and Engineering Association (CSEA) of College of Engineering Guindy is an association with a legacy of more than 35 years, established for the primary goal of \u201cKnowledge Advancement\u201d. Being the brainchild of Department of Computer Science and Engineering (DCSE) of CEG, one of the oldest engineering colleges of the country, the association ensures that the role of technocrats and specialists in various industries is implied. It extends to develop and promote the progression of Computer Science and technologies to its students as well as the members of the global community through its rich alumni support. Comprising students and faculty, CSEA is one of the most active Engineering Associations in the city.';

const FRONT_ROTATION = { x: 0.06, y: -0.35 };
const BACK_SCREEN_ROTATION = { x: 0.02, y: Math.PI };

function wrapAngleDiff(target, current) {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff;
}

function createBackScreenTexture(paragraph) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#702B3B';
  ctx.lineWidth = 22;
  ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

  ctx.strokeStyle = '#29221F';
  ctx.lineWidth = 5;
  ctx.strokeRect(62, 62, canvas.width - 124, canvas.height - 124);

  ctx.fillStyle = '#702B3B';
  ctx.fillRect(92, 92, canvas.width - 184, 114);

  ctx.fillStyle = '#FFFDF9';
  ctx.font = 'bold 50px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CSEA · DCSE CEG', 132, 149);

  ctx.textAlign = 'right';
  ctx.fillText('35+ YEARS LEGACY', canvas.width - 132, 149);

  ctx.fillStyle = '#17110F';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const maxWidth = canvas.width - 216;
  const lineHeight = 92;
  const words = paragraph.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  let yPos = 244;
  for (const line of lines) {
    if (yPos + lineHeight > canvas.height - 72) break;
    ctx.fillText(line, 108, yPos);
    yPos += lineHeight;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createReelSpokeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#2A2220';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#D9BFA7';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#702B3B';
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 - Math.PI / 2;
    const cx = 128 + Math.cos(angle) * 58;
    const cy = 128 + Math.sin(angle) * 58;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#D9BFA7';
  ctx.beginPath();
  ctx.arc(128, 128, 20, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildCinemaCameraRig() {
  const root = new THREE.Group();

  const reelTex = createReelSpokeTexture();
  const screenTex = createBackScreenTexture(ABOUT_PARAGRAPH);

  const burgundyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#702B3B'),
    roughness: 0.38,
    metalness: 0.22,
  });

  const creamMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F5EBDD'),
    roughness: 0.45,
    metalness: 0.1,
  });

  const charcoalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#29221F'),
    roughness: 0.55,
    metalness: 0.35,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C9A25F'),
    roughness: 0.28,
    metalness: 0.82,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9E7B56'),
    roughness: 0.62,
    metalness: 0.08,
  });

  const camAssembly = new THREE.Group();
  camAssembly.position.set(0, 0.72, 0);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 1.04, 1.05),
    charcoalMat
  );
  body.castShadow = true;
  camAssembly.add(body);

  const trimBand = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.14, 1.08),
    burgundyMat
  );
  trimBand.position.y = 0.35;
  camAssembly.add(trimBand);

  // Backside display screen (-Z)
  const screenBezel = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.92, 0.04),
    burgundyMat
  );
  screenBezel.position.set(0, -0.04, -0.54);
  camAssembly.add(screenBezel);

  if (screenTex) {
    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTex,
      toneMapped: false,
      side: THREE.FrontSide,
    });
    const screenPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 0.85),
      screenMat
    );
    screenPlane.position.set(0, -0.04, -0.565);
    screenPlane.rotation.y = Math.PI;
    camAssembly.add(screenPlane);
  }

  // Front lens + matte box hood (+Z)
  const lensBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.45, 28),
    brassMat
  );
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.set(0, -0.04, 0.72);
  camAssembly.add(lensBarrel);

  const matteBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.64, 0.56),
    burgundyMat
  );
  matteBox.position.set(0, -0.04, 1.16);
  camAssembly.add(matteBox);

  const matteHoodInner = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.52, 0.58),
    charcoalMat
  );
  matteHoodInner.position.set(0, -0.04, 1.16);
  camAssembly.add(matteHoodInner);

  // Twin top film reels
  const reelMat = new THREE.MeshStandardMaterial({
    map: reelTex,
    roughness: 0.45,
    metalness: 0.35,
  });

  const leftReelGroup = new THREE.Group();
  leftReelGroup.position.set(-0.38, 0.96, -0.04);
  const leftReelDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.14, 32),
    reelMat
  );
  leftReelDisc.rotation.x = Math.PI / 2;
  const leftHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.22, 20),
    creamMat
  );
  leftHub.rotation.x = Math.PI / 2;
  leftReelGroup.add(leftReelDisc, leftHub);

  const rightReelGroup = new THREE.Group();
  rightReelGroup.position.set(0.38, 0.96, -0.04);
  const rightReelDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.14, 32),
    reelMat
  );
  rightReelDisc.rotation.x = Math.PI / 2;
  const rightHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.22, 20),
    creamMat
  );
  rightHub.rotation.x = Math.PI / 2;
  rightReelGroup.add(rightReelDisc, rightHub);

  const loopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, 0.92, 0.04),
    new THREE.Vector3(-0.38, 1.44, 0.04),
    new THREE.Vector3(0.38, 1.44, 0.04),
    new THREE.Vector3(0.78, 0.92, 0.04),
  ]);
  const filmLoopMesh = new THREE.Mesh(
    new THREE.TubeGeometry(loopCurve, 32, 0.018, 8, false),
    brassMat
  );

  const crankHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.42, 14),
    creamMat
  );
  crankHandle.rotation.z = Math.PI / 2;
  crankHandle.position.set(0.96, 0.05, 0.12);

  const shutterButton = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.1, 0.12, 20),
    creamMat
  );
  shutterButton.position.set(0.48, 0.57, 0.25);

  camAssembly.add(leftReelGroup, rightReelGroup, filmLoopMesh, crankHandle, shutterButton);
  root.add(camAssembly);

  // Tripod head & pan handle
  const headBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.42, 0.28, 24),
    charcoalMat
  );
  headBase.position.set(0, 0.12, 0);

  const panHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.56, 12),
    brassMat
  );
  panHandle.position.set(-0.38, 0.04, -0.22);
  panHandle.rotation.z = 0.9;

  root.add(headBase, panHandle);

  // Three wooden tripod legs
  const legAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  for (const angle of legAngles) {
    const legPivot = new THREE.Group();
    legPivot.rotation.y = angle;

    const legBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 1.65, 0.12),
      woodMat
    );
    legBeam.position.set(0, -0.78, 0.34);
    legBeam.rotation.x = -0.24;

    const footTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.05, 0.14, 12),
      brassMat
    );
    footTip.position.set(0, -1.58, 0.53);

    legPivot.add(legBeam, footTip);
    root.add(legPivot);
  }

  root.position.set(0, 0.24, 0);
  root.rotation.set(FRONT_ROTATION.x, FRONT_ROTATION.y, 0);

  return { root, leftReelGroup, rightReelGroup, shutterButton };
}

function VintageCameraAbout() {
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const targetRotRef = useRef({ ...FRONT_ROTATION });
  const autoSpinToBackRef = useRef(true);
  const shutterAnimRef = useRef(0);
  const dragRef = useRef(null);
  const zoomedRef = useRef(false);

  const [webglFailed, setWebglFailed] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const getBaseDistance = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      return zoomedRef.current ? 3.5 : 7.1;
    }
    return zoomedRef.current ? 2.9 : 6.35;
  }, []);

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
    renderer.toneMappingExposure = 1.1;

    container.replaceChildren(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.set(0, 0.2, getBaseDistance());
    camera.lookAt(0, 0.18, 0);
    cameraRef.current = camera;

    const ambient = new THREE.AmbientLight('#F5EBDD', 1.1);
    const keyLight = new THREE.DirectionalLight('#FFF5E4', 1.6);
    keyLight.position.set(3.5, 4.5, 5);
    const backFill = new THREE.DirectionalLight('#FFF8EC', 1.35);
    backFill.position.set(-2.5, 2.5, -5);
    const burgundyRim = new THREE.PointLight('#9E3E55', 1.1, 14);
    burgundyRim.position.set(2.5, -1, 3.5);

    scene.add(ambient, keyLight, backFill, burgundyRim);

    const { root: rig, leftReelGroup, rightReelGroup, shutterButton } =
      buildCinemaCameraRig();
    scene.add(rig);

    targetRotRef.current = {
      x: BACK_SCREEN_ROTATION.x,
      y: wrapAngleDiff(BACK_SCREEN_ROTATION.y, rig.rotation.y),
    };

    const baseShutterY = shutterButton.position.y;
    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (autoSpinToBackRef.current && !dragRef.current && !reducedMotion) {
        const goalY = wrapAngleDiff(BACK_SCREEN_ROTATION.y, rig.rotation.y);
        const remaining = goalY - rig.rotation.y;
        const step = Math.sign(remaining) * Math.min(Math.abs(remaining), dt * 1.15);
        targetRotRef.current.y = rig.rotation.y + step;
        targetRotRef.current.x = BACK_SCREEN_ROTATION.x;

        if (Math.abs(remaining) < 0.015) {
          rig.rotation.y = BACK_SCREEN_ROTATION.y;
          targetRotRef.current.y = BACK_SCREEN_ROTATION.y;
          autoSpinToBackRef.current = false;
        }
      }

      rig.rotation.x +=
        (targetRotRef.current.x - rig.rotation.x) * Math.min(1, dt * 8);
      rig.rotation.y +=
        (targetRotRef.current.y - rig.rotation.y) * Math.min(1, dt * 8);

      const desiredZ = getBaseDistance();
      const desiredY = zoomedRef.current ? 0.92 : 0.2;
      camera.position.z += (desiredZ - camera.position.z) * Math.min(1, dt * 7);
      camera.position.y += (desiredY - camera.position.y) * Math.min(1, dt * 7);
      camera.lookAt(0, zoomedRef.current ? 0.92 : 0.18, 0);

      if (autoSpinToBackRef.current && !reducedMotion) {
        leftReelGroup.rotation.z -= dt * 1.4;
        rightReelGroup.rotation.z -= dt * 1.4;
      }

      if (shutterAnimRef.current > 0) {
        shutterAnimRef.current = Math.max(0, shutterAnimRef.current - dt * 4.2);
        const press = Math.sin(shutterAnimRef.current * Math.PI);
        shutterButton.position.y = baseShutterY - press * 0.05;
      } else {
        shutterButton.position.y = baseShutterY;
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
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [getBaseDistance]);

  const handlePointerDown = (e) => {
    autoSpinToBackRef.current = false;
    dragRef.current = {
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;

    targetRotRef.current.y += dx * 0.01;
    targetRotRef.current.x = Math.max(
      -0.65,
      Math.min(0.65, targetRotRef.current.x + dy * 0.008)
    );
  };

  const handlePointerUp = (e) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  };

  const showBackScreen = useCallback(() => {
    autoSpinToBackRef.current = false;
    targetRotRef.current = {
      x: BACK_SCREEN_ROTATION.x,
      y: wrapAngleDiff(BACK_SCREEN_ROTATION.y, targetRotRef.current.y),
    };
  }, []);

  const toggleScreenZoom = useCallback(() => {
    autoSpinToBackRef.current = false;
    const nextZoom = !zoomedRef.current;
    zoomedRef.current = nextZoom;
    setIsZoomed(nextZoom);
    if (nextZoom) {
      targetRotRef.current = {
        x: BACK_SCREEN_ROTATION.x,
        y: wrapAngleDiff(BACK_SCREEN_ROTATION.y, targetRotRef.current.y),
      };
    }
  }, []);

  const resetToFront = useCallback(() => {
    autoSpinToBackRef.current = false;
    zoomedRef.current = false;
    setIsZoomed(false);
    targetRotRef.current = {
      x: FRONT_ROTATION.x,
      y: wrapAngleDiff(FRONT_ROTATION.y, targetRotRef.current.y),
    };
  }, []);

  const triggerShutter = () => {
    shutterAnimRef.current = 1;
    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 180);
  };

  return (
    <div className="about-camera-stage-wrap">
      <div
        className="about-camera-canvas-box"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={toggleScreenZoom}
        role="img"
        aria-label="Interactive 3D vintage film camera on tripod showing CSEA About text on its backside screen"
      >
        {webglFailed ? (
          <div className="about-camera-fallback">
            <p>{ABOUT_PARAGRAPH}</p>
          </div>
        ) : (
          <div ref={mountRef} className="about-camera-webgl" />
        )}

        {flashActive && <div className="about-camera-flash" aria-hidden="true" />}
      </div>

      <div className="about-camera-controls">
        <button
          type="button"
          className="about-camera-btn about-camera-btn--primary"
          onClick={toggleScreenZoom}
        >
          {isZoomed ? 'Full View' : 'Zoom Screen'}
        </button>
        <button
          type="button"
          className="about-camera-btn"
          onClick={showBackScreen}
        >
          Back Screen
        </button>
        <button
          type="button"
          className="about-camera-btn"
          onClick={resetToFront}
        >
          Front View
        </button>
        <button
          type="button"
          className="about-camera-btn"
          onClick={triggerShutter}
        >
          Shutter
        </button>
      </div>
    </div>
  );
}

export default VintageCameraAbout;