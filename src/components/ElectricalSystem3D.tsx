import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { createProceduralTextures } from '../three/proceduralTextures';
import {
  buildElectricalDiorama,
  EnergyScenario,
  SubsystemId,
} from '../three/buildElectricalDiorama';

interface ElectricalSystem3DProps {
  externalFocus?: SubsystemId | null;
  onSelectServiceForQuote: (serviceOption: string) => void;
}

interface CameraPreset {
  label: string;
  title: string;
  summary: string;
  serviceOption: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<SubsystemId, CameraPreset> = {
  overview: {
    label: 'Overview',
    title: 'Integrated Home Electrical Architecture',
    summary:
      'Orbit, zoom, or click any assembly to inspect how rooftop solar PV, home battery storage, 18th Edition circuit protection, and EV charging connect cleanly inside a property.',
    serviceOption: 'Solar & Renewable Energy',
    position: [7.6, 5.2, 8.2],
    target: [-0.25, 1.95, -0.35],
  },
  solar: {
    label: 'Solar Array',
    title: 'Flush-Mounted Solar PV Array',
    summary:
      'Monocrystalline roof array on anodised aluminium rails with weatherproof DC cable entry and dedicated isolation switchgear.',
    serviceOption: 'Solar & Renewable Energy',
    position: [-2.6, 6.2, 5.1],
    target: [-0.9, 4.15, -0.05],
  },
  battery: {
    label: 'Battery & Inverter',
    title: 'Hybrid Inverter & Battery Storage',
    summary:
      'Wall-mounted hybrid inverter paired with modular home battery storage and labelled AC/DC rotary isolators for straightforward operation.',
    serviceOption: 'Solar & Renewable Energy',
    position: [-2.15, 2.15, 2.3],
    target: [-2.05, 1.62, -1.42],
  },
  consumer: {
    label: 'Consumer Unit',
    title: '18th Edition RCBO Consumer Unit',
    summary:
      'Non-combustible steel enclosure with individual RCBO circuit protection, surge protection device (SPD), and clearly printed circuit schedules.',
    serviceOption: 'Consumer Units & General Electrical Work',
    position: [-0.1, 2.15, 1.45],
    target: [-0.25, 1.88, -1.55],
  },
  ev: {
    label: 'EV Charger',
    title: 'Dedicated Home EV Wallbox',
    summary:
      'Exterior brick-mounted charge point supplied via armoured cable from a dedicated protected circuit, with tidy cable holster storage.',
    serviceOption: 'EV Charging Installations',
    position: [4.85, 2.15, 2.6],
    target: [1.75, 1.48, 0.55],
  },
};

const SCENARIO_OPTIONS: { id: EnergyScenario; label: string }[] = [
  { id: 'daytime-solar', label: 'Daytime Solar' },
  { id: 'battery-backup', label: 'Evening Battery' },
  { id: 'ev-charging', label: 'EV Charging' },
];

// Reusable scratch objects at module scope (zero GC in render loop)
const _camTargetPos = new THREE.Vector3();
const _orbitTargetPos = new THREE.Vector3();
const _pulsePos = new THREE.Vector3();
const _pulseMatrix = new THREE.Matrix4();
const _pulseQuat = new THREE.Quaternion();
const _pulseScale = new THREE.Vector3();
const _pulseColor = new THREE.Color();
const _pointerNdc = new THREE.Vector2();

export const ElectricalSystem3D: React.FC<ElectricalSystem3DProps> = ({
  externalFocus,
  onSelectServiceForQuote,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [activePreset, setActivePreset] = useState<SubsystemId>('overview');
  const [scenario, setScenario] = useState<EnergyScenario>('daytime-solar');
  const [cutaway, setCutaway] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  // Mutable refs consumed by the WebGL loop without tearing down the canvas
  const presetRef = useRef<SubsystemId>('overview');
  const scenarioRef = useRef<EnergyScenario>('daytime-solar');
  const cutawayRef = useRef<number>(0);
  const transitionActiveRef = useRef<boolean>(false);
  const isVisibleRef = useRef<boolean>(true);
  const resizeTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    scenarioRef.current = scenario;
  }, [scenario]);

  useEffect(() => {
    cutawayRef.current = cutaway / 100;
  }, [cutaway]);

  useEffect(() => {
    if (externalFocus && CAMERA_PRESETS[externalFocus]) {
      presetRef.current = externalFocus;
      transitionActiveRef.current = true;
      setActivePreset(externalFocus);
    }
  }, [externalFocus]);

  // Keyboard shortcuts: H collapses/expands dock, Escape exits fullscreen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // Lock body scroll & re-measure canvas when toggling Full-Viewport Explorer mode
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const timer = window.setTimeout(() => {
      resizeTriggerRef.current?.();
    }, 30);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    const wrapperEl = containerRef.current;
    if (!mountEl || !wrapperEl) return;

    // Software WebGL probe (per threejs skill directive)
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    // Scene & horizon-matched Fog
    const bgHex = 0x16181c;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.032);

    // Studio IBL environment map via RoomEnvironment (all devices)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Camera
    const initialW = mountEl.clientWidth || 960;
    const initialH = mountEl.clientHeight || 580;
    const camera = new THREE.PerspectiveCamera(40, initialW / initialH, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.overview.position);
    renderer.setSize(initialW, initialH, false);

    // Three-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xcfe4ff, 0x38342e, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.85);
    keyLight.position.set(7.5, 11.5, 8.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 30;
    const d = 6.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9ec5ff, 0.65);
    rimLight.position.set(-7.0, 5.0, -6.5);
    scene.add(rimLight);

    // Subtle ground studio grid plane below contact shadow
    const studioFloorGeo = new THREE.CircleGeometry(22, 48);
    const studioFloorMat = new THREE.MeshStandardMaterial({
      color: 0x1b1e24,
      roughness: 0.92,
      metalness: 0.05,
    });
    const studioFloor = new THREE.Mesh(studioFloorGeo, studioFloorMat);
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.y = -0.02;
    studioFloor.receiveShadow = true;
    scene.add(studioFloor);

    // Build procedural textures & multi-part electrical diorama
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const diorama = buildElectricalDiorama(textures, isSoftwareGl);
    scene.add(diorama.root);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.6;
    controls.maxDistance = 17;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minPolarAngle = 0.2;
    controls.enablePan = false;
    controls.update();

    const onControlStart = () => {
      transitionActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // Raycaster on Layer 1 for clickable subsystems
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastHoverCheck = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moved > 6) return;
      updatePointer(e);
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(diorama.hitProxies, false);
      if (hits.length > 0) {
        const sub = hits[0].object.userData.subsystem as SubsystemId | undefined;
        if (sub && CAMERA_PRESETS[sub]) {
          presetRef.current = sub;
          transitionActiveRef.current = true;
          setActivePreset(sub);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 65) return;
      lastHoverCheck = now;
      updatePointer(e);
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(diorama.hitProxies, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Pre-compile shaders on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver for crisp layout transitions & fullscreen toggle
    const handleResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth;
      const h = mountEl.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resizeTriggerRef.current = handleResize;

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mountEl);

    // Pause animation loop when scrolled off-screen to keep page scrolling fast
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(wrapperEl);

    // Animation loop state
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let currentCutaway = 0;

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

    const scheduleNext = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!isVisibleRef.current) {
        frameId = window.setTimeout(tick, 180);
        return;
      }

      if (!prefersReducedMotion) {
        elapsed += dt;
      }

      // Smooth exponential camera preset transition
      if (transitionActiveRef.current) {
        const preset = CAMERA_PRESETS[presetRef.current];
        _camTargetPos.set(...preset.position);
        _orbitTargetPos.set(...preset.target);
        const factor = 1 - Math.exp(-5.2 * dt);
        camera.position.lerp(_camTargetPos, factor);
        controls.target.lerp(_orbitTargetPos, factor);

        if (
          camera.position.distanceToSquared(_camTargetPos) < 0.002 &&
          controls.target.distanceToSquared(_orbitTargetPos) < 0.002
        ) {
          camera.position.copy(_camTargetPos);
          controls.target.copy(_orbitTargetPos);
          transitionActiveRef.current = false;
        }
      }

      // Smooth cutaway / exploded inspection separation
      currentCutaway = THREE.MathUtils.damp(currentCutaway, cutawayRef.current, 6, dt);
      diorama.roofAssembly.position.y = 3.4 + currentCutaway * 1.18;
      diorama.consumerVisor.rotation.x = -currentCutaway * 1.35;
      diorama.batteryDoor.position.z = 0.16 + currentCutaway * 0.42;

      // Dynamic lighting warmth & emissive state by selected scenario
      const activeScenario = scenarioRef.current;
      const targetKeyIntensity =
        activeScenario === 'daytime-solar'
          ? 1.95
          : activeScenario === 'battery-backup'
            ? 1.2
            : 1.55;
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, targetKeyIntensity, 4, dt);

      diorama.statusLights.solarLed.emissiveIntensity =
        activeScenario === 'daytime-solar' ? 1.8 : 0.35;
      diorama.statusLights.batteryLed.emissiveIntensity =
        activeScenario === 'battery-backup' ? 1.8 : 1.0;
      diorama.statusLights.evLed.emissiveIntensity =
        activeScenario === 'ev-charging' ? 2.0 : 0.45;
      diorama.statusLights.downlightMat.emissiveIntensity =
        activeScenario === 'battery-backup' ? 1.7 : 0.9;

      // Update instanced luminous energy flow markers along conduits
      const pulsesPerPath = 6;
      let instanceIdx = 0;
      for (let p = 0; p < diorama.flowEntries.length; p++) {
        const entry = diorama.flowEntries[p];
        const isActive = entry.scenarioMatch.includes(activeScenario);
        _pulseColor.setHex(entry.colorHex);

        for (let k = 0; k < pulsesPerPath; k++) {
          if (isActive) {
            const rawT =
              (elapsed * 0.28 + entry.baseOffset + k / pulsesPerPath) % 1;
            // Reverse battery flow during evening backup so power flows from battery -> inverter
            const t =
              activeScenario === 'battery-backup' && p === 1 ? 1 - rawT : rawT;
            entry.curve.getPointAt(t, _pulsePos);
            _pulseScale.setScalar(0.92);
          } else {
            _pulsePos.set(0, -100, 0);
            _pulseScale.setScalar(0.001);
          }
          _pulseMatrix.compose(_pulsePos, _pulseQuat, _pulseScale);
          diorama.flowInstances.setMatrixAt(instanceIdx, _pulseMatrix);
          diorama.flowInstances.setColorAt(instanceIdx, _pulseColor);
          instanceIdx++;
        }
      }
      diorama.flowInstances.instanceMatrix.needsUpdate = true;
      if (diorama.flowInstances.instanceColor) {
        diorama.flowInstances.instanceColor.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);
      scheduleNext();
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      diorama.dispose();
      textures.dispose();
      studioFloorGeo.dispose();
      studioFloorMat.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  const handleSelectPreset = (id: SubsystemId) => {
    presetRef.current = id;
    transitionActiveRef.current = true;
    setActivePreset(id);
  };

  const handleResetView = () => {
    setCutaway(0);
    setScenario('daytime-solar');
    handleSelectPreset('overview');
  };

  const currentInfo = CAMERA_PRESETS[activePreset];

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 w-screen h-screen bg-[#16181c] overflow-hidden'
          : 'relative w-full h-[540px] sm:h-[600px] lg:h-[660px] bg-[#16181c] border border-neutral-800 overflow-hidden'
      }
    >
      {/* Isolated WebGL canvas mount */}
      <div
        ref={canvasMountRef}
        className="w-full h-full"
        aria-label="Interactive 3D residential electrical installation cutaway model"
      />

      {/* Graceful fallback if WebGL is unavailable */}
      {webglUnavailable && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#181818] text-white p-8 text-center">
          <p className="font-display text-lg font-semibold mb-2">
            3D System Explorer Unavailable in This Browser
          </p>
          <p className="text-sm text-neutral-300 max-w-md">
            Your device currently has WebGL disabled. Explore our electrical, solar PV, battery
            storage, and EV charging services directly in the sections below.
          </p>
        </div>
      )}

      {/* Top-Left Compact Semantic Info Overlay (Solid dark rgba, zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-4">
        <div className="pointer-events-auto max-w-sm bg-[#181818]/92 border border-white/12 px-4 py-3 text-white">
          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
            <span>Interactive 3D System Cutaway</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#FED800] font-medium">{currentInfo.label}</span>
          </div>
          <h3 className="font-display text-sm sm:text-base font-semibold text-white leading-snug">
            {currentInfo.title}
          </h3>
          <p className="text-xs text-neutral-300 mt-1 leading-relaxed hidden sm:block">
            {currentInfo.summary}
          </p>
          <button
            type="button"
            onClick={() => {
              if (isFullscreen) setIsFullscreen(false);
              onSelectServiceForQuote(currentInfo.serviceOption);
            }}
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FED800] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Enquire about this system</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Top-Right Fullscreen Toggle */}
        <button
          type="button"
          onClick={() => setIsFullscreen((prev) => !prev)}
          aria-label={isFullscreen ? 'Exit full-screen 3D view' : 'Open full-screen 3D view'}
          className="pointer-events-auto inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-white bg-[#181818]/92 border border-white/15 hover:border-[#FED800] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exit Full View</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Full-Screen View</span>
            </>
          )}
        </button>
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero Mid-Screen Occlusion) */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 z-10 w-[min(920px,calc(100%-24px))] transition-transform duration-200 ease-out ${
          dockCollapsed ? 'bottom-3 translate-y-[calc(100%-36px)]' : 'bottom-4 translate-y-0'
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-200 bg-[#181818]/94 border border-b-0 border-white/15 hover:text-[#FED800] transition-colors whitespace-nowrap cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Show 3D Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-[#181818]/94 border border-white/15 px-4 py-3 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Focus Camera Presets */}
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Inspect system assembly">
              {(Object.keys(CAMERA_PRESETS) as SubsystemId[]).map((key) => {
                const isActive = activePreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectPreset(key)}
                    className={`px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#FED800] text-[#181818]'
                        : 'bg-white/6 text-neutral-200 hover:bg-white/14'
                    }`}
                  >
                    {CAMERA_PRESETS[key].label}
                  </button>
                );
              })}
            </div>

            {/* Cutaway Slider + Energy Scenario + Reset */}
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-xs text-neutral-300 whitespace-nowrap">
                <span>Cutaway</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={cutaway}
                  onChange={(e) => setCutaway(Number(e.target.value))}
                  aria-label="Cutaway exploded view slider"
                  className="w-24 accent-[#FED800] cursor-pointer"
                />
                <span className="font-mono tabular-nums text-[11px] text-neutral-400 w-8 text-right">
                  {cutaway}%
                </span>
              </label>

              <div
                className="flex items-center gap-1 bg-white/6 p-0.5"
                role="group"
                aria-label="Power flow scenario"
              >
                {SCENARIO_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScenario(opt.id)}
                    className={`px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      scenario === opt.id
                        ? 'bg-white text-[#181818]'
                        : 'text-neutral-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset 3D camera and view"
                className="inline-flex items-center gap-1 px-2 py-1.5 text-xs text-neutral-300 hover:text-[#FED800] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
