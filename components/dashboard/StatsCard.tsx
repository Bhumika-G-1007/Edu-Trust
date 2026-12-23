"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";

interface StatsCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  description?: string;
  badge?: string;
  trend?: string;
}

export default function StatsCard({
  label,
  value,
  icon,
  description,
  badge,
  trend,
}: StatsCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rX = ((y - centerY) / centerY) * -4;
    const rY = ((x - centerX) / centerX) * 4;

    setRotateX(rX);
    setRotateY(rY);
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <div className="perspective-800">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        animate={{
          rotateX,
          rotateY,
          scale: isHovered ? 1.015 : 1,
          y: isHovered ? -2 : 0,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        style={{
          backgroundColor: "var(--surface-primary)",
          borderColor: isHovered ? "var(--brand-olive)" : "var(--surface-border)",
          boxShadow: isHovered ? "var(--shadow-md)" : "var(--shadow-sm)",
          transformStyle: "preserve-3d",
        }}
        className="p-4.5 rounded-2xl border transition-colors duration-200 select-none relative overflow-hidden"
      >
        <div className="flex items-start justify-between mb-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{
              backgroundColor: "var(--surface-secondary)",
              color: "var(--brand-olive)",
            }}
          >
            {icon}
          </div>

          {badge && (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
              style={{
                backgroundColor: "var(--brand-olive-subtle)",
                borderColor: "var(--surface-border)",
                color: "var(--brand-olive)",
              }}
            >
              {badge}
            </span>
          )}
        </div>

        <div className="flex items-baseline gap-2">
          <p
            className="text-2xl font-bold tracking-tight font-mono"
            style={{ color: "var(--text-primary)" }}
          >
            {value}
          </p>
          {trend && (
            <span
              className="text-xs font-semibold"
              style={{ color: "var(--status-verified)" }}
            >
              {trend}
            </span>
          )}
        </div>

        <p
          className="text-xs font-semibold mt-1"
          style={{ color: "var(--text-primary)" }}
        >
          {label}
        </p>

        {description && (
          <p
            className="text-[11px] mt-0.5 leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {description}
          </p>
        )}
      </motion.div>
    </div>
  );
}
