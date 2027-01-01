import React, { useEffect, useRef, useState, useCallback } from 'react';
import { SneakerModel, ActiveObstacle, ObstacleType, TrackBiome } from '../types/game';
import { TRACK_BIOMES } from '../data/sneakers';
import { drawSneaker } from '../utils/drawSneaker';
import { sounds } from '../utils/audio';

interface GameCanvasProps {
  sneaker: SneakerModel;
  onGameOver: (finalStats: { distance: number; coins: number; steps: number }) => void;
  onPause: () => void;
  isPaused: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
}

export function GameCanvas({
  sneaker,
  onGameOver,
  onPause,
  isPaused,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Gameplay state refs for high performance 60FPS loop without React re-render lag
  const stateRef = useRef({
    distance: 0,
    speed: 12, // units per second
    baseSpeed: 10 + (sneaker.stats.speed * 0.5),
    maxSpeed: 24,
    coins: 0,
    steps: 0,
    lane: 1, // 0 = Left, 1 = Center, 2 = Right
    targetLane: 1,
    laneX: 0, // Interpolated X position (-1 to 1)
    playerY: 0, // Vertical jump offset (0 = on ground, negative = up)
    jumpVelocity: 0,
    isJumping: false,
    isSliding: false,
    slideTimer: 0,
    hasShield: sneaker.specialPerk === 'Crease Armor',
    boostMeter: 0, // 0 to 100
    isBoosting: false,
    boostTimer: 0,
    magnetTimer: 0,
    puddleSlowTimer: 0,
    obstacles: [] as ActiveObstacle[],
    particles: [] as Particle[],
    nextObstacleZ: 250,
    obstacleIdCounter: 1,
    screenShake: 0,
    biomeIndex: 0,
    lastStepTime: 0,
    strideCycle: 0,
    gameOver: false,
  });

  // UI state for reactive overlay meters
  const [hudStats, setHudStats] = useState({
    distance: 0,
    speedKmH: 0,
    coins: 0,
    boostPct: 0,
    isBoosting: false,
    hasShield: sneaker.specialPerk === 'Crease Armor',
    hasMagnet: false,
  });

  // Lane X coordinates in screen space
  const getLaneOffset = (lane: number) => {
    if (lane === 0) return -0.7;
    if (lane === 2) return 0.7;
    return 0;
  };

  // Switch lane
  const moveLane = useCallback((direction: -1 | 1) => {
    if (stateRef.current.gameOver || isPaused) return;
    const current = stateRef.current.targetLane;
    const next = Math.max(0, Math.min(2, current + direction));
    if (next !== current) {
      stateRef.current.targetLane = next;
      sounds.playStep(1.3);
    }
  }, [isPaused]);

  // Jump
  const handleJump = useCallback(() => {
    if (stateRef.current.gameOver || isPaused) return;
    const s = stateRef.current;
    if (!s.isJumping) {
      s.isJumping = true;
      s.isSliding = false;
      s.slideTimer = 0;
      // Spring stat determines jump height
      const springBonus = sneaker.stats.spring * 0.8;
      const perkMultiplier = sneaker.specialPerk === 'Carbon Propulsion' ? 1.2 : 1.0;
      s.jumpVelocity = -(16 + springBonus) * perkMultiplier;
      sounds.playJump();
    }
  }, [sneaker, isPaused]);

  // Slide
  const handleSlide = useCallback(() => {
    if (stateRef.current.gameOver || isPaused) return;
    const s = stateRef.current;
    if (!s.isSliding) {
      s.isSliding = true;
      s.slideTimer = 35; // ~0.6 seconds at 60fps
      if (s.isJumping) {
        // Fast dive down
        s.jumpVelocity = 18;
      }
      sounds.playSlide();
    }
  }, [isPaused]);

  // Boost
  const handleBoost = useCallback(() => {
    if (stateRef.current.gameOver || isPaused) return;
    const s = stateRef.current;
    if (s.boostMeter >= 99 && !s.isBoosting) {
      s.isBoosting = true;
      s.boostTimer = sneaker.specialPerk === 'Overclock Nitro' ? 360 : 260; // ~4.5 - 6s
      s.boostMeter = 0;
      sounds.playBoost();
      s.screenShake = 15;
    }
  }, [sneaker, isPaused]);

  // Touch Swipe & Tap gesture handling
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const dt = Date.now() - touchStartRef.current.time;

    // Minimum swipe threshold
    const minSwipe = 30;

    if (Math.abs(dx) > Math.abs(dy)) {
      // Horizontal swipe
      if (Math.abs(dx) > minSwipe) {
        if (dx > 0) moveLane(1);
        else moveLane(-1);
      }
    } else {
      // Vertical swipe
      if (Math.abs(dy) > minSwipe) {
        if (dy < 0) handleJump();
        else handleSlide();
      } else if (dt < 250 && Math.abs(dx) < 15 && Math.abs(dy) < 15) {
        // Tap screen side
        const screenWidth = window.innerWidth;
        if (touch.clientX < screenWidth * 0.4) moveLane(-1);
        else if (touch.clientX > screenWidth * 0.6) moveLane(1);
        else handleJump();
      }
    }

    touchStartRef.current = null;
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        moveLane(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        moveLane(1);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        handleJump();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleSlide();
      } else if (e.key === 'Shift' || e.key === 'b' || e.key === 'B' || e.key === 'e' || e.key === 'E') {
        handleBoost();
      } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        onPause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveLane, handleJump, handleSlide, handleBoost, onPause]);

  // Main 60FPS Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const spawnObstacle = () => {
      const s = stateRef.current;
      const lane = Math.floor(Math.random() * 3);
      const rand = Math.random();

      let type: ObstacleType = 'HURDLE';
      let y = 0;

      if (rand < 0.35) {
        // Hurdle
        type = 'HURDLE';
      } else if (rand < 0.55) {
        // High barrier
        type = 'BARRIER_HIGH';
        y = -40;
      } else if (rand < 0.70) {
        // Mud puddle
        type = 'PUDDLE';
      } else if (rand < 0.78) {
        // Spring Pad
        type = 'SPRING_PAD';
      } else if (rand < 0.86) {
        // Powerups
        type = Math.random() < 0.5 ? 'SHIELD' : (Math.random() < 0.5 ? 'ENERGY_GEL' : 'MAGNET');
        y = -10;
      } else {
        // Golden Coin sequence
        type = 'COIN';
        y = -10;
      }

      s.obstacles.push({
        id: s.obstacleIdCounter++,
        type,
        lane,
        z: 950,
        y,
      });

      // If it's a coin, sometimes spawn a string of 3 coins
      if (type === 'COIN' && Math.random() < 0.6) {
        s.obstacles.push({
          id: s.obstacleIdCounter++,
          type: 'COIN',
          lane,
          z: 1020,
          y: -10,
        });
        s.obstacles.push({
          id: s.obstacleIdCounter++,
          type: 'COIN',
          lane,
          z: 1090,
          y: -10,
        });
      }

      // Next spawn spacing decreases slightly as distance increases
      const minSpacing = Math.max(140, 260 - (s.distance * 0.05));
      s.nextObstacleZ = minSpacing + Math.random() * 80;
    };

    const addParticles = (x: number, y: number, color: string, count = 8, spread = 4) => {
      for (let i = 0; i < count; i++) {
        stateRef.current.particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * spread,
          vy: (Math.random() - 0.5) * spread - 1.5,
          size: 2 + Math.random() * 3,
          color,
          alpha: 1,
          life: 1,
        });
      }
    };

    const loop = (currentTime: number) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      const s = stateRef.current;

      if (!isPaused && !s.gameOver) {
        // Update speed & pace
        let targetSpeed = s.baseSpeed + Math.min(10, s.distance * 0.005);
        if (s.isBoosting) {
          targetSpeed *= 1.6;
        } else if (s.puddleSlowTimer > 0) {
          targetSpeed *= 0.65;
          s.puddleSlowTimer -= dt;
        }

        s.speed += (targetSpeed - s.speed) * dt * 4;

        // Progress distance & steps
        const distanceDelta = s.speed * dt * 4;
        s.distance += distanceDelta;
        s.steps += Math.floor(distanceDelta * 1.5);

        // Biome transition based on distance
        let currentBiome = 0;
        for (let i = TRACK_BIOMES.length - 1; i >= 0; i--) {
          if (s.distance >= TRACK_BIOMES[i].distanceThreshold) {
            currentBiome = i;
            break;
          }
        }
        s.biomeIndex = currentBiome;

        // Lane interpolation with traction stat
        const tractionSpeed = 12 + sneaker.stats.traction * 1.5;
        const targetX = getLaneOffset(s.targetLane);
        s.laneX += (targetX - s.laneX) * dt * tractionSpeed;

        // Running gait & step sound
        s.strideCycle = (s.strideCycle + s.speed * dt * 0.8) % 1;
        if (!s.isJumping) {
          if (currentTime - s.lastStepTime > (400 / (s.speed / 10))) {
            s.lastStepTime = currentTime;
            sounds.playStep(1);
            // Ground dust particle
            addParticles(
              canvas.width / 2 + s.laneX * 120,
              canvas.height * 0.84,
              'rgba(255,255,255,0.4)',
              2,
              2
            );
          }
        }

        // Jump physics
        if (s.isJumping) {
          s.playerY += s.jumpVelocity;
          s.jumpVelocity += 36 * dt; // Gravity
          if (s.playerY >= 0) {
            s.playerY = 0;
            s.isJumping = false;
            s.jumpVelocity = 0;
            // Land impact sound & dust
            sounds.playStep(0.8);
            addParticles(
              canvas.width / 2 + s.laneX * 120,
              canvas.height * 0.84,
              'rgba(255,255,255,0.5)',
              5,
              3
            );
          }
        }

        // Slide timer
        if (s.isSliding) {
          s.slideTimer--;
          if (s.slideTimer <= 0) {
            s.isSliding = false;
          }
        }

        // Boost timer
        if (s.isBoosting) {
          s.boostTimer--;
          if (s.boostTimer <= 0) {
            s.isBoosting = false;
          }
        } else {
          // Passive boost charge from running
          const chargeRate = sneaker.specialPerk === 'Overclock Nitro' ? 3.5 : 2.5;
          s.boostMeter = Math.min(100, s.boostMeter + dt * chargeRate);
        }

        // Magnet timer
        if (s.magnetTimer > 0) {
          s.magnetTimer -= dt;
        }

        // Screen shake decay
        if (s.screenShake > 0) {
          s.screenShake *= 0.88;
          if (s.screenShake < 0.1) s.screenShake = 0;
        }

        // Obstacle spawning
        s.nextObstacleZ -= s.speed * dt * 25;
        if (s.nextObstacleZ <= 0) {
          spawnObstacle();
        }

        // Update obstacles
        const playerZ = 80;
        const playerLaneIdx = s.targetLane;

        for (let i = s.obstacles.length - 1; i >= 0; i--) {
          const obs = s.obstacles[i];
          obs.z -= s.speed * dt * 25;

          // Magnet coin pull
          if (obs.type === 'COIN' && (s.magnetTimer > 0 || s.isBoosting || sneaker.specialPerk === 'Golden Aglet Magnet')) {
            if (obs.z < 450 && obs.z > 50) {
              // Magnet attracts coin towards player lane
              obs.lane += (playerLaneIdx - obs.lane) * dt * 8;
            }
          }

          // Collision detection with player (when obstacle is near playerZ)
          if (!obs.collected && Math.abs(obs.z - playerZ) < 28) {
            const laneDiff = Math.abs(getLaneOffset(obs.lane) - s.laneX);

            // Close enough laterally
            if (laneDiff < 0.38) {
              if (obs.type === 'COIN') {
                obs.collected = true;
                const coinMultiplier = sneaker.specialPerk === 'Golden Aglet Magnet' ? 2 : 1;
                s.coins += coinMultiplier;
                sounds.playCoin();
                addParticles(
                  canvas.width / 2 + s.laneX * 120,
                  canvas.height * 0.78 + s.playerY,
                  '#facc15',
                  6,
                  4
                );
              } else if (obs.type === 'ENERGY_GEL') {
                obs.collected = true;
                s.boostMeter = Math.min(100, s.boostMeter + 35);
                sounds.playCoin();
                addParticles(
                  canvas.width / 2 + s.laneX * 120,
                  canvas.height * 0.78,
                  '#22d3ee',
                  8,
                  4
                );
              } else if (obs.type === 'SHIELD') {
                obs.collected = true;
                s.hasShield = true;
                sounds.playCoin();
                addParticles(
                  canvas.width / 2 + s.laneX * 120,
                  canvas.height * 0.78,
                  '#38bdf8',
                  10,
                  5
                );
              } else if (obs.type === 'MAGNET') {
                obs.collected = true;
                s.magnetTimer = 8;
                sounds.playCoin();
                addParticles(
                  canvas.width / 2 + s.laneX * 120,
                  canvas.height * 0.78,
                  '#e11d48',
                  8,
                  4
                );
              } else if (obs.type === 'SPRING_PAD') {
                // High bounce launch!
                s.isJumping = true;
                s.isSliding = false;
                s.jumpVelocity = -26;
                sounds.playSpringPad();
                s.screenShake = 8;
                addParticles(
                  canvas.width / 2 + s.laneX * 120,
                  canvas.height * 0.84,
                  '#f59e0b',
                  12,
                  6
                );
              } else if (obs.type === 'PUDDLE') {
                if (!s.isJumping) {
                  if (sneaker.specialPerk !== 'Mud Immunity') {
                    s.puddleSlowTimer = 1.2;
                    s.screenShake = 4;
                    sounds.playStep(0.5);
                    addParticles(
                      canvas.width / 2 + s.laneX * 120,
                      canvas.height * 0.84,
                      '#78350f',
                      6,
                      3
                    );
                  }
                }
              } else if (obs.type === 'HURDLE') {
                // Must jump over hurdle
                if (s.playerY > -24) {
                  // Hit hurdle!
                  if (s.isBoosting) {
                    obs.collected = true;
                    s.screenShake = 6;
                    addParticles(canvas.width / 2 + s.laneX * 120, canvas.height * 0.8, '#ef4444', 10, 5);
                  } else if (s.hasShield) {
                    s.hasShield = false;
                    obs.collected = true;
                    s.screenShake = 8;
                    sounds.playShieldBreak();
                    addParticles(canvas.width / 2 + s.laneX * 120, canvas.height * 0.8, '#38bdf8', 12, 6);
                  } else {
                    // Game Over
                    s.gameOver = true;
                    sounds.playCrash();
                    s.screenShake = 22;
                    onGameOver({
                      distance: Math.floor(s.distance),
                      coins: s.coins,
                      steps: s.steps,
                    });
                  }
                }
              } else if (obs.type === 'BARRIER_HIGH') {
                // Must slide under high barrier
                if (!s.isSliding) {
                  if (s.isBoosting) {
                    obs.collected = true;
                    s.screenShake = 6;
                    addParticles(canvas.width / 2 + s.laneX * 120, canvas.height * 0.75, '#f59e0b', 10, 5);
                  } else if (s.hasShield) {
                    s.hasShield = false;
                    obs.collected = true;
                    s.screenShake = 8;
                    sounds.playShieldBreak();
                    addParticles(canvas.width / 2 + s.laneX * 120, canvas.height * 0.75, '#38bdf8', 12, 6);
                  } else {
                    // Game Over
                    s.gameOver = true;
                    sounds.playCrash();
                    s.screenShake = 22;
                    onGameOver({
                      distance: Math.floor(s.distance),
                      coins: s.coins,
                      steps: s.steps,
                    });
                  }
                }
              }
            }
          }

          // Remove offscreen obstacles
          if (obs.z < -20 || obs.collected) {
            s.obstacles.splice(i, 1);
          }
        }

        // Update particles
        for (let pIdx = s.particles.length - 1; pIdx >= 0; pIdx--) {
          const p = s.particles[pIdx];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= dt * 2.5;
          if (p.alpha <= 0) {
            s.particles.splice(pIdx, 1);
          }
        }

        // Update HUD sync periodically
        setHudStats({
          distance: Math.floor(s.distance),
          speedKmH: Math.floor(s.speed * 2.2),
          coins: s.coins,
          boostPct: Math.floor(s.boostMeter),
          isBoosting: s.isBoosting,
          hasShield: s.hasShield,
          hasMagnet: s.magnetTimer > 0,
        });
      }

      // ----------------------------------------------------
      // DRAW CANVAS FRAME
      // ----------------------------------------------------
      const w = canvas.width;
      const h = canvas.height;
      const biome = TRACK_BIOMES[s.biomeIndex];

      ctx.save();
      // Apply screen shake
      if (s.screenShake > 0) {
        const shakeX = (Math.random() - 0.5) * s.screenShake;
        const shakeY = (Math.random() - 0.5) * s.screenShake;
        ctx.translate(shakeX, shakeY);
      }

      // 1. SKY & CITY HORIZON
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.42);
      skyGrad.addColorStop(0, biome.skyGradient[0]);
      skyGrad.addColorStop(1, biome.skyGradient[1]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h * 0.42);

      // Distant stylized skyline silhouettes
      ctx.fillStyle = biome.buildingColor;
      for (let bx = 0; bx < w; bx += 32) {
        const bHeight = 24 + ((bx * 37) % 55);
        ctx.fillRect(bx, h * 0.42 - bHeight, 26, bHeight);
      }

      // Horizon glow line
      ctx.strokeStyle = biome.accentGlow;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = biome.accentGlow;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.42);
      ctx.lineTo(w, h * 0.42);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 2. RUNNING TRACK PERSPECTIVE
      // Horizon center
      const horizonY = h * 0.42;
      const horizonWidth = w * 0.28;
      const bottomWidth = w * 0.94;
      const horizonX = w / 2;

      // Track surface polygon
      ctx.fillStyle = biome.trackColor;
      ctx.beginPath();
      ctx.moveTo(horizonX - horizonWidth / 2, horizonY);
      ctx.lineTo(horizonX + horizonWidth / 2, horizonY);
      ctx.lineTo(horizonX + bottomWidth / 2, h);
      ctx.lineTo(horizonX - bottomWidth / 2, h);
      ctx.closePath();
      ctx.fill();

      // Track Curbs / Borders
      ctx.strokeStyle = biome.curbColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(horizonX - horizonWidth / 2, horizonY);
      ctx.lineTo(horizonX - bottomWidth / 2, h);
      ctx.moveTo(horizonX + horizonWidth / 2, horizonY);
      ctx.lineTo(horizonX + bottomWidth / 2, h);
      ctx.stroke();

      // Lane dividers (3 Lanes)
      const laneDiv1Horizon = horizonX - horizonWidth / 6;
      const laneDiv1Bottom = horizonX - bottomWidth / 6;
      const laneDiv2Horizon = horizonX + horizonWidth / 6;
      const laneDiv2Bottom = horizonX + bottomWidth / 6;

      ctx.strokeStyle = biome.lineColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([14, 18]);
      ctx.lineDashOffset = -(s.distance * 2) % 32;

      ctx.beginPath();
      ctx.moveTo(laneDiv1Horizon, horizonY);
      ctx.lineTo(laneDiv1Bottom, h);
      ctx.moveTo(laneDiv2Horizon, horizonY);
      ctx.lineTo(laneDiv2Bottom, h);
      ctx.stroke();
      ctx.setLineDash([]); // Reset dash

      // Milestone distance banners every 250m
      const milestoneDist = 250;
      const nextMilestone = Math.floor(s.distance / milestoneDist) * milestoneDist + milestoneDist;
      const milestoneZ = (nextMilestone - s.distance) * 4;
      if (milestoneZ > 0 && milestoneZ < 900) {
        const mProgress = (900 - milestoneZ) / 900;
        const my = horizonY + (h - horizonY) * (mProgress * mProgress);
        const mw = horizonWidth + (bottomWidth - horizonWidth) * (mProgress * mProgress);
        const mx = horizonX;

        ctx.fillStyle = 'rgba(250, 204, 21, 0.85)';
        ctx.fillRect(mx - mw / 2, my - 6, mw, 12);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`🏁 ${nextMilestone}M MILESTONE`, mx, my + 3);
      }

      // 3. PERSPECTIVE OBSTACLES DRAWING (Sorted by Z descending)
      const sortedObstacles = [...s.obstacles].sort((a, b) => b.z - a.z);

      sortedObstacles.forEach((obs) => {
        if (obs.z <= 0) return;
        const zFactor = (950 - obs.z) / 950;
        if (zFactor <= 0) return;

        // Non-linear perspective scaling for dramatic speed sensation
        const pCurve = Math.pow(zFactor, 1.8);
        const obsY = horizonY + (h - horizonY) * pCurve + obs.y * pCurve;
        const curRoadWidth = horizonWidth + (bottomWidth - horizonWidth) * pCurve;
        const laneOffset = getLaneOffset(obs.lane);
        const obsX = horizonX + (curRoadWidth / 3) * laneOffset;
        const scale = 0.3 + pCurve * 0.9;

        ctx.save();
        ctx.translate(obsX, obsY);
        ctx.scale(scale, scale);

        if (obs.type === 'HURDLE') {
          // Track athletics hurdle
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(-24, -18, 48, 8);
          // Red hurdle stripes
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-18, -18, 8, 8);
          ctx.fillRect(10, -18, 8, 8);
          // Legs
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-20, -10);
          ctx.lineTo(-20, 2);
          ctx.moveTo(20, -10);
          ctx.lineTo(20, 2);
          ctx.stroke();
        } else if (obs.type === 'BARRIER_HIGH') {
          // Caution yellow bar overhead
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-34, -22, 68, 12);
          // Caution black stripes
          ctx.fillStyle = '#18181b';
          for (let st = -28; st <= 22; st += 12) {
            ctx.beginPath();
            ctx.moveTo(st, -22);
            ctx.lineTo(st + 6, -22);
            ctx.lineTo(st + 2, -10);
            ctx.lineTo(st - 4, -10);
            ctx.fill();
          }
          // Hanging posts
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 3;
          ctx.strokeRect(-32, -22, 64, 12);
        } else if (obs.type === 'PUDDLE') {
          // Mud splash puddle
          ctx.fillStyle = '#78350f';
          ctx.beginPath();
          ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (obs.type === 'SPRING_PAD') {
          // Golden bounce launchpad
          ctx.fillStyle = '#eab308';
          ctx.beginPath();
          ctx.ellipse(0, 0, 24, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
          // Upward bounce arrows
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('▲', 0, 3);
        } else if (obs.type === 'COIN') {
          // Sparkling golden shoe aglet token
          ctx.save();
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 8;
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(0, -6, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          // Shoe lace icon inside coin
          ctx.fillStyle = '#854d0e';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('👟', 0, -2);
          ctx.restore();
        } else if (obs.type === 'ENERGY_GEL') {
          // Cyan stamina energy pouch
          ctx.fillStyle = '#06b6d4';
          ctx.fillRect(-7, -18, 14, 18);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 8px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⚡', 0, -6);
        } else if (obs.type === 'SHIELD') {
          // Blue bubble crease shield orb
          ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
          ctx.beginPath();
          ctx.arc(0, -8, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🛡️', 0, -5);
        } else if (obs.type === 'MAGNET') {
          // Red horseshoe magnet
          ctx.fillStyle = '#e11d48';
          ctx.beginPath();
          ctx.arc(0, -8, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🧲', 0, -5);
        }

        ctx.restore();
      });

      // 4. PLAYER SNEAKER DRAWING
      const playerScreenX = horizonX + (bottomWidth * 0.3) * s.laneX;
      const playerGroundY = h * 0.84;
      const playerScreenY = playerGroundY + s.playerY;

      // Drop shadow on ground (shrinks as player jumps high)
      const shadowScale = Math.max(0.2, 1 + s.playerY * 0.008);
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(playerScreenX, playerGroundY + 6, 42 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Render the player running shoe
      drawSneaker(ctx, {
        x: playerScreenX,
        y: playerScreenY,
        scale: 1.15,
        angle: s.isSliding ? 0.32 : s.isJumping ? -0.22 : (s.laneX - getLaneOffset(s.targetLane)) * -0.4,
        stridePhase: s.strideCycle,
        isJumping: s.isJumping,
        isSliding: s.isSliding,
        isBoosting: s.isBoosting,
        hasShield: s.hasShield,
        colors: sneaker.colors,
      });

      // 5. DRAW PARTICLES
      s.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.restore(); // Restore screen shake

      // Next frame
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [sneaker, isPaused, onGameOver]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden touch-none flex flex-col bg-neutral-950">
      {/* Canvas Viewport */}
      <canvas
        ref={canvasRef}
        width={390}
        height={680}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="w-full h-full block object-cover"
      />

      {/* TOP HUD: Distance, Speed, Coins, Pause Button */}
      <div className="absolute top-0 left-0 right-0 p-3 pt-4 flex items-center justify-between pointer-events-none z-20 bg-gradient-to-b from-neutral-950/80 via-neutral-950/40 to-transparent">
        {/* Distance & Pace */}
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-2xl font-black tracking-tight text-white font-mono-nums">
              {hudStats.distance}
            </span>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">m</span>
          </div>
          <div className="text-[11px] text-neutral-400 font-semibold tracking-wide flex items-center gap-1.5">
            <span className="font-mono-nums text-emerald-400">{hudStats.speedKmH} km/h</span>
            <span>·</span>
            <span>{sneaker.brand}</span>
          </div>
        </div>

        {/* Coins & Active Buffs */}
        <div className="flex items-center gap-3">
          {hudStats.hasShield && (
            <div className="flex items-center gap-1 bg-sky-500/20 border border-sky-400/40 px-2 py-0.5 rounded text-[11px] font-bold text-sky-300">
              🛡️ Shield
            </div>
          )}

          {hudStats.hasMagnet && (
            <div className="flex items-center gap-1 bg-rose-500/20 border border-rose-400/40 px-2 py-0.5 rounded text-[11px] font-bold text-rose-300 animate-pulse">
              🧲 Magnet
            </div>
          )}

          <div className="flex items-center gap-1.5 bg-neutral-900/80 backdrop-blur border border-neutral-700/60 px-2.5 py-1 rounded-lg">
            <span className="text-xs">👟</span>
            <span className="font-display font-bold text-amber-300 text-sm font-mono-nums">
              {hudStats.coins}
            </span>
          </div>

          {/* Pause Button */}
          <button
            onClick={onPause}
            className="pointer-events-auto w-9 h-9 rounded-lg bg-neutral-900/80 backdrop-blur border border-neutral-700/60 flex items-center justify-center text-neutral-300 active:scale-95 transition-transform"
            aria-label="Pause game"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          </button>
        </div>
      </div>

      {/* NITRO BOOST METER BAR */}
      <div className="absolute top-16 left-3 right-3 pointer-events-none z-20 flex items-center gap-2">
        <div className="flex-1 h-2 bg-neutral-900/80 rounded-full border border-neutral-800 overflow-hidden relative">
          <div
            className={`h-full transition-all duration-100 ${
              hudStats.isBoosting
                ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400 animate-pulse'
                : 'bg-gradient-to-r from-cyan-500 to-emerald-400'
            }`}
            style={{ width: `${hudStats.boostPct}%` }}
          />
        </div>
        {hudStats.isBoosting ? (
          <span className="text-[10px] font-bold text-amber-300 font-display uppercase tracking-widest animate-pulse">
            SUPER BOOST!
          </span>
        ) : (
          <span className="text-[10px] font-semibold text-neutral-400 font-mono-nums">
            {hudStats.boostPct}%
          </span>
        )}
      </div>

      {/* ON-SCREEN TACTILE THUMB CONTROLS (Ergonomic mobile bottom zone) */}
      <div className="absolute bottom-2 left-0 right-0 px-3 pb-2 z-20 flex items-end justify-between pointer-events-none">
        {/* Left / Right Lane Tap Buttons */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => moveLane(-1)}
            className="w-14 h-14 rounded-2xl bg-neutral-900/80 backdrop-blur border border-neutral-700/60 active:bg-neutral-800 text-neutral-100 flex items-center justify-center font-bold text-xl active:scale-95 shadow-lg shadow-black/40 transition-transform"
            aria-label="Steer left"
          >
            ◀
          </button>
          <button
            onClick={() => moveLane(1)}
            className="w-14 h-14 rounded-2xl bg-neutral-900/80 backdrop-blur border border-neutral-700/60 active:bg-neutral-800 text-neutral-100 flex items-center justify-center font-bold text-xl active:scale-95 shadow-lg shadow-black/40 transition-transform"
            aria-label="Steer right"
          >
            ▶
          </button>
        </div>

        {/* Center Boost Trigger (Pulsing when ready) */}
        {hudStats.boostPct >= 99 && !hudStats.isBoosting && (
          <button
            onClick={handleBoost}
            className="pointer-events-auto px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-neutral-950 font-display font-black text-xs tracking-wider uppercase active:scale-95 shadow-lg shadow-amber-500/30 animate-bounce transition-transform"
          >
            ⚡ NITRO
          </button>
        )}

        {/* Action Buttons: Jump & Slide */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={handleSlide}
            className="w-14 h-14 rounded-2xl bg-neutral-900/80 backdrop-blur border border-neutral-700/60 active:bg-neutral-800 text-amber-400 flex flex-col items-center justify-center active:scale-95 shadow-lg shadow-black/40 transition-transform"
            aria-label="Slide"
          >
            <span className="text-base">▼</span>
            <span className="text-[10px] font-bold uppercase tracking-tight text-neutral-300">Slide</span>
          </button>

          <button
            onClick={handleJump}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-neutral-950 flex flex-col items-center justify-center active:scale-95 shadow-lg shadow-emerald-500/25 transition-transform"
            aria-label="Jump"
          >
            <span className="text-lg font-black">▲</span>
            <span className="text-[10px] font-black uppercase tracking-tight">Jump</span>
          </button>
        </div>
      </div>
    </div>
  );
}
