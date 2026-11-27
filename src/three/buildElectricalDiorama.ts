import * as THREE from 'three';
import { ProceduralTextureSet } from './proceduralTextures';

export type SubsystemId = 'overview' | 'solar' | 'battery' | 'ev' | 'consumer';
export type EnergyScenario = 'daytime-solar' | 'battery-backup' | 'ev-charging';

export interface FlowPathEntry {
  curve: THREE.CatmullRomCurve3;
  scenarioMatch: EnergyScenario[];
  colorHex: number;
  baseOffset: number;
}

export interface ElectricalDioramaHandle {
  root: THREE.Group;
  roofAssembly: THREE.Group;
  consumerVisor: THREE.Group;
  batteryDoor: THREE.Mesh;
  evWallboxGroup: THREE.Group;
  hitProxies: THREE.Mesh[];
  flowInstances: THREE.InstancedMesh;
  flowEntries: FlowPathEntry[];
  statusLights: {
    solarLed: THREE.MeshStandardMaterial;
    batteryLed: THREE.MeshStandardMaterial;
    evLed: THREE.MeshStandardMaterial;
    downlightMat: THREE.MeshStandardMaterial;
  };
  dispose: () => void;
}

function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevelSize = 0.015,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - bevelSize * 2),
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function buildElectricalDiorama(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): ElectricalDioramaHandle {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const hitProxies: THREE.Mesh[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Shared calibrated PBR Materials (varied roughness >= 0.25 across adjacent parts)
  const concretePlinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd6d3ce,
      roughness: 0.88,
      metalness: 0.04,
      bumpMap: textures.plasterBump,
      bumpScale: 0.012,
    }),
  );
  const charcoalTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181818,
      roughness: 0.42,
      metalness: 0.35,
    }),
  );
  const voltGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfed800,
      roughness: 0.28,
      metalness: 0.45,
    }),
  );
  const plasterWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf2f0eb,
      roughness: 0.9,
      metalness: 0.02,
      bumpMap: textures.plasterBump,
      bumpScale: 0.008,
    }),
  );
  const brickWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.brickAlbedo,
      bumpMap: textures.brickBump,
      bumpScale: 0.03,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );
  const oakFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9c7b57,
      roughness: 0.62,
      metalness: 0.05,
    }),
  );
  const brushedAluminiumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd2d9,
      roughness: 0.24,
      metalness: 0.88,
    }),
  );
  const darkAnodisedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262a30,
      roughness: 0.32,
      metalness: 0.78,
    }),
  );
  const powderWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf6f7f9,
      roughness: 0.34,
      metalness: 0.18,
    }),
  );
  const slateRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.slateRoofAlbedo,
      bumpMap: textures.slateRoofBump,
      bumpScale: 0.035,
      roughness: 0.78,
      metalness: 0.08,
    }),
  );
  const solarPanelFaceMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.solarCellAlbedo,
      roughnessMap: textures.solarCellRoughness,
      roughness: 0.16,
      metalness: 0.35,
      clearcoat: isSoftwareGl ? 0.2 : 0.95,
      clearcoatRoughness: 0.08,
    }),
  );
  const conduitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbe0e5,
      roughness: 0.36,
      metalness: 0.55,
    }),
  );
  const swaCableMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.56,
      metalness: 0.18,
    }),
  );
  const isolatorRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc92a2a,
      roughness: 0.38,
      metalness: 0.12,
    }),
  );
  const smokedGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1d2430,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 0.42,
      depthWrite: false,
    }),
  );

  // Emissive status materials (updated by scenario)
  const solarLed = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfed800,
      emissive: 0xfed800,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
  );
  const batteryLed = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
  );
  const evLed = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfed800,
      emissive: 0xfed800,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    }),
  );
  const downlightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff4d6,
      emissive: 0xffe4a3,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
  );

  // =========================================================================
  // 0. CONTACT SHADOW & ARCHITECTURAL PLINTH (Bottom-center grounded at Y=0)
  // =========================================================================
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(11.5, 9.5)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      }),
    ),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.005;
  root.add(shadowPlane);

  const plinthBase = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(7.2, 0.28, 5.0, 0.12, 0.02)),
    concretePlinthMat,
  );
  plinthBase.position.set(0, 0.14, 0);
  plinthBase.receiveShadow = true;
  plinthBase.castShadow = true;
  root.add(plinthBase);

  // Dark charcoal perimeter band around plinth
  const plinthTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.24, 0.06, 5.04)),
    charcoalTrimMat,
  );
  plinthTrim.position.set(0, 0.04, 0);
  root.add(plinthTrim);

  // Interior timber floor deck (offset +0.02 above plinth to avoid z-fighting)
  const floorDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.7, 0.06, 4.1)),
    oakFloorMat,
  );
  floorDeck.position.set(-0.95, 0.31, 0.15);
  floorDeck.receiveShadow = true;
  root.add(floorDeck);

  // Exterior driveway apron (right wing)
  const drivewayApron = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.9, 0.05, 4.1)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x52575e, roughness: 0.9, metalness: 0.05 })),
  );
  drivewayApron.position.set(2.38, 0.305, 0.15);
  drivewayApron.receiveShadow = true;
  root.add(drivewayApron);

  // =========================================================================
  // 1. ARCHITECTURAL L-WALL CUTAWAY (Interior Plaster + Exterior Brick Wing)
  // =========================================================================
  // Main utility back wall
  const backWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.9, 3.1, 0.24)),
    plasterWallMat,
  );
  backWall.position.set(-0.9, 1.85, -1.78);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  root.add(backWall);

  // Interior skirting board
  const skirting = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.82, 0.14, 0.04)),
    powderWhiteMat,
  );
  skirting.position.set(-0.92, 0.41, -1.64);
  root.add(skirting);

  // Dividing external brick gable wall (separates interior utility from EV driveway)
  const gableWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.28, 3.1, 4.2)),
    brickWallMat,
  );
  gableWall.position.set(1.48, 1.85, 0.2);
  gableWall.castShadow = true;
  gableWall.receiveShadow = true;
  root.add(gableWall);

  // Interior plaster lining on the left face of the gable wall
  const innerGableLining = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.03, 3.06, 4.1)),
    plasterWallMat,
  );
  innerGableLining.position.set(1.325, 1.85, 0.2);
  innerGableLining.receiveShadow = true;
  root.add(innerGableLining);

  // Twin UK 13A switched wall sockets on inner gable wall (brushed steel + switches)
  const socketGroup = new THREE.Group();
  socketGroup.position.set(1.3, 1.05, 0.8);
  socketGroup.rotation.y = -Math.PI / 2;
  const socketPlate = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.32, 0.18, 0.025, 0.015, 0.005)),
    brushedAluminiumMat,
  );
  socketGroup.add(socketPlate);
  for (const sx of [-0.075, 0.075]) {
    const rocker = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.024, 0.04, 0.016)),
      charcoalTrimMat,
    );
    rocker.position.set(sx + 0.025, 0.01, 0.014);
    socketGroup.add(rocker);
    // 3-pin earth/live/neutral pin slots
    const earthSlot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.01, 0.022, 0.008)),
      charcoalTrimMat,
    );
    earthSlot.position.set(sx - 0.015, 0.028, 0.012);
    socketGroup.add(earthSlot);
  }
  root.add(socketGroup);

  // =========================================================================
  // 2. PITCHED ROOF & SOLAR PV ARRAY ASSEMBLY (Composite 10+ Part Group)
  // =========================================================================
  const roofAssembly = new THREE.Group();
  roofAssembly.position.set(-0.9, 3.4, -0.15);

  // Ceiling joist soffit with 3 recessed architectural LED downlights
  const ceilingDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.1, 0.12, 3.9)),
    powderWhiteMat,
  );
  ceilingDeck.position.set(0, -0.06, 0.12);
  ceilingDeck.receiveShadow = true;
  roofAssembly.add(ceilingDeck);

  for (const dx of [-1.45, 0, 1.45]) {
    const bezel = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 20)),
      brushedAluminiumMat,
    );
    bezel.position.set(dx, -0.125, 0.55);
    roofAssembly.add(bezel);

    const lamp = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.018, 20)),
      downlightMat,
    );
    lamp.position.set(dx, -0.132, 0.55);
    roofAssembly.add(lamp);
  }

  // Sloped timber + Welsh slate roof plane
  const roofPitch = new THREE.Group();
  roofPitch.position.set(0, 0.82, 0.05);
  roofPitch.rotation.x = 0.44; // ~25° Hampshire residential roof pitch

  const slateDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.35, 0.14, 4.35)),
    slateRoofMat,
  );
  slateDeck.castShadow = true;
  slateDeck.receiveShadow = true;
  roofPitch.add(slateDeck);

  // Dark fascia & ridge capping
  const ridgeCap = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.42, 0.18, 0.22)),
    charcoalTrimMat,
  );
  ridgeCap.position.set(0, 0.08, -2.14);
  roofPitch.add(ridgeCap);

  const gutterTrim = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 5.42, 14, 1, false, 0, Math.PI)),
    charcoalTrimMat,
  );
  gutterTrim.rotation.z = Math.PI / 2;
  gutterTrim.position.set(0, -0.05, 2.2);
  roofPitch.add(gutterTrim);

  // Anodised aluminium mounting rails (2 rows x 2 rails)
  for (const rz of [-1.25, -0.22, 0.42, 1.45]) {
    const rail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.55, 0.045, 0.045)),
      brushedAluminiumMat,
    );
    rail.position.set(0, 0.11, rz);
    roofPitch.add(rail);
  }

  // 6 Monocrystalline PV Panels (2 rows of 3) with frames + clamps
  const panelFrameGeo = trackGeo(new THREE.BoxGeometry(1.36, 0.05, 1.56));
  const panelGlassGeo = trackGeo(new THREE.PlaneGeometry(1.28, 1.48));
  const clampGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.065, 0.08));

  const panelCoords: [number, number][] = [
    [-1.44, -0.74],
    [0, -0.74],
    [1.44, -0.74],
    [-1.44, 0.94],
    [0, 0.94],
    [1.44, 0.94],
  ];

  panelCoords.forEach(([px, pz]) => {
    const frame = new THREE.Mesh(panelFrameGeo, darkAnodisedMat);
    frame.position.set(px, 0.165, pz);
    frame.castShadow = true;
    frame.receiveShadow = true;
    roofPitch.add(frame);

    const glass = new THREE.Mesh(panelGlassGeo, solarPanelFaceMat);
    glass.rotation.x = -Math.PI / 2;
    glass.position.set(px, 0.193, pz);
    roofPitch.add(glass);

    // Mid/end aluminium clips
    const clipL = new THREE.Mesh(clampGeo, brushedAluminiumMat);
    clipL.position.set(px - 0.69, 0.175, pz);
    roofPitch.add(clipL);
  });

  // Solar status bar accent near array junction
  const junctionBox = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.28, 0.12, 0.22, 0.02, 0.01)),
    charcoalTrimMat,
  );
  junctionBox.position.set(-2.3, 0.14, -1.5);
  roofPitch.add(junctionBox);

  const solarLedStrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 0.02, 0.03)),
    solarLed,
  );
  solarLedStrip.position.set(-2.3, 0.205, -1.42);
  roofPitch.add(solarLedStrip);

  roofAssembly.add(roofPitch);
  root.add(roofAssembly);

  // =========================================================================
  // 3. HYBRID INVERTER & HOME BATTERY STORAGE (Composite 8-Part Group)
  // =========================================================================
  const batteryGroup = new THREE.Group();
  batteryGroup.position.set(-2.05, 0.34, -1.46);

  // Modular Battery Storage Tower (Bottom-aligned on utility floor)
  const batteryBasePlinth = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.96, 0.1, 0.34, 0.03, 0.01)),
    charcoalTrimMat,
  );
  batteryBasePlinth.position.set(0, 0.05, 0);
  batteryBasePlinth.castShadow = true;
  batteryGroup.add(batteryBasePlinth);

  const batteryMainBody = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.92, 1.12, 0.3, 0.04, 0.015)),
    powderWhiteMat,
  );
  batteryMainBody.position.set(0, 0.66, 0);
  batteryMainBody.castShadow = true;
  batteryMainBody.receiveShadow = true;
  batteryGroup.add(batteryMainBody);

  // Horizontal module seam & brushed dark trim
  const batterySeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.935, 0.05, 0.315)),
    darkAnodisedMat,
  );
  batterySeam.position.set(0, 0.72, 0);
  batteryGroup.add(batterySeam);

  // Removable front service panel (slides forward in exploded mode)
  const batteryDoor = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.76, 0.42, 0.03, 0.02, 0.006)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xeaecef, roughness: 0.28, metalness: 0.25 })),
  );
  batteryDoor.position.set(0, 0.96, 0.16);
  batteryGroup.add(batteryDoor);

  // Battery SOC indicator bar
  const batterySocBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.028, 0.015)),
    batteryLed,
  );
  batterySocBar.position.set(0, 1.08, 0.175);
  batteryGroup.add(batterySocBar);

  // Hybrid Solar Inverter mounted above battery tower
  const inverterHeatsink = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.72, 0.78, 0.08)),
    darkAnodisedMat,
  );
  inverterHeatsink.position.set(0, 1.88, -0.08);
  batteryGroup.add(inverterHeatsink);

  const inverterShell = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.76, 0.84, 0.22, 0.06, 0.018)),
    powderWhiteMat,
  );
  inverterShell.position.set(0, 1.88, 0.02);
  inverterShell.castShadow = true;
  inverterShell.receiveShadow = true;
  batteryGroup.add(inverterShell);

  const inverterBezel = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.42, 0.3, 0.03, 0.02, 0.005)),
    charcoalTrimMat,
  );
  inverterBezel.position.set(0, 1.82, 0.13);
  batteryGroup.add(inverterBezel);

  const inverterScreen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.36, 0.24)),
    trackMat(new THREE.MeshBasicMaterial({ map: textures.inverterDisplay })),
  );
  inverterScreen.position.set(0, 1.82, 0.148);
  batteryGroup.add(inverterScreen);

  // AC & DC Rotary Isolator Switches beside inverter (CH signature yellow backing + red handle)
  for (const ix of [-0.62, 0.62]) {
    const isoBox = new THREE.Mesh(
      trackGeo(createRoundedBoxGeometry(0.22, 0.28, 0.12, 0.018, 0.008)),
      powderWhiteMat,
    );
    isoBox.position.set(ix, 1.75, -0.08);
    isoBox.castShadow = true;
    batteryGroup.add(isoBox);

    const isoPlate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.14, 0.015)),
      voltGoldMat,
    );
    isoPlate.position.set(ix, 1.75, -0.015);
    batteryGroup.add(isoPlate);

    const isoDial = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.1, 0.032, 0.045)),
      isolatorRedMat,
    );
    isoDial.position.set(ix, 1.75, 0.01);
    isoDial.rotation.z = Math.PI / 4;
    batteryGroup.add(isoDial);
  }

  root.add(batteryGroup);

  // =========================================================================
  // 4. 18TH EDITION RCBO CONSUMER UNIT (Composite 10+ Part Group)
  // =========================================================================
  const consumerGroup = new THREE.Group();
  consumerGroup.position.set(-0.25, 1.88, -1.56);

  // Non-combustible steel backbox
  const cuEnclosure = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(1.18, 0.72, 0.2, 0.025, 0.01)),
    powderWhiteMat,
  );
  cuEnclosure.castShadow = true;
  cuEnclosure.receiveShadow = true;
  consumerGroup.add(cuEnclosure);

  // Inner dark DIN cavity
  const cuCavity = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.02, 0.34, 0.05)),
    charcoalTrimMat,
  );
  cuCavity.position.set(0, 0.04, 0.082);
  consumerGroup.add(cuCavity);

  // Copper/Aluminium DIN rail bar
  const dinRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.96, 0.04, 0.02)),
    brushedAluminiumMat,
  );
  dinRail.position.set(0, 0.04, 0.105);
  consumerGroup.add(dinRail);

  // Main 100A Isolator + 8 RCBO Modules + SPD
  const breakerGeo = trackGeo(new THREE.BoxGeometry(0.082, 0.22, 0.05));
  const toggleGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.028, 0.032));
  for (let i = 0; i < 9; i++) {
    const bx = -0.39 + i * 0.097;
    const isMain = i === 0;
    const isSpd = i === 1;
    const mod = new THREE.Mesh(
      breakerGeo,
      isSpd ? darkAnodisedMat : powderWhiteMat,
    );
    mod.position.set(bx, 0.04, 0.125);
    consumerGroup.add(mod);

    const toggle = new THREE.Mesh(
      toggleGeo,
      isMain ? isolatorRedMat : i === 2 || i === 3 ? voltGoldMat : charcoalTrimMat,
    );
    toggle.position.set(bx, 0.06, 0.155);
    toggle.rotation.x = -0.35;
    consumerGroup.add(toggle);
  }

  // Printed Circuit Schedule Strip (with polygonOffset to prevent z-fighting)
  const scheduleMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.consumerSchedule,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const scheduleStrip = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.04, 0.17)),
    scheduleMat,
  );
  scheduleStrip.position.set(0, -0.22, 0.108);
  consumerGroup.add(scheduleStrip);

  // Hinged Inspection Visor Cover (lifts upward during exploded inspection)
  const consumerVisor = new THREE.Group();
  consumerVisor.position.set(0, 0.34, 0.115);

  const visorFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.16, 0.42, 0.028)),
    smokedGlassMat,
  );
  visorFrame.position.set(0, -0.22, 0.05);
  visorFrame.renderOrder = 4;
  consumerVisor.add(visorFrame);

  const visorHandle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.28, 0.026, 0.025)),
    voltGoldMat,
  );
  visorHandle.position.set(0, -0.41, 0.072);
  consumerVisor.add(visorHandle);

  consumerGroup.add(consumerVisor);
  root.add(consumerGroup);

  // =========================================================================
  // 5. EXTERIOR EV WALLBOX CHARGER & COILED CABLE (Composite 7-Part Group)
  // =========================================================================
  const evWallboxGroup = new THREE.Group();
  evWallboxGroup.position.set(1.64, 1.72, 0.55);
  evWallboxGroup.rotation.y = Math.PI / 2;

  const evBackplate = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.62, 0.78, 0.05, 0.04, 0.008)),
    darkAnodisedMat,
  );
  evWallboxGroup.add(evBackplate);

  const evBody = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.56, 0.72, 0.18, 0.05, 0.015)),
    charcoalTrimMat,
  );
  evBody.position.set(0, 0, 0.1);
  evBody.castShadow = true;
  evBody.receiveShadow = true;
  evWallboxGroup.add(evBody);

  // CH Electrical gold trim stripe + status LED
  const evAccentStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.36, 0.025, 0.02)),
    evLed,
  );
  evAccentStripe.position.set(0, 0.22, 0.195);
  evWallboxGroup.add(evAccentStripe);

  // Type-2 socket collar ring
  const socketRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.11, 0.022, 12, 24)),
    brushedAluminiumMat,
  );
  socketRing.position.set(0, -0.08, 0.195);
  evWallboxGroup.add(socketRing);

  // Brushed steel cable holster mounted below charger
  const holster = new THREE.Mesh(
    trackGeo(createRoundedBoxGeometry(0.24, 0.16, 0.18, 0.02, 0.008)),
    brushedAluminiumMat,
  );
  holster.position.set(0, -0.62, 0.09);
  holster.castShadow = true;
  evWallboxGroup.add(holster);

  // Coiled Type-2 Charging Cable (TubeGeometry spiral + connector handle)
  const coilPoints: THREE.Vector3[] = [];
  const turns = 3.2;
  const totalSteps = 72;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = t * Math.PI * 2 * turns;
    const r = 0.24 + (i % 3) * 0.006;
    coilPoints.push(
      new THREE.Vector3(
        Math.cos(angle) * r,
        -0.78 + Math.sin(angle) * r,
        0.12 + t * 0.09,
      ),
    );
  }
  const coilCurve = new THREE.CatmullRomCurve3(coilPoints);
  const coilMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(coilCurve, 80, 0.024, 8, false)),
    swaCableMat,
  );
  coilMesh.castShadow = true;
  evWallboxGroup.add(coilMesh);

  // Ergonomic Type-2 Plug Nozzle
  const evNozzle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.036, 0.045, 0.24, 14)),
    darkAnodisedMat,
  );
  evNozzle.position.set(-0.24, -0.92, 0.21);
  evNozzle.rotation.z = 0.22;
  evWallboxGroup.add(evNozzle);

  root.add(evWallboxGroup);

  // =========================================================================
  // 6. PHYSICAL CONDUIT RUNS & INSTANCED ENERGY FLOW PULSES
  // =========================================================================
  const flowEntries: FlowPathEntry[] = [];

  const addConduitPath = (
    points: THREE.Vector3[],
    radius: number,
    mat: THREE.Material,
    scenarioMatch: EnergyScenario[],
    colorHex: number,
    baseOffset: number,
  ) => {
    const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.12);
    const tube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 36, radius, 8, false)),
      mat,
    );
    tube.castShadow = true;
    root.add(tube);
    flowEntries.push({ curve, scenarioMatch, colorHex, baseOffset });
  };

  // Path 1: Solar PV Array -> Hybrid Inverter DC Input
  addConduitPath(
    [
      new THREE.Vector3(-2.6, 3.55, -1.62),
      new THREE.Vector3(-2.6, 2.55, -1.62),
      new THREE.Vector3(-2.6, 2.1, -1.52),
      new THREE.Vector3(-2.22, 2.1, -1.52),
    ],
    0.032,
    conduitMat,
    ['daytime-solar', 'ev-charging'],
    0xfed800,
    0,
  );

  // Path 2: Hybrid Inverter <-> Home Battery Storage
  addConduitPath(
    [
      new THREE.Vector3(-2.05, 1.82, -1.52),
      new THREE.Vector3(-2.05, 1.56, -1.52),
      new THREE.Vector3(-2.05, 1.28, -1.52),
    ],
    0.036,
    conduitMat,
    ['daytime-solar', 'battery-backup'],
    0x22c55e,
    0.25,
  );

  // Path 3: Inverter -> 18th Edition Consumer Unit
  addConduitPath(
    [
      new THREE.Vector3(-1.42, 2.08, -1.6),
      new THREE.Vector3(-0.98, 2.08, -1.6),
      new THREE.Vector3(-0.85, 1.94, -1.6),
    ],
    0.034,
    conduitMat,
    ['daytime-solar', 'battery-backup', 'ev-charging'],
    0xfed800,
    0.45,
  );

  // Path 4: Consumer Unit -> Exterior Brick Wall EV Charger (Armoured SWA Cable)
  addConduitPath(
    [
      new THREE.Vector3(0.36, 1.95, -1.6),
      new THREE.Vector3(1.24, 1.95, -1.6),
      new THREE.Vector3(1.24, 1.95, 0.55),
      new THREE.Vector3(1.62, 1.95, 0.55),
      new THREE.Vector3(1.66, 1.72, 0.55),
    ],
    0.032,
    swaCableMat,
    ['ev-charging', 'daytime-solar'],
    0x38bdf8,
    0.65,
  );

  // Path 5: Consumer Unit -> Domestic Lighting & Ring Final Circuits
  addConduitPath(
    [
      new THREE.Vector3(-0.25, 2.26, -1.6),
      new THREE.Vector3(-0.25, 3.12, -1.6),
      new THREE.Vector3(-0.25, 3.12, 0.4),
    ],
    0.026,
    conduitMat,
    ['daytime-solar', 'battery-backup'],
    0xffe4a3,
    0.85,
  );

  // InstancedMesh of luminous energy flow beads along active conduits (30 instances total)
  const pulsesPerPath = 6;
  const totalPulses = flowEntries.length * pulsesPerPath;
  const pulseGeo = trackGeo(new THREE.SphereGeometry(0.058, 12, 12));
  const pulseMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
    }),
  );
  const flowInstances = new THREE.InstancedMesh(pulseGeo, pulseMat, totalPulses);
  flowInstances.frustumCulled = false;
  root.add(flowInstances);

  // =========================================================================
  // 7. SIMPLIFIED INVISIBLE RAYCAST PROXY BOXES (Layer 1)
  // =========================================================================
  const proxyMat = trackMat(
    new THREE.MeshBasicMaterial({
      visible: false,
    }),
  );

  const registerProxy = (
    subsystem: SubsystemId,
    size: [number, number, number],
    pos: [number, number, number],
    parent: THREE.Object3D = root,
  ) => {
    const proxy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(...size)), proxyMat);
    proxy.position.set(...pos);
    proxy.userData.subsystem = subsystem;
    proxy.layers.set(1);
    parent.add(proxy);
    hitProxies.push(proxy);
  };

  registerProxy('solar', [4.8, 1.4, 3.8], [0, 1.0, 0.1], roofAssembly);
  registerProxy('battery', [1.9, 2.4, 0.8], [-2.05, 1.5, -1.45]);
  registerProxy('consumer', [1.4, 1.0, 0.6], [-0.25, 1.88, -1.5]);
  registerProxy('ev', [0.8, 1.8, 1.1], [1.85, 1.4, 0.55]);

  return {
    root,
    roofAssembly,
    consumerVisor,
    batteryDoor,
    evWallboxGroup,
    hitProxies,
    flowInstances,
    flowEntries,
    statusLights: {
      solarLed,
      batteryLed,
      evLed,
      downlightMat,
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
