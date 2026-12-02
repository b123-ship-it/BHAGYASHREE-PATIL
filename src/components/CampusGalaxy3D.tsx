import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Compass, Eye, Orbit, Sparkles } from 'lucide-react';
import type { StudentProject, University } from '../types/platform.ts';

type CameraPreset = 'constellation' | 'my-project' | 'universities' | 'cluster';

interface CampusGalaxy3DProps {
  universities: University[];
  projects: StudentProject[];
  selectedProject: StudentProject | null;
  onSelectProject: (project: StudentProject) => void;
  onOpenMyProject: () => void;
}

// Module-scope reusable math objects for zero-GC render loop
const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export const CampusGalaxy3D: React.FC<CampusGalaxy3DProps> = ({
  universities,
  projects,
  selectedProject,
  onSelectProject,
  onOpenMyProject,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<CameraPreset>('constellation');
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [hoveredProject, setHoveredProject] = useState<StudentProject | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const presetRef = useRef<CameraPreset>('constellation');
  const autoOrbitRef = useRef<boolean>(true);
  const transitionActiveRef = useRef<boolean>(false);
  const onSelectRef = useRef(onSelectProject);
  onSelectRef.current = onSelectProject;

  const projectsRef = useRef(projects);
  projectsRef.current = projects;

  const myProjectPosRef = useRef(new THREE.Vector3(6, 4.2, 6));
  const requestRenderRef = useRef<(() => void) | null>(null);

  const applyPreset = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    presetRef.current = nextPreset;
    transitionActiveRef.current = true;
    requestRenderRef.current?.();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070a11);
    scene.fog = new THREE.FogExp2(0x070a11, 0.015);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 200);
    camera.position.set(22, 15, 26);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.1);
    keyLight.position.set(18, 28, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.camera.left = -22;
    keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 22;
    keyLight.shadow.camera.bottom = -22;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.25);
    rimLight.position.set(-20, 12, -18);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 7;
    controls.maxDistance = 52;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 1.5, 0);

    controls.addEventListener('start', () => {
      transitionActiveRef.current = false;
      autoOrbitRef.current = false;
      setAutoOrbit(false);
    });

    // Ground architectural grid plane & concentric orbital rings
    const groundGeo = new THREE.CylinderGeometry(28, 28, 0.12, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0b101b,
      roughness: 0.78,
      metalness: 0.25,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -0.15;
    ground.receiveShadow = true;
    scene.add(ground);

    const ringRadii = [8.5, 13.5, 18.5];
    const ringMaterials: THREE.LineBasicMaterial[] = [];
    const ringGeometries: THREE.BufferGeometry[] = [];
    ringRadii.forEach((radius, idx) => {
      const pts: THREE.Vector3[] = [];
      const segments = 96;
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(theta) * radius, 0.02 + idx * 0.02, Math.sin(theta) * radius));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: idx === 0 ? 0x3b82f6 : idx === 1 ? 0x1e3a8a : 0x1e293b,
        transparent: true,
        opacity: idx === 0 ? 0.65 : 0.45,
      });
      ringGeometries.push(geo);
      ringMaterials.push(mat);
      scene.add(new THREE.Line(geo, mat));
    });

    // Composite Central Academic Beacon Core (7-part THREE.Group)
    const beaconGroup = new THREE.Group();
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.35 });
    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      roughness: 0.22,
      metalness: 0.9,
      clearcoat: 0.6,
    });
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      roughness: 0.2,
      metalness: 0.92,
    });
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.5,
      roughness: 0.1,
      metalness: 0.15,
      clearcoat: 1.0,
    });

    const baseStep1 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.32, 8), plinthMat);
    baseStep1.position.y = 0.16;
    const baseStep2 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.0, 0.3, 8), titaniumMat);
    baseStep2.position.y = 0.47;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 2.1, 16), plinthMat);
    pillar.position.y = 1.67;

    const gyroOuter = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.065, 14, 64), titaniumMat);
    gyroOuter.position.y = 3.5;
    gyroOuter.rotation.x = Math.PI * 0.24;

    const gyroInner = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.055, 14, 56), brassMat);
    gyroInner.position.y = 3.5;
    gyroInner.rotation.y = Math.PI * 0.35;

    const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 0), crystalMat);
    coreCrystal.position.y = 3.5;

    const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.035, 10, 48), brassMat);
    crownHalo.position.y = 3.5;
    crownHalo.rotation.x = Math.PI / 2;

    beaconGroup.add(baseStep1, baseStep2, pillar, gyroOuter, gyroInner, coreCrystal, crownHalo);
    scene.add(beaconGroup);

    // 50 University Orbital Spires via InstancedMesh
    const uniCount = universities.length;
    const uniPedestalGeo = new THREE.CylinderGeometry(0.32, 0.44, 1.35, 6);
    const uniPedestalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.65,
    });
    const uniInstanced = new THREE.InstancedMesh(uniPedestalGeo, uniPedestalMat, uniCount);
    uniInstanced.castShadow = !isSoftwareGl;
    uniInstanced.receiveShadow = true;

    const uniCapGeo = new THREE.OctahedronGeometry(0.22, 0);
    const uniCapMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x1e40af,
      emissiveIntensity: 0.4,
      roughness: 0.25,
      metalness: 0.5,
    });
    const uniCapsInstanced = new THREE.InstancedMesh(uniCapGeo, uniCapMat, uniCount);

    const uniPositions = new Map<string, THREE.Vector3>();
    universities.forEach((uni, idx) => {
      const r = ringRadii[(uni.orbitRing - 1) % ringRadii.length];
      const rad = THREE.MathUtils.degToRad(uni.angleDeg);
      const x = Math.cos(rad) * r;
      const z = Math.sin(rad) * r;
      const scaleH = 0.8 + (idx % 4) * 0.18;
      uniPositions.set(uni.id, new THREE.Vector3(x, 0, z));

      _dummy.position.set(x, (1.35 * scaleH) / 2, z);
      _dummy.rotation.set(0, rad, 0);
      _dummy.scale.set(1, scaleH, 1);
      _dummy.updateMatrix();
      uniInstanced.setMatrixAt(idx, _dummy.matrix);

      if (uni.region === 'India Consortium') _color.setHex(0x38bdf8);
      else if (uni.region === 'Europe') _color.setHex(0x818cf8);
      else if (uni.region === 'North America') _color.setHex(0x60a5fa);
      else _color.setHex(0x34d399);
      uniInstanced.setColorAt(idx, _color);

      _dummy.position.set(x, 1.35 * scaleH + 0.32, z);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      uniCapsInstanced.setMatrixAt(idx, _dummy.matrix);
    });
    uniInstanced.instanceMatrix.needsUpdate = true;
    if (uniInstanced.instanceColor) uniInstanced.instanceColor.needsUpdate = true;
    uniInstanced.computeBoundingSphere();
    uniCapsInstanced.instanceMatrix.needsUpdate = true;
    uniCapsInstanced.computeBoundingSphere();
    scene.add(uniInstanced, uniCapsInstanced);

    // 40 Project Interactive Nodes (composite groups with raycast layer 1)
    const clickableMeshes: THREE.Object3D[] = [];
    const projectOrbiters: {
      group: THREE.Group;
      halo?: THREE.Mesh;
      project: StudentProject;
      baseY: number;
      phase: number;
    }[] = [];

    const projCompletedMat = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      metalness: 0.35,
      clearcoat: 1.0,
    });
    const projReviewMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.4,
    });
    const projActiveMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.35,
      roughness: 0.28,
      metalness: 0.45,
    });

    const disposables: { dispose: () => void }[] = [
      groundGeo,
      groundMat,
      plinthMat,
      titaniumMat,
      brassMat,
      crystalMat,
      uniPedestalGeo,
      uniPedestalMat,
      uniCapGeo,
      uniCapMat,
      projCompletedMat,
      projReviewMat,
      projActiveMat,
      ...ringGeometries,
      ...ringMaterials,
    ];

    projects.forEach((project, idx) => {
      const hostPos = uniPositions.get(project.universityId) || new THREE.Vector3(8, 0, 0);
      const localAngle = (idx * 2.39996) % (Math.PI * 2);
      const localOffset = project.isMyProject ? 0 : 1.35 + (idx % 3) * 0.45;
      const baseY = project.isMyProject ? 5.6 : 2.35 + (idx % 4) * 0.55;

      const nodeGroup = new THREE.Group();
      const px = project.isMyProject ? 5.5 : hostPos.x + Math.cos(localAngle) * localOffset;
      const pz = project.isMyProject ? 5.5 : hostPos.z + Math.sin(localAngle) * localOffset;
      nodeGroup.position.set(px, baseY, pz);

      if (project.isMyProject) {
        myProjectPosRef.current.set(px, baseY, pz);
      }

      const mat =
        project.progress >= 100
          ? projCompletedMat
          : project.progress >= 90
          ? projReviewMat
          : projActiveMat;

      const coreSize = project.isMyProject ? 0.62 : 0.28;
      const coreGeo = project.isMyProject
        ? new THREE.IcosahedronGeometry(coreSize, 0)
        : new THREE.DodecahedronGeometry(coreSize, 0);
      disposables.push(coreGeo);

      const coreMesh = new THREE.Mesh(coreGeo, mat);
      coreMesh.layers.enable(1);
      coreMesh.userData.projectId = project.id;
      nodeGroup.add(coreMesh);
      clickableMeshes.push(coreMesh);

      let haloMesh: THREE.Mesh | undefined;
      if (project.progress >= 100 || project.isMyProject) {
        const haloGeo = new THREE.TorusGeometry(project.isMyProject ? 1.05 : 0.46, project.isMyProject ? 0.045 : 0.025, 10, 36);
        disposables.push(haloGeo);
        haloMesh = new THREE.Mesh(haloGeo, project.isMyProject ? brassMat : titaniumMat);
        haloMesh.rotation.x = Math.PI / 2.4;
        nodeGroup.add(haloMesh);
      }

      // Connector tether down to host university or beacon
      const tetherGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(px, baseY - coreSize, pz),
        new THREE.Vector3(project.isMyProject ? 0 : hostPos.x, 1.3, project.isMyProject ? 0 : hostPos.z),
      ]);
      const tetherMat = new THREE.LineBasicMaterial({
        color: project.isMyProject ? 0x10b981 : 0x334155,
        transparent: true,
        opacity: project.isMyProject ? 0.8 : 0.35,
      });
      disposables.push(tetherGeo, tetherMat);
      scene.add(new THREE.Line(tetherGeo, tetherMat));

      scene.add(nodeGroup);
      projectOrbiters.push({
        group: nodeGroup,
        halo: haloMesh,
        project,
        baseY,
        phase: idx * 0.45,
      });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting for click and hover
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let lastHoverCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.projectId as string;
        const found = projectsRef.current.find((p) => p.id === hitId) || null;
        setHoveredProject(found);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredProject(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (dist > 6) return; // Was an orbit drag, not a click
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.projectId as string;
        const found = projectsRef.current.find((p) => p.id === hitId);
        if (found) onSelectRef.current(found);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop with software WebGL afterDraw pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // Rotate central consortium gyroscope
      gyroOuter.rotation.z = elapsed * 0.25;
      gyroInner.rotation.x = elapsed * 0.35;
      coreCrystal.rotation.y = elapsed * 0.5;
      crownHalo.rotation.z = -elapsed * 0.4;

      // Float & rotate project satellites
      for (let i = 0; i < projectOrbiters.length; i++) {
        const item = projectOrbiters[i];
        item.group.position.y = item.baseY + Math.sin(elapsed * 1.3 + item.phase) * 0.18;
        item.group.rotation.y += dt * (item.project.isMyProject ? 0.9 : 0.45);
        if (item.halo) {
          item.halo.rotation.z += dt * 1.1;
        }
      }

      // Smooth damped camera preset transitions
      if (transitionActiveRef.current) {
        const activePreset = presetRef.current;
        if (activePreset === 'constellation') {
          _targetPos.set(22, 15, 26);
          _targetLook.set(0, 1.5, 0);
        } else if (activePreset === 'my-project') {
          const mp = myProjectPosRef.current;
          _targetPos.set(mp.x + 5.2, mp.y + 2.8, mp.z + 5.5);
          _targetLook.copy(mp);
        } else if (activePreset === 'universities') {
          _targetPos.set(0, 32, 24);
          _targetLook.set(0, 0.5, 0);
        } else {
          _targetPos.set(-18, 8.5, 20);
          _targetLook.set(2, 2.5, 0);
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 4.5, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5.0, dt);

        if (camera.position.distanceTo(_targetPos) < 0.08) {
          transitionActiveRef.current = false;
        }
      } else if (autoOrbitRef.current && !isSoftwareGl) {
        // Gentle orbital rotation around center
        const angle = dt * 0.12;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const ox = camera.position.x - controls.target.x;
        const oz = camera.position.z - controls.target.z;
        camera.position.x = controls.target.x + ox * cosA - oz * sinA;
        camera.position.z = controls.target.z + ox * sinA + oz * cosA;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    requestRenderRef.current = () => {
      if (!isSoftwareGl) return;
      renderer.render(scene, camera);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      if (scene.environment) scene.environment.dispose();
      renderer.dispose();
    };
  }, [universities.length, projects.length]);

  return (
    <div className="relative h-[540px] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#070A11]">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="h-full w-full" aria-label="3D University and Project Observatory" />

      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#070A11] p-6 text-center">
          <p className="font-display text-lg font-semibold text-white">3D Viewport Paused</p>
          <p className="mt-1 text-sm text-slate-400">Graphics context is restoring.</p>
        </div>
      )}

      {/* Top-Left Minimal Spatial Overlay Title (no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-md rounded-lg border border-slate-800 bg-[#0B101B]/95 px-4 py-3">
        <div className="text-[11px] font-mono tabular-nums text-blue-400">
          50 UNIVERSITIES · 40 PROJECTS · INTERACTIVE 3D CONSTELLATION
        </div>
        <h2 className="mt-0.5 font-display text-lg font-semibold text-white">
          Spatial Research Observatory
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Drag to orbit, scroll to zoom, or click any orbiting project crystal to inspect deliverables.
        </p>
      </div>

      {/* Hover Tooltip */}
      {hoveredProject && (
        <div className="pointer-events-none absolute right-4 top-4 z-10 max-w-xs rounded-lg border border-slate-700 bg-[#0B101B]/95 px-4 py-3">
          <div className="flex items-center justify-between gap-3 text-[11px] font-mono tabular-nums">
            <span className="text-slate-400">{hoveredProject.id}</span>
            <span className={hoveredProject.progress >= 100 ? 'text-emerald-400 font-semibold' : 'text-blue-400'}>
              {hoveredProject.progress}% {hoveredProject.progress >= 100 ? 'Completed' : 'Progress'}
            </span>
          </div>
          <div className="mt-1 font-display text-sm font-semibold text-white">
            {hoveredProject.title}
          </div>
          <div className="mt-0.5 text-xs text-slate-400">
            {hoveredProject.domain} · {hoveredProject.leadStudent}
          </div>
        </div>
      )}

      {/* Selected indicator */}
      {selectedProject && !hoveredProject && (
        <div className="absolute right-4 top-4 z-10 max-w-xs rounded-lg border border-emerald-500/40 bg-[#0B101B]/95 px-4 py-3">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-emerald-400">
            <span>SELECTED NODE</span>
            <span>{selectedProject.progress}%</span>
          </div>
          <div className="mt-1 font-display text-sm font-semibold text-white">
            {selectedProject.title}
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div
        className="absolute bottom-4 left-1/2 z-10 w-max max-w-[94vw] -translate-x-1/2 transition-transform duration-200"
        style={{ transform: `translate(-50%, ${dockCollapsed ? 'calc(100% - 34px)' : '0px'})` }}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-700 bg-[#0B101B]/95 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white whitespace-nowrap"
          >
            {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {dockCollapsed ? 'Show Camera Controls' : 'Hide Controls'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B101B]/95 p-1.5 shadow-xl">
          <button
            type="button"
            onClick={() => applyPreset('constellation')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              preset === 'constellation'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Constellation
          </button>

          <button
            type="button"
            onClick={() => {
              applyPreset('my-project');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              preset === 'my-project'
                ? 'bg-emerald-600 text-white'
                : 'text-emerald-300 hover:bg-emerald-950/60 hover:text-emerald-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Focus My Project (100%)
          </button>

          <button
            type="button"
            onClick={() => applyPreset('universities')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              preset === 'universities'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            50 Universities Ring
          </button>

          <button
            type="button"
            onClick={() => applyPreset('cluster')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              preset === 'cluster'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            40 Projects Sweep
          </button>

          <div className="mx-1 h-5 w-px bg-slate-800 hidden sm:block" />

          <button
            type="button"
            onClick={() => {
              const next = !autoOrbit;
              setAutoOrbit(next);
              autoOrbitRef.current = next;
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              autoOrbit
                ? 'bg-slate-800 text-blue-300'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Orbit className="h-3.5 w-3.5" />
            {autoOrbit ? 'Auto-Orbit On' : 'Auto-Orbit Off'}
          </button>

          <button
            type="button"
            onClick={onOpenMyProject}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Eye className="h-3.5 w-3.5" />
            Open My Project
          </button>
        </div>
      </div>
    </div>
  );
};
