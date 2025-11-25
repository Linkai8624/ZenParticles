import { ShapeType } from '../types';

export const generateParticles = (shape: ShapeType, count: number): Float32Array => {
  const positions = new Float32Array(count * 3);
  
  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    const idx = i * 3;

    switch (shape) {
      case ShapeType.HEART: {
        // Heart surface parametric
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.random() * Math.PI;
        // Basic heart approximation or 2D heart extruded
        // Let's use a 3D heart formula
        // (x^2 + 9/4y^2 + z^2 - 1)^3 - x^2z^3 - 9/80y^2z^3 = 0 (Implicit)
        // Hard to sample uniformly. Let's use a simpler parametric curve with noise for volume.
        const t = Math.random() * Math.PI * 2;
        // 2D Heart
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        // Add depth
        x = hx * 0.15;
        y = hy * 0.15;
        z = (Math.random() - 0.5) * 2;
        
        // Push points towards center to fill volume
        const scale = Math.random();
        x *= scale;
        y *= scale;
        z *= scale * 0.5; // Flatten slightly
        break;
      }

      case ShapeType.FLOWER: {
        // Rose curve in 3D (Spherical coordinates modulation)
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const r = 2 + Math.sin(5 * theta) * Math.sin(5 * phi); // 5 petals
        
        const scale = 0.5 * Math.random();
        x = r * Math.sin(phi) * Math.cos(theta) * scale;
        y = r * Math.cos(phi) * scale;
        z = r * Math.sin(phi) * Math.sin(theta) * scale;
        break;
      }

      case ShapeType.SATURN: {
        const rand = Math.random();
        if (rand < 0.4) {
          // Planet Body
          const r = 1.0 * Math.cbrt(Math.random()); // Uniform sphere
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          x = r * Math.sin(phi) * Math.cos(theta);
          y = r * Math.sin(phi) * Math.sin(theta);
          z = r * Math.cos(phi);
        } else {
          // Rings
          const angle = Math.random() * Math.PI * 2;
          const dist = 1.4 + Math.random() * 1.0;
          x = dist * Math.cos(angle);
          z = dist * Math.sin(angle); // Rings in XZ plane originally
          y = (Math.random() - 0.5) * 0.1; // Thinness
          
          // Tilt the ring
          const tilt = Math.PI / 6;
          const ty = y * Math.cos(tilt) - z * Math.sin(tilt);
          const tz = y * Math.sin(tilt) + z * Math.cos(tilt);
          y = ty;
          z = tz;
        }
        break;
      }

      case ShapeType.BUDDHA: {
        // Abstract Meditative Figure (Stacked Primitives)
        const rand = Math.random();
        if (rand < 0.2) {
          // Head
          const r = 0.4 * Math.cbrt(Math.random());
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          x = r * Math.sin(phi) * Math.cos(theta);
          y = r * Math.sin(phi) * Math.sin(theta) + 1.2; // Offset Y
          z = r * Math.cos(phi);
        } else if (rand < 0.6) {
          // Body (Cone-ish)
          const h = Math.random(); // 0 to 1
          const rBase = 0.8 * (1 - h * 0.5);
          const theta = Math.random() * Math.PI * 2;
          const r = rBase * Math.sqrt(Math.random());
          x = r * Math.cos(theta);
          y = h * 1.2; 
          z = r * Math.sin(theta);
        } else {
          // Legs (Crossed - simplified as a flattened toroid or oval base)
          const angle = Math.random() * Math.PI * 2;
          const rad = 0.8 + Math.random() * 0.5;
          x = rad * Math.cos(angle);
          z = rad * Math.sin(angle) * 0.6; // Flattened depth
          y = (Math.random() - 0.5) * 0.4;
        }
        // Center it
        y -= 0.5;
        break;
      }

      case ShapeType.FIREWORKS: {
        // Burst Rays
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 0.2 + Math.random() * 2.5; // Long trails
        // Group particles into trails
        const trailId = Math.floor(i / (count / 50)); // 50 main trails
        
        // Re-calculate based on trail to make lines
        if (Math.random() > 0.1) {
             const tTheta = (trailId * 137.5) * (Math.PI/180);
             const tPhi = (trailId * 30) * (Math.PI/180);
             const progress = (i % (count/50)) / (count/50); // 0 to 1 along trail
             const tr = progress * 3.0;
             x = tr * Math.sin(tPhi) * Math.cos(tTheta);
             y = tr * Math.sin(tPhi) * Math.sin(tTheta);
             z = tr * Math.cos(tPhi);
             
             // Jitter
             x += (Math.random()-0.5) * 0.1;
             y += (Math.random()-0.5) * 0.1;
             z += (Math.random()-0.5) * 0.1;
        } else {
             // Core sphere
            const r2 = 0.5 * Math.cbrt(Math.random());
            x = r2 * Math.sin(phi) * Math.cos(theta);
            y = r2 * Math.sin(phi) * Math.sin(theta);
            z = r2 * Math.cos(phi);
        }
        break;
      }
      
      default:
        x = (Math.random() - 0.5) * 3;
        y = (Math.random() - 0.5) * 3;
        z = (Math.random() - 0.5) * 3;
    }

    positions[idx] = x;
    positions[idx + 1] = y;
    positions[idx + 2] = z;
  }
  return positions;
};
