import { useEffect, useRef } from 'react';
import { SneakerModel } from '../types/game';
import { drawSneaker } from '../utils/drawSneaker';

interface SneakerPreviewProps {
  sneaker: SneakerModel;
  width?: number;
  height?: number;
  scale?: number;
  animated?: boolean;
  className?: string;
}

export function SneakerPreview({
  sneaker,
  width = 240,
  height = 140,
  scale = 1.3,
  animated = true,
  className = '',
}: SneakerPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Gentle floating angle
      const floatAngle = animated ? Math.sin(phase) * 0.05 - 0.05 : -0.05;
      const floatY = animated ? Math.sin(phase * 1.5) * 4 : 0;

      // Drop shadow on ground
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(width / 2, height - 18, 55 * (scale / 1.3), 10 * (scale / 1.3), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw sneaker
      drawSneaker(ctx, {
        x: width / 2,
        y: height / 2 + 5 + floatY,
        scale,
        angle: floatAngle,
        stridePhase: animated ? phase * 0.5 : 0.2,
        colors: sneaker.colors,
      });

      if (animated) {
        phase += 0.035;
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [sneaker, width, height, scale, animated]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`block pointer-events-none ${className}`}
    />
  );
}
