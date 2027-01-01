/**
 * Custom Canvas Sneaker Drawing Engine
 * Renders high-performance athletic running shoes with realistic sole curvature,
 * carbon fiber plate shank, knit mesh upper, dynamic laces, and gait flex.
 */

export interface SneakerDrawOptions {
  x: number;
  y: number;
  scale?: number;
  angle?: number;
  stridePhase?: number; // 0 to 1
  isJumping?: boolean;
  isSliding?: boolean;
  isBoosting?: boolean;
  hasShield?: boolean;
  colors: {
    upper: string;
    sole: string;
    accent: string;
    laces: string;
    glow?: string;
  };
}

export function drawSneaker(ctx: CanvasRenderingContext2D, options: SneakerDrawOptions) {
  const {
    x,
    y,
    scale = 1,
    angle = 0,
    stridePhase = 0,
    isJumping = false,
    isSliding = false,
    isBoosting = false,
    hasShield = false,
    colors,
  } = options;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Gait flexion: running shoes bend at the metatarsal toe joint
  const toeFlex = isSliding ? -0.25 : isJumping ? 0.15 : Math.sin(stridePhase * Math.PI * 2) * 0.12;
  const bounceY = isJumping ? 0 : Math.abs(Math.sin(stridePhase * Math.PI * 2)) * -4;

  ctx.translate(0, bounceY);

  // Boost flame / neon aura behind sneaker
  if (isBoosting) {
    ctx.save();
    ctx.shadowBlur = 24;
    ctx.shadowColor = colors.glow || '#22d3ee';
    ctx.fillStyle = colors.glow || '#22d3ee';
    ctx.globalAlpha = 0.5;

    // Turbo trail plumes
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(-40 - i * 14, 5, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 1. OUTSOLE (Tread base with aggressive rubber lugs)
  ctx.save();
  ctx.fillStyle = '#0f172a'; // Durable dark contact rubber
  ctx.beginPath();
  // Heel to toe base curve
  ctx.moveTo(-45, 14);
  ctx.quadraticCurveTo(-10, 15, 20, 14);
  ctx.quadraticCurveTo(42, 10 + toeFlex * 15, 52, 2 + toeFlex * 25);
  ctx.quadraticCurveTo(48, 8 + toeFlex * 25, 20, 16);
  ctx.quadraticCurveTo(-10, 17, -46, 17);
  ctx.closePath();
  ctx.fill();

  // Rubber lugs
  ctx.fillStyle = colors.sole;
  for (let lug = -40; lug <= 35; lug += 12) {
    ctx.fillRect(lug, 14, 6, 3);
  }
  ctx.restore();

  // 2. MIDSOLE (High-cushion nitrogen superfoam with sculpted bevels)
  ctx.save();
  ctx.fillStyle = colors.sole;
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;

  ctx.beginPath();
  // Heel back curve
  ctx.moveTo(-50, 4);
  ctx.quadraticCurveTo(-52, 12, -44, 15);
  // Bottom midsole contour
  ctx.quadraticCurveTo(-10, 14, 25, 12);
  ctx.quadraticCurveTo(48, 7 + toeFlex * 18, 54, 1 + toeFlex * 24);
  // Top midsole contour
  ctx.quadraticCurveTo(35, 1 + toeFlex * 12, 15, 4);
  ctx.quadraticCurveTo(-15, 3, -48, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. CARBON FIBER PLATE (Curved high-tensile spring blade line inside midsole)
  ctx.save();
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-35, 8);
  ctx.quadraticCurveTo(-5, 6, 18, 9);
  ctx.quadraticCurveTo(35, 6 + toeFlex * 10, 48, 3 + toeFlex * 18);
  ctx.stroke();

  // Highlight on the plate
  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-28, 8);
  ctx.quadraticCurveTo(0, 6, 22, 9);
  ctx.stroke();
  ctx.restore();

  // 4. UPPER (Breathable engineered knit / mesh body)
  ctx.save();
  ctx.fillStyle = colors.upper;

  ctx.beginPath();
  // Heel counter
  ctx.moveTo(-48, 3);
  ctx.quadraticCurveTo(-50, -18, -38, -26);
  // Ankle collar scoop
  ctx.quadraticCurveTo(-26, -28, -18, -20);
  // Tongue / lace throat
  ctx.quadraticCurveTo(-8, -26, 4, -18);
  // Forefoot toe box
  ctx.quadraticCurveTo(32, -10 + toeFlex * 10, 52, 0 + toeFlex * 20);
  // Lower connection with midsole
  ctx.quadraticCurveTo(30, 2 + toeFlex * 15, 15, 4);
  ctx.quadraticCurveTo(-20, 3, -48, 3);
  ctx.closePath();
  ctx.fill();

  // Mesh knit texture lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 1;
  for (let xOff = -30; xOff <= 35; xOff += 8) {
    ctx.beginPath();
    ctx.moveTo(xOff, -5);
    ctx.lineTo(xOff + 6, -18);
    ctx.stroke();
  }
  ctx.restore();

  // 5. ACCENT / SPEED SWOOSH / CHEVRON
  ctx.save();
  ctx.fillStyle = colors.accent;
  ctx.beginPath();
  ctx.moveTo(-20, -6);
  ctx.quadraticCurveTo(5, -12, 30, -5 + toeFlex * 8);
  ctx.quadraticCurveTo(35, -2 + toeFlex * 8, 32, 1 + toeFlex * 8);
  ctx.quadraticCurveTo(8, -4, -16, -2);
  ctx.quadraticCurveTo(-24, -3, -20, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 6. LACES & EYELETS
  ctx.save();
  ctx.strokeStyle = colors.laces;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';

  const laceAnchors = [
    { x1: -18, y1: -20, x2: -14, y2: -24 },
    { x1: -10, y1: -17, x2: -6, y2: -22 },
    { x1: -2, y1: -14, x2: 2, y2: -19 },
    { x1: 6, y1: -11, x2: 10, y2: -15 },
  ];

  laceAnchors.forEach((l) => {
    ctx.beginPath();
    ctx.moveTo(l.x1, l.y1);
    ctx.lineTo(l.x2, l.y2);
    ctx.stroke();
  });

  // Fluttering dynamic lace loop aglets in the wind
  const flutter = Math.sin(stridePhase * Math.PI * 4) * 4;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.quadraticCurveTo(-28 + flutter, -32, -32 + flutter * 1.5, -26);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-14, -24);
  ctx.quadraticCurveTo(-24 - flutter, -34, -20 - flutter * 1.2, -38);
  ctx.stroke();

  // Golden Aglet tip
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(-32 + flutter * 1.5, -26, 2, 0, Math.PI * 2);
  ctx.arc(-20 - flutter * 1.2, -38, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 7. HEEL COUNTER TAB & BRAND LOGO
  ctx.save();
  ctx.fillStyle = colors.accent;
  ctx.fillRect(-45, -22, 4, 8);
  ctx.restore();

  // 8. CREASE PROTECTOR / SHIELD AURA
  if (hasShield) {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#0284c7';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(0, -6, 62, 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
