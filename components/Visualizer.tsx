import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { generateParticles } from '../utils/geometry';
import { VisualizerProps, HandStats } from '../types';

interface InternalProps extends VisualizerProps {
  handStats: React.MutableRefObject<HandStats>;
}

export const Visualizer: React.FC<InternalProps> = ({ shape, color, particleCount, handStats }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const targetPositionsRef = useRef<Float32Array>(generateParticles(shape, particleCount));
  const timeRef = useRef<number>(0);
  const requestIdRef = useRef<number>(0);

  // Re-generate target positions when shape changes
  useEffect(() => {
    targetPositionsRef.current = generateParticles(shape, particleCount);
    // Reset velocities or just let them lerp
  }, [shape, particleCount]);

  // Update material color
  useEffect(() => {
    if (particlesRef.current) {
      (particlesRef.current.material as THREE.PointsMaterial).color.set(color);
    }
  }, [color]);

  useEffect(() => {
    if (!mountRef.current) return;

    // --- Init Scene ---
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.05); // Soft depth

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 100);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    // --- Particles ---
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    // Init at random
    for (let i = 0; i < particleCount * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 10;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    // Create a soft glowing texture procedurally
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0,0,32,32);
    }
    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.15,
      map: texture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    particlesRef.current = particles;

    // --- Animation Loop ---
    const animate = () => {
      requestIdRef.current = requestAnimationFrame(animate);
      timeRef.current += 0.01;

      const stats = handStats.current;
      const positions = geometry.attributes.position.array as Float32Array;
      const targets = targetPositionsRef.current;
      
      // Interaction Factors
      // If detected, use stats. If not, breathe automatically.
      let scaleFactor = 1;
      let dispersion = 0;
      let rotationSpeed = 0.002;

      if (stats.isDetected) {
         // Map pinch distance (0=closed, 1=open) to dispersion/explosion
         // Close pinch = Tight form. Open pinch = scatter.
         // Actually, typically 'fist' = contract, 'open hand' = expand.
         // Let's use pinchDistance: 0 (fingers touching) -> Form shape. 1 -> Explode.
         dispersion = stats.pinchDistance * 2.0; 
         
         // Map hand distance to scale
         // 0.1 -> scale 0.5. 0.8 -> scale 2.0
         scaleFactor = 0.5 + stats.handDistance * 2.5;
         
         rotationSpeed = 0.005; // Faster rotation when interacting
      } else {
         // Idle animation: slight breathing
         scaleFactor = 1.0 + Math.sin(timeRef.current) * 0.1;
         dispersion = 0;
      }

      // Update particles
      for (let i = 0; i < particleCount; i++) {
        const idx = i * 3;
        
        let tx = targets[idx] * scaleFactor;
        let ty = targets[idx + 1] * scaleFactor;
        let tz = targets[idx + 2] * scaleFactor;

        // Apply dispersion noise
        if (dispersion > 0.1) {
            const noiseAmp = dispersion; 
            // Add noise based on particle index for deterministic chaos
            tx += (Math.sin(i * 0.1 + timeRef.current) * noiseAmp);
            ty += (Math.cos(i * 0.2 + timeRef.current) * noiseAmp);
            tz += (Math.sin(i * 0.3 + timeRef.current) * noiseAmp);
        }

        // Lerp current to target (smooth transition)
        // Lerp factor
        const k = 0.1; 
        positions[idx] += (tx - positions[idx]) * k;
        positions[idx + 1] += (ty - positions[idx + 1]) * k;
        positions[idx + 2] += (tz - positions[idx + 2]) * k;
      }

      geometry.attributes.position.needsUpdate = true;
      particles.rotation.y += rotationSpeed;
      particles.rotation.z = Math.sin(timeRef.current * 0.5) * 0.1;

      renderer.render(scene, camera);
    };

    animate();

    // --- Resize Handler ---
    const handleResize = () => {
      if (mountRef.current && cameraRef.current && rendererRef.current) {
        const w = mountRef.current.clientWidth;
        const h = mountRef.current.clientHeight;
        cameraRef.current.aspect = w / h;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(requestIdRef.current);
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && rendererRef.current) {
        mountRef.current.removeChild(rendererRef.current.domElement);
      }
      geometry.dispose();
    };
  }, [particleCount]); // Re-init if count changes dramatically, though we usually just update positions

  return <div ref={mountRef} className="w-full h-full" />;
};
