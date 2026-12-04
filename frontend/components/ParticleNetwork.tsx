"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "./ThemeProvider";

export default function ParticleNetwork({
    className = "",
    isFixed = true
}: {
    className?: string;
    isFixed?: boolean;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const { theme } = useTheme();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let animId: number;

        // Responsive particle count and connection distance
        const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
        const PARTICLE_COUNT = isMobile ? 25 : 100;
        const CONNECTION_DISTANCE = isMobile ? 180 : 220;

        // Colors based on theme
        const particleColor = theme === "light"
            ? "rgba(100, 150, 255, 0.25)"   // Subtler dots
            : "rgba(255, 255, 255, 0.35)";  // Subtler dots
        const strokeColorBase = theme === "light"
            ? "rgba(100, 150, 255, "
            : "rgba(255, 255, 255, ";
        const baseOpacityMultiplier = theme === "light" ? 0.15 : 0.2; // Lighter lines
        const particleRadius = theme === "light" ? 1.5 : 2.0;

        const resize = () => {
            if (isFixed) {
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
            } else {
                const parent = canvas.parentElement;
                if (parent) {
                    canvas.width = parent.clientWidth;
                    canvas.height = parent.clientHeight;
                } else {
                    canvas.width = window.innerWidth;
                    canvas.height = window.innerHeight;
                }
            }
        };
        resize();
        window.addEventListener("resize", resize);

        interface Particle {
            x: number;
            y: number;
            vx: number;
            vy: number;
        }

        const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.25,
            vy: (Math.random() - 0.5) * 0.25,
        }));

        // The O(n^2) pairwise connection-distance check below is the expensive
        // part of every frame. Capping to ~30fps (instead of the display's raw
        // 60fps) halves that cost over time with zero visible difference, since
        // particles drift at a fraction of a pixel per frame. Also fully pause
        // the loop while the tab is hidden — no one is watching it then.
        const FRAME_INTERVAL = 1000 / 30;
        let lastFrameTime = 0;

        const draw = (time: number) => {
            animId = requestAnimationFrame(draw);
            if (time - lastFrameTime < FRAME_INTERVAL) return;
            lastFrameTime = time;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

                // Draw Particle (Removed shadowBlur for iOS Safari performance)
                ctx.beginPath();
                ctx.arc(p.x, p.y, particleRadius, 0, Math.PI * 2);
                ctx.fillStyle = particleColor;
                ctx.fill();
            });

            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < CONNECTION_DISTANCE) {
                        const opacity = (1 - dist / CONNECTION_DISTANCE) * baseOpacityMultiplier;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `${strokeColorBase}${opacity})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }
        };

        const handleVisibility = () => {
            if (document.hidden) {
                cancelAnimationFrame(animId);
            } else {
                lastFrameTime = 0;
                animId = requestAnimationFrame(draw);
            }
        };
        document.addEventListener("visibilitychange", handleVisibility);

        // Delay the drawing loop so it doesn't freeze the JS thread on initial load
        let startTimeout = setTimeout(() => {
            animId = requestAnimationFrame(draw);
        }, 2000);

        return () => {
            clearTimeout(startTimeout);
            cancelAnimationFrame(animId);
            document.removeEventListener("visibilitychange", handleVisibility);
            window.removeEventListener("resize", resize);
        };
    }, [theme, isFixed]);

    return (
        <canvas
            ref={canvasRef}
            className={`${isFixed ? "fixed" : "absolute"} inset-0 ${className}`}
            style={{ pointerEvents: "none" }}
        />
    );
}
