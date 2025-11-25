import React, { useState, useEffect, useRef } from 'react';
import { VisionService } from './services/vision';
import { Visualizer } from './components/Visualizer';
import { Controls } from './components/Controls';
import { ShapeType, HandStats } from './types';

function App() {
  const [shape, setShape] = useState<ShapeType>(ShapeType.HEART);
  const [color, setColor] = useState<string>('#ec4899');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Ref to hold mutable stats for the animation loop without triggering React re-renders 60fps
  const handStatsRef = useRef<HandStats>({
    isDetected: false,
    pinchDistance: 1,
    handDistance: 0.5,
    centroid: { x: 0, y: 0 }
  });

  const visionServiceRef = useRef<VisionService | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const initVision = async () => {
      try {
        const service = new VisionService((stats) => {
           // Update the ref directly
           handStatsRef.current = stats;
        });
        await service.initialize();
        visionServiceRef.current = service;
        setIsLoading(false);
        // Auto start camera if initialized
        startCamera();
      } catch (e) {
        console.error("Failed to init vision", e);
        setError("Failed to load AI models. Please reload.");
        setIsLoading(false);
      }
    };

    initVision();

    return () => {
      if (visionServiceRef.current) {
        visionServiceRef.current.stop();
      }
    };
  }, []);

  const startCamera = async () => {
    if (!visionServiceRef.current || !videoRef.current) return;
    try {
        await visionServiceRef.current.startCamera(videoRef.current);
        setCameraActive(true);
    } catch (e) {
        console.error(e);
        setError("Camera access denied.");
    }
  };

  const toggleCamera = () => {
      if (cameraActive) {
          visionServiceRef.current?.stop();
          setCameraActive(false);
      } else {
          startCamera();
      }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans selection:bg-cyan-500/30">
      
      {/* Hidden Video Element for MediaPipe */}
      <video ref={videoRef} className="hidden" playsInline muted autoPlay />

      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
         <Visualizer 
            shape={shape} 
            color={color} 
            particleCount={5000} 
            handStats={handStatsRef} 
         />
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 z-10">
        <Controls 
            currentShape={shape}
            onShapeChange={setShape}
            color={color}
            onColorChange={setColor}
            isLoading={isLoading}
            cameraActive={cameraActive}
            onToggleFullscreen={toggleFullscreen}
            onToggleCamera={toggleCamera}
        />
      </div>

      {/* Error Toast */}
      {error && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-red-500/90 text-white px-4 py-2 rounded-lg backdrop-blur-md shadow-xl z-50">
           {error}
        </div>
      )}

      {/* Camera Feed Preview (Miniature, optional) */}
      {cameraActive && (
          <div className="absolute bottom-4 right-4 w-32 h-24 bg-black/50 rounded-lg overflow-hidden border border-white/20 z-0 opacity-50 hover:opacity-100 transition-opacity hidden md:block">
             <video 
                ref={(node) => {
                    // Sync this video source with the hidden one if possible, 
                    // or just use this as a reference that camera is on.
                    // Actually, we can't easily clone the stream to another video element without re-requesting.
                    // So we will just leave the hidden video for logic and assume user sees reaction in particles.
                }} 
                className="w-full h-full object-cover" 
             />
             <div className="absolute inset-0 flex items-center justify-center text-[10px] text-white/50">
                AI Vision Active
             </div>
          </div>
      )}
    </div>
  );
}

export default App;
