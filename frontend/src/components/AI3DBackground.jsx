import React, { useEffect, useRef } from 'react';

export default function AI3DBackground({ theme = 'dark' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse tracking for parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMove = (e) => {
      targetMouseX = (e.clientX - width / 2) * 0.05;
      targetMouseY = (e.clientY - height / 2) * 0.05;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Node count
    const nodeCount = Math.min(45, Math.floor((width * height) / 25000));
    const nodes = [];

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: (Math.random() - 0.5) * width * 1.2,
        y: (Math.random() - 0.5) * height * 1.2,
        z: Math.random() * 800 + 100, // 3D Depth z axis
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        vz: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2.5 + 1.5,
        type: Math.random() > 0.6 ? 'cube' : 'sphere',
        darkColor: Math.random() > 0.4 ? 'rgba(99, 102, 241, ' : 'rgba(6, 182, 212, ',
        lightColor: Math.random() > 0.4 ? 'rgba(124, 58, 237, ' : 'rgba(14, 165, 233, '
      });
    }

    const fov = 400; // Field of View for 3D projection

    const render = () => {
      if (document.hidden) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Smooth parallax interpolation
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      const centerX = width / 2 + mouseX;
      const centerY = height / 2 + mouseY;

      // Update & project 3D nodes
      const projectedNodes = [];

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        if (!prefersReducedMotion) {
          node.x += node.vx;
          node.y += node.vy;
          node.z += node.vz;

          // Boundary bounce
          if (Math.abs(node.x) > width * 0.7) node.vx *= -1;
          if (Math.abs(node.y) > height * 0.7) node.vy *= -1;
          if (node.z < 50 || node.z > 1000) node.vz *= -1;
        }

        // Perspective 3D calculation
        const scale = fov / (fov + node.z);
        const px = node.x * scale + centerX;
        const py = node.y * scale + centerY;
        const alpha = Math.min(0.6, (1 - node.z / 1000) * 0.7);

        projectedNodes.push({ px, py, scale, alpha, node });
      }

      const isLight = theme === 'light';

      // Draw connecting lines between近 distances
      for (let i = 0; i < projectedNodes.length; i++) {
        for (let j = i + 1; j < projectedNodes.length; j++) {
          const p1 = projectedNodes[i];
          const p2 = projectedNodes[j];
          const dx = p1.px - p2.px;
          const dy = p1.py - p2.py;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 120) {
            const lineAlpha = (1 - dist / 120) * (isLight ? 0.08 : 0.12) * Math.min(p1.alpha, p2.alpha);
            ctx.beginPath();
            ctx.moveTo(p1.px, p1.py);
            ctx.lineTo(p2.px, p2.py);
            ctx.strokeStyle = isLight ? `rgba(124, 58, 237, ${lineAlpha})` : `rgba(99, 102, 241, ${lineAlpha})`;
            ctx.lineWidth = 0.8 * Math.min(p1.scale, p2.scale);
            ctx.stroke();
          }
        }
      }

      // Render projected 3D nodes
      for (let i = 0; i < projectedNodes.length; i++) {
        const { px, py, scale, alpha, node } = projectedNodes[i];
        const rSize = node.size * scale;

        const baseColor = isLight ? node.lightColor : node.darkColor;
        ctx.fillStyle = `${baseColor}${alpha})`;

        if (node.type === 'cube') {
          ctx.fillRect(px - rSize / 2, py - rSize / 2, rSize * 1.5, rSize * 1.5);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, rSize, 0, Math.PI * 2);
          ctx.fill();
        }

        if (scale > 0.8 && !isLight) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = baseColor + '0.4)';
        } else {
          ctx.shadowBlur = 0;
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        opacity: theme === 'light' ? 0.5 : 0.85
      }}
    />
  );
}
