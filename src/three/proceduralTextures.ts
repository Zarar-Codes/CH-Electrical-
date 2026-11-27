import * as THREE from 'three';

export interface ProceduralTextureSet {
  solarCellAlbedo: THREE.CanvasTexture;
  solarCellRoughness: THREE.CanvasTexture;
  slateRoofAlbedo: THREE.CanvasTexture;
  slateRoofBump: THREE.CanvasTexture;
  brickAlbedo: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  inverterDisplay: THREE.CanvasTexture;
  consumerSchedule: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Monocrystalline Solar Cell Grid (Albedo + Roughness)
  const [solarCanvas, sCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#0d1522';
  sCtx.fillRect(0, 0, 512, 512);

  const cols = 4;
  const rows = 6;
  const cellW = 512 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cellW;
      const y = r * cellH;
      const shade = ((r * 7 + c * 13) % 5) * 2;
      sCtx.fillStyle = `rgb(${14 + shade}, ${22 + shade}, ${36 + shade})`;
      sCtx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      // Subtle diagonal chamfered cell corners
      sCtx.fillStyle = '#1e293b';
      sCtx.fillRect(x + 2, y + 2, 5, 5);
      sCtx.fillRect(x + cellW - 7, y + 2, 5, 5);
      sCtx.fillRect(x + 2, y + cellH - 7, 5, 5);
      sCtx.fillRect(x + cellW - 7, y + cellH - 7, 5, 5);

      // Fine silver busbars
      sCtx.fillStyle = 'rgba(186, 200, 218, 0.32)';
      sCtx.fillRect(x + cellW * 0.25, y + 2, 1.5, cellH - 4);
      sCtx.fillRect(x + cellW * 0.5, y + 2, 1.5, cellH - 4);
      sCtx.fillRect(x + cellW * 0.75, y + 2, 1.5, cellH - 4);

      // Micro collector fingers
      sCtx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      for (let f = 8; f < cellH - 6; f += 7) {
        sCtx.fillRect(x + 4, y + f, cellW - 8, 1);
      }
    }
  }

  const solarCellAlbedo = new THREE.CanvasTexture(solarCanvas);
  solarCellAlbedo.colorSpace = THREE.SRGBColorSpace;
  solarCellAlbedo.anisotropy = maxAnisotropy;

  const [solarRCanvas, srCtx] = makeCanvas(256, 256);
  srCtx.fillStyle = '#242424';
  srCtx.fillRect(0, 0, 256, 256);
  srCtx.strokeStyle = '#888888';
  srCtx.lineWidth = 3;
  for (let c = 0; c <= cols; c++) {
    srCtx.beginPath();
    srCtx.moveTo((c * 256) / cols, 0);
    srCtx.lineTo((c * 256) / cols, 256);
    srCtx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    srCtx.beginPath();
    srCtx.moveTo(0, (r * 256) / rows);
    srCtx.lineTo(256, (r * 256) / rows);
    srCtx.stroke();
  }
  const solarCellRoughness = new THREE.CanvasTexture(solarRCanvas);

  // 2. Dark Welsh Slate Roof Tiles
  const [slateCanvas, slCtx] = makeCanvas(512, 512);
  const [slateBumpCanvas, slbCtx] = makeCanvas(512, 512);
  slCtx.fillStyle = '#2b3036';
  slCtx.fillRect(0, 0, 512, 512);
  slbCtx.fillStyle = '#707070';
  slbCtx.fillRect(0, 0, 512, 512);

  const tileRows = 8;
  const tileCols = 8;
  const tw = 512 / tileCols;
  const th = 512 / tileRows;
  for (let r = 0; r < tileRows; r++) {
    const offset = (r % 2) * (tw * 0.5);
    for (let c = -1; c <= tileCols; c++) {
      const tx = c * tw + offset;
      const ty = r * th;
      const v = 42 + ((r * 19 + c * 31) % 14);
      slCtx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 9})`;
      slCtx.fillRect(tx + 1, ty + 1, tw - 2, th - 3);

      slCtx.fillStyle = 'rgba(0,0,0,0.35)';
      slCtx.fillRect(tx, ty + th - 3, tw, 3);

      const bv = 130 + ((r * 13 + c * 23) % 40);
      slbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      slbCtx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
    }
  }
  const slateRoofAlbedo = new THREE.CanvasTexture(slateCanvas);
  slateRoofAlbedo.colorSpace = THREE.SRGBColorSpace;
  slateRoofAlbedo.wrapS = THREE.RepeatWrapping;
  slateRoofAlbedo.wrapT = THREE.RepeatWrapping;
  slateRoofAlbedo.repeat.set(2, 2);
  slateRoofAlbedo.anisotropy = maxAnisotropy;

  const slateRoofBump = new THREE.CanvasTexture(slateBumpCanvas);
  slateRoofBump.wrapS = THREE.RepeatWrapping;
  slateRoofBump.wrapT = THREE.RepeatWrapping;
  slateRoofBump.repeat.set(2, 2);

  // 3. Warm British Brickwork (Exterior Driveway Wall)
  const [brickCanvas, brCtx] = makeCanvas(512, 512);
  const [brickBumpCanvas, brbCtx] = makeCanvas(512, 512);
  brCtx.fillStyle = '#c4beb2'; // mortar
  brCtx.fillRect(0, 0, 512, 512);
  brbCtx.fillStyle = '#383838';
  brbCtx.fillRect(0, 0, 512, 512);

  const bRows = 12;
  const bCols = 5;
  const bw = 512 / bCols;
  const bh = 512 / bRows;
  for (let r = 0; r < bRows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= bCols; c++) {
      const bx = c * bw + offset;
      const by = r * bh;
      const hash = Math.abs(Math.sin(r * 12.9898 + c * 78.233) * 43758.5453) % 1;
      const red = Math.round(145 + hash * 34);
      const green = Math.round(88 + hash * 24);
      const blue = Math.round(66 + hash * 18);
      brCtx.fillStyle = `rgb(${red},${green},${blue})`;
      brCtx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);

      const bumpShade = Math.round(180 + hash * 45);
      brbCtx.fillStyle = `rgb(${bumpShade},${bumpShade},${bumpShade})`;
      brbCtx.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
    }
  }
  const brickAlbedo = new THREE.CanvasTexture(brickCanvas);
  brickAlbedo.colorSpace = THREE.SRGBColorSpace;
  brickAlbedo.wrapS = THREE.RepeatWrapping;
  brickAlbedo.wrapT = THREE.RepeatWrapping;
  brickAlbedo.repeat.set(1.5, 1.5);
  brickAlbedo.anisotropy = maxAnisotropy;

  const brickBump = new THREE.CanvasTexture(brickBumpCanvas);
  brickBump.wrapS = THREE.RepeatWrapping;
  brickBump.wrapT = THREE.RepeatWrapping;
  brickBump.repeat.set(1.5, 1.5);

  // 4. Subtle Matte Plaster Micro-Texture
  const [plasterCanvas, plCtx] = makeCanvas(256, 256);
  plCtx.fillStyle = '#808080';
  plCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    const x = (i * 73) % 256;
    const y = (i * 139) % 256;
    const g = 118 + (i % 20);
    plCtx.fillStyle = `rgb(${g},${g},${g})`;
    plCtx.fillRect(x, y, 2, 2);
  }
  const plasterBump = new THREE.CanvasTexture(plasterCanvas);
  plasterBump.wrapS = THREE.RepeatWrapping;
  plasterBump.wrapT = THREE.RepeatWrapping;
  plasterBump.repeat.set(3, 3);

  // 5. Hybrid Inverter OLED Display
  const [invCanvas, iCtx] = makeCanvas(256, 192);
  iCtx.fillStyle = '#0e1116';
  iCtx.fillRect(0, 0, 256, 192);
  iCtx.strokeStyle = '#FED800';
  iCtx.lineWidth = 4;
  iCtx.strokeRect(8, 8, 240, 176);

  iCtx.fillStyle = '#FED800';
  iCtx.font = 'bold 20px monospace';
  iCtx.fillText('HYBRID PV SYSTEM', 24, 44);
  iCtx.fillStyle = '#e5e7eb';
  iCtx.font = '16px monospace';
  iCtx.fillText('AC OUT    230V 50Hz', 24, 86);
  iCtx.fillText('PV ARRAY  ACTIVE', 24, 118);
  iCtx.fillStyle = '#4ade80';
  iCtx.fillText('BATTERY   STORAGE OK', 24, 150);

  const inverterDisplay = new THREE.CanvasTexture(invCanvas);
  inverterDisplay.colorSpace = THREE.SRGBColorSpace;
  inverterDisplay.anisotropy = maxAnisotropy;

  // 6. 18th Edition Consumer Unit Printed Circuit Schedule
  const [cuCanvas, cCtx] = makeCanvas(512, 96);
  cCtx.fillStyle = '#f8fafc';
  cCtx.fillRect(0, 0, 512, 96);
  cCtx.strokeStyle = '#181818';
  cCtx.lineWidth = 3;
  cCtx.strokeRect(2, 2, 508, 92);

  cCtx.fillStyle = '#181818';
  cCtx.fillRect(2, 2, 508, 28);
  cCtx.fillStyle = '#FED800';
  cCtx.font = 'bold 16px sans-serif';
  cCtx.fillText('CH ELECTRICAL CONTRACTOR  ·  18TH EDITION RCBO SCHEDULE', 14, 21);

  const labels = ['MAIN', 'SPD', 'PV', 'EV', 'COOKER', 'SOCKETS', 'KITCHEN', 'LIGHTS'];
  const colWidth = 508 / labels.length;
  cCtx.font = 'bold 12px monospace';
  labels.forEach((label, idx) => {
    const lx = 2 + idx * colWidth;
    cCtx.strokeStyle = '#cbd5e1';
    cCtx.lineWidth = 1.5;
    cCtx.strokeRect(lx, 30, colWidth, 64);
    cCtx.fillStyle = idx === 0 ? '#b91c1c' : '#181818';
    cCtx.fillText(label, lx + 6, 66);
  });

  const consumerSchedule = new THREE.CanvasTexture(cuCanvas);
  consumerSchedule.colorSpace = THREE.SRGBColorSpace;
  consumerSchedule.anisotropy = maxAnisotropy;

  // 7. Soft Radial Contact Shadow Plane
  const [shCanvas, shCtx] = makeCanvas(256, 256);
  const grad = shCtx.createRadialGradient(128, 128, 18, 128, 128, 126);
  grad.addColorStop(0, 'rgba(12, 12, 14, 0.52)');
  grad.addColorStop(0.55, 'rgba(12, 12, 14, 0.24)');
  grad.addColorStop(1, 'rgba(12, 12, 14, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shCanvas);

  return {
    solarCellAlbedo,
    solarCellRoughness,
    slateRoofAlbedo,
    slateRoofBump,
    brickAlbedo,
    brickBump,
    plasterBump,
    inverterDisplay,
    consumerSchedule,
    contactShadow,
    dispose: () => {
      solarCellAlbedo.dispose();
      solarCellRoughness.dispose();
      slateRoofAlbedo.dispose();
      slateRoofBump.dispose();
      brickAlbedo.dispose();
      brickBump.dispose();
      plasterBump.dispose();
      inverterDisplay.dispose();
      consumerSchedule.dispose();
      contactShadow.dispose();
    },
  };
}
