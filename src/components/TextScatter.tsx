'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';
import { ArrowRight, Sparkles, RefreshCw, Zap } from 'lucide-react';

interface LetterProps {
  char: string;
  index: number;
  mousePos: { x: number; y: number };
  containerRect: DOMRect | null;
  isExploded: boolean;
  onHoverLetter?: () => void;
}

const Letter: React.FC<LetterProps> = ({
  char,
  index,
  mousePos,
  containerRect,
  isExploded,
}) => {
  const letterRef = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0, rotate: 0, scale: 1 });

  // Spring physics for natural elastic return
  const springX = useSpring(0, { stiffness: 180, damping: 14 });
  const springY = useSpring(0, { stiffness: 180, damping: 14 });
  const springRotate = useSpring(0, { stiffness: 140, damping: 12 });
  const springScale = useSpring(1, { stiffness: 220, damping: 15 });

  useEffect(() => {
    if (isExploded) {
      // Random explosive scatter outward in radial direction
      const angle = Math.random() * Math.PI * 2;
      const distance = 120 + Math.random() * 200;
      const targetX = Math.cos(angle) * distance;
      const targetY = Math.sin(angle) * distance;
      const targetRotate = (Math.random() - 0.5) * 120;
      const targetScale = 0.8 + Math.random() * 0.5;

      springX.set(targetX);
      springY.set(targetY);
      springRotate.set(targetRotate);
      springScale.set(targetScale);

      // Reassemble after 1.4 seconds
      const timer = setTimeout(() => {
        springX.set(0);
        springY.set(0);
        springRotate.set(0);
        springScale.set(1);
      }, 1400);

      return () => clearTimeout(timer);
    }

    if (!letterRef.current || !containerRect) return;

    const rect = letterRef.current.getBoundingClientRect();
    const letterCenterX = rect.left + rect.width / 2;
    const letterCenterY = rect.top + rect.height / 2;

    const dx = letterCenterX - mousePos.x;
    const dy = letterCenterY - mousePos.y;
    const dist = Math.hypot(dx, dy);
    const radius = 130; // Radius of repulsion

    if (dist < radius && mousePos.x !== 0 && mousePos.y !== 0) {
      const force = (1 - dist / radius) * 65; // Repulsion strength
      const angle = Math.atan2(dy, dx);
      const moveX = Math.cos(angle) * force;
      const moveY = Math.sin(angle) * force;
      const rotate = (dx / radius) * 35;
      const scale = 1.15;

      springX.set(moveX);
      springY.set(moveY);
      springRotate.set(rotate);
      springScale.set(scale);
    } else {
      springX.set(0);
      springY.set(0);
      springRotate.set(0);
      springScale.set(1);
    }
  }, [mousePos, isExploded, containerRect, springX, springY, springRotate, springScale]);

  if (char === ' ') {
    return <span className="inline-block w-3 sm:w-6">&nbsp;</span>;
  }

  return (
    <motion.span
      ref={letterRef}
      style={{
        x: springX,
        y: springY,
        rotate: springRotate,
        scale: springScale,
        display: 'inline-block',
        transformOrigin: 'center center',
      }}
      className="inline-block cursor-grab active:cursor-grabbing select-none transition-colors duration-150 text-white hover:text-indigo-400 font-extrabold"
    >
      {char}
    </motion.span>
  );
};

interface TextScatterProps {
  title?: string;
  subtitle?: string;
  onEnterPlatform?: () => void;
}

export const TextScatter: React.FC<TextScatterProps> = ({
  title = 'DeckFocus',
  subtitle = 'Last Moment Chaos !! solved',
  onEnterPlatform,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [containerRect, setContainerRect] = useState<DOMRect | null>(null);
  const [isExploded, setIsExploded] = useState(false);
  const [scatterCount, setScatterCount] = useState(0);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setMousePos({ x: e.clientX, y: e.clientY });
    if (containerRef.current) {
      setContainerRect(containerRef.current.getBoundingClientRect());
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    setMousePos({ x: 0, y: 0 });
  }, []);

  const triggerExplosion = () => {
    setIsExploded(true);
    setScatterCount((prev) => prev + 1);
    setTimeout(() => setIsExploded(false), 1600);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen w-full flex flex-col items-center justify-between py-12 px-4 bg-slate-950 overflow-hidden"
    >
      {/* Background Ambience & Lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.25),rgba(255,255,255,0))]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-indigo-600/15 blur-[160px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[350px] h-[250px] bg-violet-600/20 blur-[130px] rounded-full pointer-events-none" />

      {/* Subtle Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e1b4b15_1px,transparent_1px),linear-gradient(to_bottom,#1e1b4b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Top Header Logo */}
      <div className="relative z-10 text-center pt-2">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center px-4 py-2 rounded-2xl bg-white/95 backdrop-blur-md shadow-xl shadow-indigo-950/40 border border-white/20"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="DeckFocus - Last Moment Chaos, Solved."
            className="h-10 sm:h-12 w-auto object-contain"
          />
        </motion.div>
      </div>

      {/* Center Interactive Scatter Text Area */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto text-center max-w-5xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          onClick={triggerExplosion}
          className="cursor-pointer group relative py-6 px-4"
          title="Click to scatter & reassemble"
        >
          {/* Main Title Letters */}
          <div className="text-4xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight leading-none bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent drop-shadow-2xl select-none">
            {title.split('').map((char, index) => (
              <Letter
                key={`title-${index}`}
                char={char}
                index={index}
                mousePos={mousePos}
                containerRect={containerRect}
                isExploded={isExploded}
              />
            ))}
          </div>
        </motion.div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-sm sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium px-4"
        >
          {subtitle}
        </motion.p>
      </div>

      {/* Bottom Controls / Action CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="relative z-10 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 pb-4 w-full sm:w-auto px-4 justify-center"
      >
        <button
          type="button"
          onClick={triggerExplosion}
          className="w-full sm:w-auto justify-center px-5 py-3 rounded-xl text-xs font-semibold bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 hover:border-slate-600 transition flex items-center gap-2 backdrop-blur-md"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Scatter Effect</span>
        </button>

        <button
          type="button"
          onClick={onEnterPlatform}
          className="w-full sm:w-auto justify-center px-8 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-xl shadow-indigo-600/30 hover:scale-105 active:scale-95 transition duration-200 flex items-center gap-2.5"
        >
          <span>Enter DeckFocus Platform</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
};
