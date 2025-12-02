import React, { useRef, useEffect, useState } from 'react';
import { Zone } from '../types';
import { ArrowRight, ArrowLeft, ArrowUp, Zap } from 'lucide-react';

interface WorldMapProps {
  zones: Zone[];
  onEnterZone: (zoneId: string) => void;
}

// --- Game Constants ---
const GRAVITY = 0.6;
const JUMP_FORCE = -12;
const SPEED = 5;
const GROUND_HEIGHT = 100;

// Colors matching the theme
const COLORS = {
  sky: '#0f172a',
  ground: '#1e293b',
  neonBlue: '#6366f1',
  neonPink: '#d946ef',
  neonGreen: '#22c55e',
  text: '#f8fafc'
};

const WorldMap: React.FC<WorldMapProps> = ({ zones, onEnterZone }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(0);
  
  // Game State
  const [activePortal, setActivePortal] = useState<Zone | null>(null);
  
  // Physics State (Refs for performance in loop)
  const player = useRef({
    x: 100,
    y: 0,
    vx: 0,
    vy: 0,
    width: 50,
    height: 50,
    grounded: false,
    facingRight: true,
    animFrame: 0
  });

  const camera = useRef({ x: 0 });
  const keys = useRef<Set<string>>(new Set());

  // Input Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keys.current.add(e.code);
    const handleKeyUp = (e: KeyboardEvent) => {
        keys.current.delete(e.code);
        if (e.code === 'Enter' || e.code === 'KeyE') {
           // check portal interaction handled in loop or state
           checkPortalEntry();
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zones]);

  const checkPortalEntry = () => {
      // Find portal in range
      const pX = player.current.x + player.current.width / 2;
      const nearbyZone = zones.find((z, i) => {
          const zoneX = 600 + (i * 800);
          return Math.abs(pX - zoneX) < 100;
      });

      if (nearbyZone && !nearbyZone.is_locked) {
          onEnterZone(nearbyZone.id);
      }
  };

  // --- Drawing Functions ---

  const drawFox = (ctx: CanvasRenderingContext2D, x: number, y: number, facingRight: boolean, frame: number) => {
    ctx.save();
    ctx.translate(x, y);
    if (!facingRight) {
        ctx.translate(50, 0);
        ctx.scale(-1, 1);
    }

    // Body (Orange)
    ctx.fillStyle = '#f97316'; // Orange-500
    // Bobbing animation
    const bob = Math.sin(frame * 0.2) * 2;
    
    // Tail
    ctx.beginPath();
    ctx.ellipse(10, 35 - bob, 15, 8, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Main Body
    ctx.fillRect(15, 25 - bob, 25, 20);

    // Head
    ctx.beginPath();
    ctx.arc(35, 20 - bob, 14, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.beginPath();
    ctx.moveTo(28, 10 - bob);
    ctx.lineTo(32, 2 - bob);
    ctx.lineTo(36, 10 - bob);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(38, 10 - bob);
    ctx.lineTo(42, 2 - bob);
    ctx.lineTo(46, 10 - bob);
    ctx.fill();

    // Eyes
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(38, 18 - bob, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(39, 18 - bob, 2, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = '#c2410c'; // Darker orange
    const runCycle = Math.sin(frame * 0.4) * 5;
    if (Math.abs(player.current.vx) > 0.1) {
        ctx.fillRect(18 + runCycle, 45, 6, 10);
        ctx.fillRect(32 - runCycle, 45, 6, 10);
    } else {
        ctx.fillRect(18, 45, 6, 10);
        ctx.fillRect(32, 45, 6, 10);
    }

    ctx.restore();
  };

  const drawPortal = (ctx: CanvasRenderingContext2D, x: number, y: number, zone: Zone) => {
      const centerX = x;
      const bottomY = y + 50;
      
      // Glow
      const isLocked = zone.is_locked;
      const color = isLocked ? '#64748b' : COLORS.neonBlue;
      
      ctx.shadowBlur = 20;
      ctx.shadowColor = color;

      // Portal Shape
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(centerX, bottomY - 60, 40, 70, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner Energy
      if (!isLocked) {
          ctx.fillStyle = `${color}33`; // Transparent
          ctx.fill();
          
          // Swirl effect
          ctx.save();
          ctx.clip();
          const time = Date.now() / 1000;
          ctx.translate(centerX, bottomY - 60);
          ctx.rotate(time);
          ctx.fillStyle = `${color}66`;
          ctx.fillRect(-50, -50, 100, 100);
          ctx.restore();
      }

      ctx.shadowBlur = 0;

      // Base
      ctx.fillStyle = '#334155';
      ctx.fillRect(centerX - 50, bottomY, 100, 10);

      // Label (Floating above)
      ctx.fillStyle = 'white';
      ctx.font = 'bold 16px Orbitron';
      ctx.textAlign = 'center';
      ctx.fillText(zone.name, centerX, bottomY - 150);
      
      ctx.font = '12px Inter';
      ctx.fillStyle = isLocked ? '#94a3b8' : '#4ade80';
      ctx.fillText(isLocked ? `Locked (Lvl ${zone.min_level})` : 'READY TO ENTER', centerX, bottomY - 130);

      // Icon/Tag
      ctx.fillStyle = COLORS.neonPink;
      ctx.font = 'bold 12px Inter';
      ctx.fillText(zone.subject_tag.toUpperCase(), centerX, bottomY - 170);
  };

  const drawCityBackground = (ctx: CanvasRenderingContext2D, camX: number, width: number, height: number) => {
      // Sky
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#020617');
      gradient.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Stars
      ctx.fillStyle = 'white';
      for(let i=0; i<50; i++) {
          const x = (i * 137 + camX * 0.05) % width;
          const y = (i * 93) % (height / 2);
          ctx.fillRect(x, y, 2, 2);
      }

      // Far Buildings (Parallax 0.2)
      ctx.fillStyle = '#0f172a';
      for(let i=0; i<20; i++) {
          const h = 100 + (i * 50) % 200;
          const w = 60 + (i * 30) % 80;
          const x = ((i * 100) - camX * 0.2) % (width + 500); // Wrap logic simplified
          // Draw roughly to cover screen
          // A better infinite scroller implementation:
          const loopW = 2000;
          const offset = (camX * 0.2) % loopW;
          const drawX = (i * 150) - offset;
          if (drawX > -200 && drawX < width) {
              ctx.fillRect(drawX, height - GROUND_HEIGHT - h, w, h);
              
              // Windows
              ctx.fillStyle = (i % 3 === 0) ? COLORS.neonPink : COLORS.neonBlue;
              if (Math.random() > 0.95) ctx.globalAlpha = 0.5;
              ctx.fillRect(drawX + 10, height - GROUND_HEIGHT - h + 10, 5, 5);
              ctx.globalAlpha = 1;
              ctx.fillStyle = '#0f172a';
          }
      }

      // Near Buildings (Parallax 0.5)
      ctx.fillStyle = '#1e293b';
      for(let i=0; i<15; i++) {
          const loopW = 2000;
          const offset = (camX * 0.5) % loopW;
          const drawX = (i * 250) - offset;
          const h = 150 + (i * 33) % 150;
          const w = 100;
          
          if (drawX > -200 && drawX < width) {
              ctx.fillRect(drawX, height - GROUND_HEIGHT - h, w, h);
              // Neon trim
              ctx.strokeStyle = (i % 2 === 0) ? COLORS.neonBlue : COLORS.neonGreen;
              ctx.lineWidth = 2;
              ctx.strokeRect(drawX, height - GROUND_HEIGHT - h, w, h);
          }
      }
  };

  // --- Game Loop ---

  const update = () => {
    if (!canvasRef.current || !containerRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Physics
    const p = player.current;

    // Horizontal Movement
    if (keys.current.has('ArrowRight') || keys.current.has('KeyD')) {
        p.vx += 0.5;
        p.facingRight = true;
    } else if (keys.current.has('ArrowLeft') || keys.current.has('KeyA')) {
        p.vx -= 0.5;
        p.facingRight = false;
    } else {
        p.vx *= 0.8; // Friction
    }

    p.vx = Math.max(Math.min(p.vx, SPEED), -SPEED); // Clamp speed
    p.x += p.vx;

    // Jumping
    if ((keys.current.has('ArrowUp') || keys.current.has('KeyW') || keys.current.has('Space')) && p.grounded) {
        p.vy = JUMP_FORCE;
        p.grounded = false;
    }

    // Vertical Movement
    p.vy += GRAVITY;
    p.y += p.vy;

    // Ground Collision
    const floorY = canvas.height - GROUND_HEIGHT - p.height;
    if (p.y > floorY) {
        p.y = floorY;
        p.vy = 0;
        p.grounded = true;
    }

    // World Bounds
    const worldWidth = 600 + (zones.length * 800) + 600;
    p.x = Math.max(0, Math.min(p.x, worldWidth));

    // Animation Frame
    if (Math.abs(p.vx) > 0.1) p.animFrame++;

    // 2. Camera
    // Target is player x centered
    const targetCamX = p.x - canvas.width / 2;
    // Smooth lerp
    camera.current.x += (targetCamX - camera.current.x) * 0.1;
    // Clamp camera
    camera.current.x = Math.max(0, Math.min(camera.current.x, worldWidth - canvas.width));

    // 3. Render
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawCityBackground(ctx, camera.current.x, canvas.width, canvas.height);

    // Ground
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, canvas.height - GROUND_HEIGHT, canvas.width, GROUND_HEIGHT);
    // Grid on ground
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const groundOffset = camera.current.x % 50;
    for(let i=0; i<canvas.width + 50; i+=50) {
        ctx.moveTo(i - groundOffset, canvas.height - GROUND_HEIGHT);
        ctx.lineTo(i - 100 - groundOffset, canvas.height);
    }
    ctx.stroke();

    // Portals
    let nearbyPortalName = null;
    zones.forEach((zone, i) => {
        const zoneX = 600 + (i * 800);
        // Transform to screen space
        const screenX = zoneX - camera.current.x;
        
        if (screenX > -200 && screenX < canvas.width + 200) {
            drawPortal(ctx, screenX, canvas.height - GROUND_HEIGHT - 50, zone);
        }

        // Check proximity for UI
        if (Math.abs(p.x + p.width/2 - zoneX) < 100) {
            nearbyPortalName = zone;
        }
    });

    setActivePortal(nearbyPortalName);

    // Player
    const playerScreenX = p.x - camera.current.x;
    drawFox(ctx, playerScreenX, p.y, p.facingRight, p.animFrame);

    requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    // Resize Handler
    const handleResize = () => {
        if (containerRef.current && canvasRef.current) {
            canvasRef.current.width = window.innerWidth;
            canvasRef.current.height = window.innerHeight;
            // Reset player Y if resized to avoid falling through world temporarily
            player.current.y = window.innerHeight - GROUND_HEIGHT - 50;
        }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zones]);

  // Touch Controls
  const handleTouchStart = (action: string) => {
      keys.current.add(action);
  };
  const handleTouchEnd = (action: string) => {
      keys.current.delete(action);
  };

  return (
    <div ref={containerRef} className="fixed inset-0 w-full h-full bg-slate-950 overflow-hidden">
        <canvas ref={canvasRef} className="block" />
        
        {/* Input hint */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 pointer-events-none text-center">
            {activePortal ? (
                <div className="animate-bounce bg-black/80 text-white px-6 py-3 rounded-full border-2 border-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.5)]">
                    <p className="font-bold font-display text-lg tracking-wider">
                        PRESS <span className="text-yellow-400 border border-yellow-400 px-1 rounded mx-1">E</span> TO ENTER
                    </p>
                    <p className="text-xs text-indigo-300">{activePortal.name}</p>
                </div>
            ) : (
                <div className="bg-black/30 backdrop-blur-sm px-4 py-2 rounded-full text-slate-400 text-sm">
                    Use <span className="text-white font-bold">Arrow Keys</span> to Move • <span className="text-white font-bold">Space</span> to Jump
                </div>
            )}
        </div>

        {/* Mobile Controls Overlay */}
        <div className="absolute bottom-6 left-6 flex gap-4 md:hidden">
            <button 
                className="w-16 h-16 bg-white/10 backdrop-blur rounded-full flex items-center justify-center border border-white/20 active:bg-white/30"
                onTouchStart={() => handleTouchStart('ArrowLeft')}
                onTouchEnd={() => handleTouchEnd('ArrowLeft')}
            >
                <ArrowLeft className="text-white" size={32} />
            </button>
            <button 
                className="w-16 h-16 bg-white/10 backdrop-blur rounded-full flex items-center justify-center border border-white/20 active:bg-white/30"
                onTouchStart={() => handleTouchStart('ArrowRight')}
                onTouchEnd={() => handleTouchEnd('ArrowRight')}
            >
                <ArrowRight className="text-white" size={32} />
            </button>
        </div>

        <div className="absolute bottom-6 right-6 flex gap-4 md:hidden">
            <button 
                className="w-16 h-16 bg-indigo-600/50 backdrop-blur rounded-full flex items-center justify-center border border-indigo-400 active:bg-indigo-600/80"
                onClick={checkPortalEntry}
            >
                <Zap className="text-white" size={32} />
            </button>
            <button 
                className="w-16 h-16 bg-white/10 backdrop-blur rounded-full flex items-center justify-center border border-white/20 active:bg-white/30"
                onTouchStart={() => handleTouchStart('ArrowUp')}
                onTouchEnd={() => handleTouchEnd('ArrowUp')}
            >
                <ArrowUp className="text-white" size={32} />
            </button>
        </div>
    </div>
  );
};

export default WorldMap;