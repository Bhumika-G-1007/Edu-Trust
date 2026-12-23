"use client";

import { useState, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export default function HeroVisual3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Mouse position normalized from -0.5 to 0.5
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Spring physics for smooth fluid movement
  const springConfig = { damping: 25, stiffness: 120 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Parallax layer transforms at different depths
  const bookRotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const bookRotateY = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const bookTranslateZ = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  // Floating card 1 (Top Left)
  const card1X = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);
  const card1Y = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);

  // Floating card 2 (Top Right)
  const card2X = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
  const card2Y = useTransform(smoothY, [-0.5, 0.5], [-20, 20]);

  // Floating card 3 (Bottom Right)
  const card3X = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const card3Y = useTransform(smoothY, [-0.5, 0.5], [16, -16]);

  // Floating Verification Badge (Bottom Left)
  const badgeX = useTransform(smoothX, [-0.5, 0.5], [-24, 24]);
  const badgeY = useTransform(smoothY, [-0.5, 0.5], [18, -18]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-72 md:h-80 rounded-2xl overflow-hidden flex items-center justify-center select-none perspective-1000 mb-8"
      style={{
        background: "linear-gradient(145deg, #FFFFFF 0%, #EDE7F6 100%)",
        border: "1px solid var(--border)",
        boxShadow: "0 10px 30px -10px rgba(38, 59, 66, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
      }}
    >
      {/* Subtle background coordinate grid lines */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#426A72 1px, transparent 1px), linear-gradient(90deg, #426A72 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Ambient soft glow in Lavender + Peach */}
      <div
        className="absolute w-72 h-72 rounded-full pointer-events-none opacity-40 blur-3xl transition-opacity duration-700"
        style={{
          background: "radial-gradient(circle, rgba(139, 111, 174, 0.22) 0%, rgba(240, 165, 138, 0.16) 45%, rgba(221, 211, 235, 0) 70%)",
          transform: isHovered ? "scale(1.15)" : "scale(1)",
        }}
      />

      {/* Central 3D Open Book in Teal & Lavender */}
      <motion.div
        style={{
          rotateX: bookRotateX,
          rotateY: bookRotateY,
          z: bookTranslateZ,
          transformStyle: "preserve-3d",
        }}
        className="relative z-10 flex flex-col items-center justify-center animate-float-gentle"
      >
        {/* Shadow plane beneath book */}
        <div
          className="absolute -bottom-10 w-44 h-8 rounded-full blur-md opacity-20"
          style={{
            background: "#263B42",
            transform: "rotateX(75deg)",
          }}
        />

        {/* 3D Open Book Structure */}
        <div
          className="relative flex items-center shadow-xl rounded-lg p-1.5 preserve-3d"
          style={{
            background: "linear-gradient(135deg, #426A72 0%, #263B42 100%)",
            boxShadow:
              "0 20px 35px -8px rgba(38, 59, 66, 0.22), 0 0 0 1px rgba(221, 211, 235, 0.2) inset",
          }}
        >
          {/* Left Book Page */}
          <div
            className="w-28 sm:w-36 h-36 sm:h-40 rounded-l-md p-3.5 flex flex-col justify-between"
            style={{
              background: "linear-gradient(90deg, rgba(221, 211, 235, 0.35) 0%, #FFFFFF 85%, #F4EFF9 100%)",
              boxShadow: "inset -6px 0 12px rgba(38, 59, 66, 0.08)",
              borderRight: "1px solid #DED7EC",
            }}
          >
            <div>
              <div className="flex items-center gap-1.5 mb-2.5">
                <div className="w-4 h-4 rounded-full bg-[#4C8A6A1A] flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4C8A6A]" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#68777A]">
                  Unit 1 · RAG
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="h-1.5 w-full bg-[#DDD3EB] rounded-full" />
                <div className="h-1.5 w-5/6 bg-[#DDD3EB] rounded-full" />
                <div className="h-1.5 w-full bg-[#4C8A6A26] rounded-full" />
                <div className="h-1.5 w-4/6 bg-[#DDD3EB] rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#DED7EC] text-[9px] text-[#68777A]">
              <span>Doc-Grounding</span>
              <span className="font-mono text-[#426A72] font-semibold">P. 12</span>
            </div>
          </div>

          {/* Book Spine Center Divider */}
          <div
            className="w-1.5 h-36 sm:h-40"
            style={{
              background: "linear-gradient(90deg, #8B6FAE 0%, #263B42 50%, #8B6FAE 100%)",
              boxShadow: "0 0 4px rgba(0,0,0,0.3)",
            }}
          />

          {/* Right Book Page */}
          <div
            className="w-28 sm:w-36 h-36 sm:h-40 rounded-r-md p-3.5 flex flex-col justify-between"
            style={{
              background: "linear-gradient(270deg, rgba(221, 211, 235, 0.35) 0%, #FFFFFF 85%, #F4EFF9 100%)",
              boxShadow: "inset 6px 0 12px rgba(38, 59, 66, 0.08)",
              borderLeft: "1px solid #DED7EC",
            }}
          >
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#68777A]">
                  Verification
                </span>
                <span className="text-[9px] text-[#4C8A6A] font-semibold bg-[#EAF4EE] px-1.5 py-0.5 rounded">
                  Active
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="h-1.5 w-full bg-[#DDD3EB] rounded-full" />
                <div className="h-1.5 w-full bg-[#8B6FAE26] rounded-full" />
                <div className="h-1.5 w-3/4 bg-[#DDD3EB] rounded-full" />
                <div className="h-1.5 w-5/6 bg-[#DDD3EB] rounded-full" />
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#DED7EC] text-[9px] text-[#68777A]">
              <span className="font-mono">Vector Chunks</span>
              <span className="text-[#4C8A6A] font-bold">100%</span>
            </div>
          </div>
        </div>

        {/* Central Verification Node floating above book */}
        <div
          className="absolute -top-4 w-9 h-9 rounded-full flex items-center justify-center shadow-lg border border-white/80"
          style={{
            background: "linear-gradient(135deg, #4C8A6A 0%, #35674E 100%)",
            color: "#FFFFFF",
            boxShadow: "0 6px 16px rgba(76, 138, 106, 0.35)",
            transform: "translateZ(30px)",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path
              d="M3.5 7.5l3 3 5.5-6"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </motion.div>

      {/* ── FLOATING DOCUMENT CARDS (Surrounding Orbit) ── */}

      {/* Floating Card 1: Top-Left (Data Mining Unit 1 ✓ Grounded) */}
      <motion.div
        style={{
          x: card1X,
          y: card1Y,
        }}
        className="absolute top-5 left-4 sm:left-10 z-20 animate-float-1"
      >
        <div
          className="px-3.5 py-2.5 rounded-xl backdrop-blur-md transition-shadow hover:shadow-lg"
          style={{
            background: "rgba(255, 255, 255, 0.92)",
            border: "1px solid rgba(222, 215, 236, 0.9)",
            boxShadow: "0 12px 24px -6px rgba(38, 59, 66, 0.08)",
          }}
        >
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-[#EAE4F4] flex items-center justify-center flex-shrink-0">
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path
                  d="M2 1.5A1 1 0 013 .5h3.5a1 1 0 01.7.3l2.5 2.5a1 1 0 01.3.7V9.5a1 1 0 01-1 1H3a1 1 0 01-1-1v-8z"
                  stroke="var(--primary)"
                  strokeWidth="1.1"
                />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#263B42] leading-tight">
                Data Mining Unit 1
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4C8A6A]" />
                <span className="text-[10px] font-medium text-[#4C8A6A]">
                  Grounded in material
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Card 2: Top-Right (Web Technology · 12 Sources) */}
      <motion.div
        style={{
          x: card2X,
          y: card2Y,
        }}
        className="absolute top-6 right-4 sm:right-12 z-20 animate-float-2"
      >
        <div
          className="px-3.5 py-2.5 rounded-xl backdrop-blur-md transition-shadow hover:shadow-lg"
          style={{
            background: "rgba(255, 255, 255, 0.92)",
            border: "1px solid rgba(222, 215, 236, 0.9)",
            boxShadow: "0 12px 24px -6px rgba(38, 59, 66, 0.08)",
          }}
        >
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-[#DDD3EB66] flex items-center justify-center flex-shrink-0">
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <circle cx="5.5" cy="5.5" r="4.5" stroke="#8B6FAE" strokeWidth="1" />
                <path d="M5.5 2.5v3l2 1" stroke="#8B6FAE" strokeWidth="1" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#263B42] leading-tight">
                Web Technology
              </p>
              <p className="text-[10px] text-[#68777A] mt-0.5">
                12 Grounded Excerpts
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Card 3: Bottom-Right (Computer Networks · ✓ Verified) */}
      <motion.div
        style={{
          x: card3X,
          y: card3Y,
        }}
        className="absolute bottom-5 right-6 sm:right-14 z-20 animate-float-3"
      >
        <div
          className="px-3.5 py-2 rounded-xl backdrop-blur-md transition-shadow hover:shadow-lg"
          style={{
            background: "rgba(255, 255, 255, 0.92)",
            border: "1px solid rgba(222, 215, 236, 0.9)",
            boxShadow: "0 12px 24px -6px rgba(38, 59, 66, 0.08)",
          }}
        >
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-[#EAF4EE] flex items-center justify-center flex-shrink-0 text-[#4C8A6A]">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path
                  d="M2.5 5l2 2 3.5-4"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#263B42] leading-tight">
                Computer Networks
              </p>
              <p className="text-[10px] font-medium text-[#4C8A6A]">
                ✓ 18 Verified Answers
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Mini Citation Card: Bottom-Left (Peach accent) */}
      <motion.div
        style={{
          x: badgeX,
          y: badgeY,
        }}
        className="absolute bottom-6 left-6 sm:left-14 z-20 animate-float-2"
      >
        <div
          className="px-3 py-1.5 rounded-lg backdrop-blur-md flex items-center gap-1.5"
          style={{
            background: "rgba(237, 231, 246, 0.94)",
            border: "1px solid var(--border)",
            boxShadow: "0 8px 16px -4px rgba(38, 59, 66, 0.06)",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#F0A58A] animate-ping" />
          <span className="text-[10px] font-mono text-[#426A72] font-semibold">
            Citation: P.12 verified
          </span>
        </div>
      </motion.div>

      {/* Bottom Subtle Overlay Tag */}
      <div className="absolute bottom-2 inset-x-0 flex justify-center pointer-events-none">
        <span className="text-[10px] uppercase tracking-widest text-[#68777A]/70 font-medium">
          Interactive Document Grounding Engine
        </span>
      </div>
    </div>
  );
}
