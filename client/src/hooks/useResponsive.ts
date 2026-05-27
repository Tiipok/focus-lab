import { useState, useEffect } from 'react';

export function useResponsive() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobile = size.width < 768;

  const getCanvasSize = (margin = 40) => {
    const w = Math.min(size.width - margin, 800);
    const h = Math.min(size.height - margin - 120, 600);
    return { width: Math.max(w, 300), height: Math.max(h, 300) };
  };

  return { ...size, isMobile, getCanvasSize };
}
