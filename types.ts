export enum ShapeType {
  HEART = 'Heart',
  FLOWER = 'Flower',
  SATURN = 'Saturn',
  BUDDHA = 'Buddha',
  FIREWORKS = 'Fireworks',
}

export interface HandStats {
  isDetected: boolean;
  pinchDistance: number; // 0 to 1 (normalized)
  handDistance: number; // Distance between two hands (0 to 1)
  centroid: { x: number; y: number };
}

export interface VisualizerProps {
  shape: ShapeType;
  color: string;
  particleCount: number;
}
